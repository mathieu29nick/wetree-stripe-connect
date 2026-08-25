import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';

import Stripe from 'stripe';
import { Repository } from 'typeorm';

import { Seller } from '../sellers/entities/seller.entity';
import {
  PurchaseRequest,
  RequestStatus,
} from '../requests/entities/purchase-request.entity';

interface CreatePaymentIntentParams {
  requestId: string;

  productId: string;

  sellerId: string;

  stripeAccountId: string;

  buyerTotalCents: number;

  applicationFeeCents: number;
}

@Injectable()
export class StripeService {
  private readonly stripe: Stripe;

  private readonly logger = new Logger(
    StripeService.name,
  );

  constructor(
    private readonly configService: ConfigService,

    @InjectRepository(Seller)
    private readonly sellerRepository: Repository<Seller>,

    @InjectRepository(PurchaseRequest)
    private readonly requestRepository: Repository<PurchaseRequest>,
  ) {
    this.stripe = new Stripe(
      this.configService.getOrThrow<string>(
        'STRIPE_SECRET_KEY',
      ),
    );
  }

  /**
   * ============================================================
   * STRIPE CONNECT
   * ============================================================
   */

  /**
   * Crée un compte Stripe Connect Express
   * pour un vendeur.
   *
   * Si le vendeur possède déjà un compte Stripe,
   * on retourne simplement son stripeAccountId.
   */
  async createConnectedAccount(
    sellerId: string,
  ): Promise<{
    stripeAccountId: string;
  }> {
    const seller =
      await this.sellerRepository.findOne({
        where: {
          id: sellerId,
        },
      });

    if (!seller) {
      throw new NotFoundException(
        'Seller not found',
      );
    }

    if (seller.stripeAccountId) {
      return {
        stripeAccountId:
          seller.stripeAccountId,
      };
    }

    try {
      const account =
        await this.stripe.accounts.create({
          type: 'express',

          email: seller.email,

          capabilities: {
            card_payments: {
              requested: true,
            },

            transfers: {
              requested: true,
            },
          },

          metadata: {
            sellerId: seller.id,
          },
        });

      seller.stripeAccountId =
        account.id;

      await this.sellerRepository.save(
        seller,
      );

      return {
        stripeAccountId: account.id,
      };
    } catch (error) {
      this.logger.error(
        'Unable to create Stripe Connect account',
        error,
      );

      throw new InternalServerErrorException(
        'Unable to create Stripe Connect account',
      );
    }
  }

  /**
   * Génère le lien Stripe permettant
   * au vendeur de compléter son onboarding.
   */
  async createAccountLink(
    sellerId: string,
  ): Promise<{
    url: string;
  }> {
    const seller =
      await this.sellerRepository.findOne({
        where: {
          id: sellerId,
        },
      });

    if (!seller) {
      throw new NotFoundException(
        'Seller not found',
      );
    }

    if (!seller.stripeAccountId) {
      throw new BadRequestException(
        'Seller does not have a Stripe Connect account',
      );
    }

    try {
      const accountLink =
        await this.stripe.accountLinks.create({
          account:
            seller.stripeAccountId,

          refresh_url:
            this.configService.getOrThrow<string>(
              'STRIPE_CONNECT_REFRESH_URL',
            ),

          return_url:
            this.configService.getOrThrow<string>(
              'STRIPE_CONNECT_RETURN_URL',
            ),

          type: 'account_onboarding',
        });

      return {
        url: accountLink.url,
      };
    } catch (error) {
      this.logger.error(
        'Unable to create Stripe account link',
        error,
      );

      throw new InternalServerErrorException(
        'Unable to create Stripe onboarding link',
      );
    }
  }

  /**
   * Récupère l'état du compte Stripe
   * et synchronise notre Seller en base.
   */
  async refreshAccountStatus(
    sellerId: string,
  ): Promise<{
    stripeAccountId: string;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    detailsSubmitted: boolean;
  }> {
    const seller =
      await this.sellerRepository.findOne({
        where: {
          id: sellerId,
        },
      });

    if (!seller) {
      throw new NotFoundException(
        'Seller not found',
      );
    }

    if (!seller.stripeAccountId) {
      throw new BadRequestException(
        'Seller does not have a Stripe Connect account',
      );
    }

    try {
      const account =
        await this.stripe.accounts.retrieve(
          seller.stripeAccountId,
        );

      seller.chargesEnabled =
        account.charges_enabled;

      seller.payoutsEnabled =
        account.payouts_enabled;

      await this.sellerRepository.save(
        seller,
      );

      return {
        stripeAccountId: account.id,

        chargesEnabled:
          account.charges_enabled,

        payoutsEnabled:
          account.payouts_enabled,

        detailsSubmitted:
          account.details_submitted,
      };
    } catch (error) {
      this.logger.error(
        'Unable to retrieve Stripe account',
        error,
      );

      throw new InternalServerErrorException(
        'Unable to retrieve Stripe account status',
      );
    }
  }

  /**
   * ============================================================
   * PAYMENT INTENT
   * ============================================================
   */

  /**
   * Création du paiement.
   *
   * Exemple :
   *
   * Prix vendeur :        100€
   * Buyer fee :             5€
   * Acheteur paie :       105€
   *
   * Seller fee :           10€
   * Vendeur reçoit :       90€
   *
   * application fee :      15€
   *
   * Stripe :
   *
   * amount = 10500
   * application_fee_amount = 1500
   *
   * Le compte connecté reçoit :
   *
   * 10500 - 1500 = 9000
   */
  async createPaymentIntent(
    params: CreatePaymentIntentParams,
  ): Promise<Stripe.PaymentIntent> {
    const {
      requestId,
      productId,
      sellerId,
      stripeAccountId,
      buyerTotalCents,
      applicationFeeCents,
    } = params;

    if (buyerTotalCents <= 0) {
      throw new BadRequestException(
        'Payment amount must be greater than zero',
      );
    }

    if (applicationFeeCents < 0) {
      throw new BadRequestException(
        'Application fee cannot be negative',
      );
    }

    if (
      applicationFeeCents >
      buyerTotalCents
    ) {
      throw new BadRequestException(
        'Application fee cannot exceed payment amount',
      );
    }

    try {
      return await this.stripe.paymentIntents.create(
        {
          /**
           * Montant payé par l'acheteur.
           *
           * Exemple :
           * 105€ => 10500
           */
          amount: buyerTotalCents,

          currency: 'eur',

          /**
           * Important pour notre test.
           *
           * La carte est autorisée maintenant,
           * mais l'argent n'est capturé que
           * lorsque le vendeur accepte.
           */
          capture_method: 'manual',

          payment_method_types: [
            'card',
          ],

          /**
           * Commission totale plateforme :
           *
           * buyer fee
           * +
           * seller fee
           */
          application_fee_amount:
            applicationFeeCents,

          /**
           * Le reste du montant est envoyé
           * au compte Stripe Connect du vendeur.
           */
          transfer_data: {
            destination:
              stripeAccountId,
          },

          /**
           * Très utile pour retrouver notre
           * PurchaseRequest depuis Stripe.
           */
          metadata: {
            requestId,
            productId,
            sellerId,
          },
        },

        /**
         * Bonus demandé dans le test :
         * idempotency key.
         *
         * Un retry HTTP ne créera pas
         * plusieurs paiements Stripe.
         */
        {
          idempotencyKey:
            `purchase-request-${requestId}`,
        },
      );
    } catch (error) {
      this.logger.error(
        `Unable to create PaymentIntent for request ${requestId}`,
        error,
      );

      throw new BadRequestException(
        'Unable to create payment',
      );
    }
  }

  /**
   * ============================================================
   * CAPTURE PAYMENT
   * ============================================================
   */

  /**
   * Le vendeur accepte la demande.
   *
   * On capture alors le PaymentIntent
   * précédemment autorisé.
   *
   * IMPORTANT :
   * cette méthode ne met volontairement
   * PAS la request en PAID.
   *
   * Le statut PAID sera positionné
   * par le webhook payment_intent.succeeded.
   */
  async capturePayment(
    paymentIntentId: string,
  ): Promise<Stripe.PaymentIntent> {
    if (!paymentIntentId) {
      throw new BadRequestException(
        'Payment Intent ID is required',
      );
    }

    try {
      const paymentIntent =
        await this.stripe.paymentIntents.retrieve(
          paymentIntentId,
        );

      if (
        paymentIntent.status !==
        'requires_capture'
      ) {
        throw new BadRequestException(
          `Payment cannot be captured. Current Stripe status: ${paymentIntent.status}`,
        );
      }

      return await this.stripe.paymentIntents.capture(
        paymentIntentId,
      );
    } catch (error) {
      if (
        error instanceof
        BadRequestException
      ) {
        throw error;
      }

      this.logger.error(
        `Unable to capture PaymentIntent ${paymentIntentId}`,
        error,
      );

      throw new BadRequestException(
        'Unable to capture payment',
      );
    }
  }

  /**
   * ============================================================
   * CANCEL PAYMENT
   * ============================================================
   */

  /**
   * Annule un PaymentIntent non capturé.
   *
   * Exemple :
   * le vendeur refuse la demande.
   */
  async cancelPayment(
    paymentIntentId: string,
  ): Promise<Stripe.PaymentIntent> {
    if (!paymentIntentId) {
      throw new BadRequestException(
        'Payment Intent ID is required',
      );
    }

    try {
      const paymentIntent =
        await this.stripe.paymentIntents.retrieve(
          paymentIntentId,
        );

      if (
        paymentIntent.status ===
        'succeeded'
      ) {
        throw new BadRequestException(
          'A captured payment cannot be cancelled',
        );
      }

      if (
        paymentIntent.status ===
        'canceled'
      ) {
        return paymentIntent;
      }

      return await this.stripe.paymentIntents.cancel(
        paymentIntentId,
      );
    } catch (error) {
      if (
        error instanceof
        BadRequestException
      ) {
        throw error;
      }

      this.logger.error(
        `Unable to cancel PaymentIntent ${paymentIntentId}`,
        error,
      );

      throw new BadRequestException(
        'Unable to cancel payment',
      );
    }
  }

  /**
   * ============================================================
   * RETRIEVE PAYMENT
   * ============================================================
   */

  async getPaymentIntent(
    paymentIntentId: string,
  ): Promise<Stripe.PaymentIntent> {
    if (!paymentIntentId) {
      throw new BadRequestException(
        'Payment Intent ID is required',
      );
    }

    try {
      return await this.stripe.paymentIntents.retrieve(
        paymentIntentId,
      );
    } catch (error) {
      this.logger.error(
        `Unable to retrieve PaymentIntent ${paymentIntentId}`,
        error,
      );

      throw new NotFoundException(
        'Payment Intent not found',
      );
    }
  }

  /**
   * ============================================================
   * WEBHOOK
   * ============================================================
   */

  async handleWebhook(
    rawBody: Buffer,
    signature: string,
  ): Promise<{
    received: boolean;
  }> {
    if (!signature) {
      throw new BadRequestException(
        'Missing Stripe signature',
      );
    }

    const webhookSecret =
      this.configService.getOrThrow<string>(
        'STRIPE_WEBHOOK_SECRET',
      );

    let event: Stripe.Event;

    /**
     * Vérification cryptographique
     * de la signature Stripe.
     *
     * Bonus explicitement mentionné
     * dans le test.
     */
    try {
      event =
        this.stripe.webhooks.constructEvent(
          rawBody,
          signature,
          webhookSecret,
        );
    } catch (error) {
      this.logger.warn(
        'Invalid Stripe webhook signature',
      );

      throw new BadRequestException(
        'Invalid Stripe webhook signature',
      );
    }

    this.logger.log(
      `Stripe webhook received: ${event.type}`,
    );

    switch (event.type) {
      /**
       * Avec capture_method: manual,
       * après confirmation réussie de la carte,
       * Stripe indique que le montant
       * peut maintenant être capturé.
       */
      case 'payment_intent.amount_capturable_updated': {
        const paymentIntent =
          event.data
            .object as Stripe.PaymentIntent;

        await this.handlePaymentAuthorized(
          paymentIntent,
        );

        break;
      }

      /**
       * La capture a réellement réussi.
       */
      case 'payment_intent.succeeded': {
        const paymentIntent =
          event.data
            .object as Stripe.PaymentIntent;

        await this.handlePaymentSucceeded(
          paymentIntent,
        );

        break;
      }

      /**
       * Carte refusée, authentification
       * impossible, etc.
       */
      case 'payment_intent.payment_failed': {
        const paymentIntent =
          event.data
            .object as Stripe.PaymentIntent;

        await this.handlePaymentFailed(
          paymentIntent,
        );

        break;
      }

      /**
       * PaymentIntent annulé.
       */
      case 'payment_intent.canceled': {
        const paymentIntent =
          event.data
            .object as Stripe.PaymentIntent;

        await this.handlePaymentCanceled(
          paymentIntent,
        );

        break;
      }

      default: {
        this.logger.debug(
          `Unhandled Stripe event: ${event.type}`,
        );
      }
    }

    return {
      received: true,
    };
  }

  /**
   * ============================================================
   * WEBHOOK HANDLERS
   * ============================================================
   */

  /**
   * Paiement autorisé.
   *
   * Stripe attend maintenant :
   * paymentIntents.capture()
   */
  private async handlePaymentAuthorized(
    paymentIntent: Stripe.PaymentIntent,
  ): Promise<void> {
    const request =
      await this.findRequestByPaymentIntent(
        paymentIntent,
      );

    if (!request) {
      return;
    }

    /**
     * On évite de faire régresser
     * une demande déjà payée.
     */
    if (
      request.status ===
        RequestStatus.PAID ||
      request.status ===
        RequestStatus.COMPLETED
    ) {
      return;
    }

    request.status =
      RequestStatus.PAYMENT_AUTHORIZED;

    await this.requestRepository.save(
      request,
    );

    this.logger.log(
      `Request ${request.id} payment authorized`,
    );
  }

  /**
   * La capture Stripe a réussi.
   *
   * C'est ICI qu'on passe en PAID.
   */
  private async handlePaymentSucceeded(
    paymentIntent: Stripe.PaymentIntent,
  ): Promise<void> {
    const request =
      await this.findRequestByPaymentIntent(
        paymentIntent,
      );

    if (!request) {
      return;
    }

    request.status =
      RequestStatus.PAID;

    await this.requestRepository.save(
      request,
    );

    this.logger.log(
      `Request ${request.id} marked as PAID`,
    );
  }

  /**
   * Paiement refusé ou erreur paiement.
   */
  private async handlePaymentFailed(
    paymentIntent: Stripe.PaymentIntent,
  ): Promise<void> {
    const request =
      await this.findRequestByPaymentIntent(
        paymentIntent,
      );

    if (!request) {
      return;
    }

    /**
     * Une demande déjà payée
     * ne doit évidemment pas repasser
     * en PAYMENT_FAILED.
     */
    if (
      request.status ===
        RequestStatus.PAID ||
      request.status ===
        RequestStatus.COMPLETED
    ) {
      return;
    }

    request.status =
      RequestStatus.PAYMENT_FAILED;

    await this.requestRepository.save(
      request,
    );

    this.logger.warn(
      `Payment failed for request ${request.id}`,
    );
  }

  /**
   * PaymentIntent annulé.
   */
  private async handlePaymentCanceled(
    paymentIntent: Stripe.PaymentIntent,
  ): Promise<void> {
    const request =
      await this.findRequestByPaymentIntent(
        paymentIntent,
      );

    if (!request) {
      return;
    }

    if (
      request.status ===
        RequestStatus.PAID ||
      request.status ===
        RequestStatus.COMPLETED
    ) {
      return;
    }

    request.status =
      RequestStatus.CANCELLED;

    await this.requestRepository.save(
      request,
    );

    this.logger.log(
      `Request ${request.id} marked as CANCELLED`,
    );
  }

  /**
   * ============================================================
   * INTERNAL HELPERS
   * ============================================================
   */

  /**
   * Recherche d'abord avec notre
   * stripePaymentIntentId.
   *
   * En fallback, on utilise requestId
   * stocké dans les metadata Stripe.
   */
  private async findRequestByPaymentIntent(
    paymentIntent: Stripe.PaymentIntent,
  ): Promise<PurchaseRequest | null> {
    let request =
      await this.requestRepository.findOne({
        where: {
          stripePaymentIntentId:
            paymentIntent.id,
        },
      });

    if (request) {
      return request;
    }

    const requestId =
      paymentIntent.metadata.requestId;

    if (!requestId) {
      this.logger.warn(
        `No requestId metadata found for PaymentIntent ${paymentIntent.id}`,
      );

      return null;
    }

    request =
      await this.requestRepository.findOne({
        where: {
          id: requestId,
        },
      });

    if (!request) {
      this.logger.warn(
        `PurchaseRequest ${requestId} not found for PaymentIntent ${paymentIntent.id}`,
      );

      return null;
    }

    /**
     * Si par exemple Stripe envoie
     * très rapidement un webhook avant
     * que notre save du paymentIntentId
     * soit terminé, on peut le synchroniser ici.
     */
    if (
      !request.stripePaymentIntentId
    ) {
      request.stripePaymentIntentId =
        paymentIntent.id;

      await this.requestRepository.save(
        request,
      );
    }

    return request;
  }
}
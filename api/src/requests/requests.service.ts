import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  PurchaseRequest,
  RequestStatus,
} from './entities/purchase-request.entity';

import { CreateRequestDto } from './dto/create-request.dto';

import {
  Product,
  ProductStatus,
} from '../products/entities/product.entity';
import { PricingService } from '../pricing/pricing.service';
import { StripeService } from '../stripe/stripe.service';
import { AcceptRequestResponseDto } from './dto/accept-request-response.dto';

@Injectable()
export class RequestsService {
  constructor(
    @InjectRepository(PurchaseRequest)
    private readonly requestRepository: Repository<PurchaseRequest>,

    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    private readonly pricingService: PricingService,

    private readonly stripeService: StripeService,
  ) {}

  /**
   * ============================================================
   * CREATE REQUEST
   * ============================================================
   *
   * L'acheteur crée une demande.
   *
   * Le frontend envoie uniquement :
   *
   * - productId
   * - quantity
   * - requestedDate
   * - requestedTime
   * - message
   *
   * Le prix et les commissions sont recalculés côté serveur.
   */
  async create(dto: CreateRequestDto) {
    /**
     * 1. Récupération du produit
     * + vendeur associé
     */
    const product =
      await this.productRepository.findOne({
        where: {
          id: dto.productId,
        },

        relations: {
          seller: true,
        },
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    /**
     * On n'autorise l'achat
     * que d'un produit publié.
     */
    if (
      product.status !==
      ProductStatus.PUBLISHED
    ) {
      throw new BadRequestException(
        'Product is not available for purchase',
      );
    }

    /**
     * 2. Vérification vendeur
     */
    const seller = product.seller;

    if (!seller) {
      throw new BadRequestException(
        'Product seller not found',
      );
    }

    if (!seller.stripeAccountId) {
      throw new BadRequestException(
        'Seller does not have a Stripe Connect account',
      );
    }

    /**
     * Le brief demande de vérifier
     * charges_enabled et payouts_enabled.
     */
    if (
      !seller.chargesEnabled ||
      !seller.payoutsEnabled
    ) {
      throw new BadRequestException(
        'Seller Stripe account is not fully activated',
      );
    }

    /**
     * 3. Calcul du prix côté serveur
     *
     * Exemple :
     *
     * produit = 100€
     *
     * buyerFee = 5€
     * sellerFee = 10€
     *
     * buyerTotal = 105€
     * sellerNet = 90€
     * applicationFee = 15€
     */
    const pricing =
      this.pricingService.calculate(
        product.unitPriceCents,
        dto.quantity,
      );

    /**
     * 4. Création de la demande en BDD
     *
     * On crée d'abord la request
     * afin d'avoir son ID.
     *
     * Cet ID sera envoyé à Stripe
     * dans les metadata.
     */
    let purchaseRequest =
      this.requestRepository.create({
        productId: product.id,

        quantity: dto.quantity,

        requestedDate:
          dto.requestedDate,

        requestedTime:
          dto.requestedTime,

        message:
          dto.message ?? null,

        baseAmountCents:
          pricing.baseAmountCents,

        buyerFeeCents:
          pricing.buyerFeeCents,

        sellerFeeCents:
          pricing.sellerFeeCents,

        buyerTotalCents:
          pricing.buyerTotalCents,

        sellerNetCents:
          pricing.sellerNetCents,

        applicationFeeCents:
          pricing.applicationFeeCents,

        status:
          RequestStatus.PENDING,
      });

    purchaseRequest =
      await this.requestRepository.save(
        purchaseRequest,
      );

    /**
     * 5. Création du PaymentIntent Stripe
     *
     * capture_method = manual
     *
     * La carte sera autorisée maintenant,
     * mais réellement capturée
     * uniquement quand le vendeur accepte.
     */
    try {
      const paymentIntent =
        await this.stripeService.createPaymentIntent({
          requestId:
            purchaseRequest.id,

          productId:
            product.id,

          sellerId:
            seller.id,

          stripeAccountId:
            seller.stripeAccountId,

          buyerTotalCents:
            pricing.buyerTotalCents,

          applicationFeeCents:
            pricing.applicationFeeCents,
        });

      /**
       * 6. Sauvegarde de l'id Stripe
       */
      purchaseRequest.stripePaymentIntentId =
        paymentIntent.id;

      purchaseRequest =
        await this.requestRepository.save(
          purchaseRequest,
        );

      /**
       * Le clientSecret est utilisé
       * par Stripe Elements côté Next.js.
       */
      return {
        request: purchaseRequest,

        clientSecret:
          paymentIntent.client_secret,
      };
    } catch (error) {
      /**
       * Stripe n'a pas pu créer le paiement.
       *
       * On conserve la demande en base,
       * mais on indique clairement
       * que le paiement a échoué.
       */
      purchaseRequest.status =
        RequestStatus.PAYMENT_FAILED;

      await this.requestRepository.save(
        purchaseRequest,
      );

      throw error;
    }
  }

  /**
   * ============================================================
   * GET REQUEST
   * ============================================================
   */
  async findOne(
    id: string,
  ): Promise<PurchaseRequest> {
    const request =
      await this.requestRepository.findOne({
        where: {
          id,
        },

        relations: {
          product: {
            seller: true,
          },
        },
      });

    if (!request) {
      throw new NotFoundException(
        'Request not found',
      );
    }

    return request;
  }

  /**
   * ============================================================
   * LIST REQUESTS
   * ============================================================
   *
   * Pas indispensable au brief,
   * mais pratique pour tester.
   */
  async findAll(): Promise<
    PurchaseRequest[]
  > {
    return this.requestRepository.find({
      relations: {
        product: {
          seller: true,
        },
      },

      order: {
        createdAt: 'DESC',
      },
    });
  }

  /**
   * ============================================================
   * ACCEPT REQUEST
   * ============================================================
   *
   * Le vendeur accepte la demande.
   *
   * Le paiement doit déjà être autorisé :
   *
   * Stripe :
   * requires_capture
   *
   * DB :
   * PAYMENT_AUTHORIZED
   *
   * On déclenche ensuite :
   *
   * paymentIntents.capture()
   */
  async accept(
    id: string,
  ): Promise<AcceptRequestResponseDto> {
    const request =
      await this.requestRepository.findOne({
        where: {
          id,
        },

        relations: {
          product: {
            seller: true,
          },
        },
      });

    if (!request) {
      throw new NotFoundException(
        'Request not found',
      );
    }

    if (
      request.status !==
      RequestStatus.PAYMENT_AUTHORIZED
    ) {
      throw new BadRequestException(
        `Request cannot be accepted with status ${request.status}`,
      );
    }

    if (!request.stripePaymentIntentId) {
      throw new BadRequestException(
        'Payment Intent not found',
      );
    }

    const paymentIntent =
      await this.stripeService.capturePayment(
        request.stripePaymentIntentId,
      );

    return {
      message:
        'Payment capture requested successfully',

      requestId: request.id,

      paymentIntentId:
        paymentIntent.id,

      stripeStatus:
        paymentIntent.status,

      requestStatus:
        request.status,
    };
  }

  /**
   * ============================================================
   * CANCEL REQUEST
   * ============================================================
   *
   * Le vendeur refuse ou annule
   * une demande avant capture.
   */
  async cancel(id: string) {
    const request =
      await this.requestRepository.findOne({
        where: {
          id,
        },
      });

    if (!request) {
      throw new NotFoundException(
        'Request not found',
      );
    }

    /**
     * Une demande finalisée
     * ne peut plus être annulée.
     */
    if (
      request.status ===
        RequestStatus.PAID ||
      request.status ===
        RequestStatus.COMPLETED
    ) {
      throw new BadRequestException(
        'A paid or completed request cannot be cancelled',
      );
    }

    if (
      request.status ===
      RequestStatus.CANCELLED
    ) {
      return {
        message:
          'Request is already cancelled',

        request,
      };
    }

    /**
     * Si aucun PaymentIntent n'existe encore,
     * on peut simplement annuler en base.
     */
    if (
      !request.stripePaymentIntentId
    ) {
      request.status =
        RequestStatus.CANCELLED;

      const savedRequest =
        await this.requestRepository.save(
          request,
        );

      return {
        message:
          'Request cancelled successfully',

        request: savedRequest,
      };
    }

    /**
     * Sinon on annule également
     * le PaymentIntent Stripe.
     */
    await this.stripeService.cancelPayment(
      request.stripePaymentIntentId,
    );

    /**
     * On pourrait attendre exclusivement
     * payment_intent.canceled.
     *
     * Pour garder Stripe comme source
     * principale, le webhook se chargera
     * également de mettre CANCELLED.
     *
     * Mais comme cancel() nous confirme ici
     * immédiatement l'annulation Stripe,
     * on peut synchroniser la DB.
     */
    request.status =
      RequestStatus.CANCELLED;

    const savedRequest =
      await this.requestRepository.save(
        request,
      );

    return {
      message:
        'Request cancelled successfully',

      request: savedRequest,
    };
  }

  /**
   * ============================================================
   * COMPLETE REQUEST
   * ============================================================
   *
   * Exemple :
   *
   * après paiement + remise du produit,
   * on peut considérer la transaction
   * terminée.
   */
  async complete(id: string) {
    const request =
      await this.requestRepository.findOne({
        where: {
          id,
        },
      });

    if (!request) {
      throw new NotFoundException(
        'Request not found',
      );
    }

    /**
     * On ne peut terminer qu'une
     * demande déjà payée.
     */
    if (
      request.status !==
      RequestStatus.PAID
    ) {
      throw new BadRequestException(
        'Only a paid request can be completed',
      );
    }

    request.status =
      RequestStatus.COMPLETED;

    const savedRequest =
      await this.requestRepository.save(
        request,
      );

    return {
      message:
        'Request completed successfully',

      request: savedRequest,
    };
  }
}
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';

import { RequestsService } from './requests.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { AcceptRequestResponseDto } from './dto/accept-request-response.dto';

@Controller('requests')
export class RequestsController {
  constructor(
    private readonly requestsService: RequestsService,
  ) {}

  /**
   * ============================================================
   * CREATE REQUEST
   * ============================================================
   *
   * POST /requests
   *
   * L'acheteur crée une demande.
   *
   * Exemple :
   *
   * {
   *   "productId": "uuid",
   *   "quantity": 1,
   *   "requestedDate": "2026-08-30",
   *   "requestedTime": "18:00",
   *   "message": "Bonjour, je suis intéressé"
   * }
   *
   * Le serveur :
   *
   * 1. récupère le produit
   * 2. récupère le vendeur
   * 3. calcule les commissions
   * 4. crée PurchaseRequest
   * 5. crée le PaymentIntent Stripe
   * 6. retourne le clientSecret
   */
  @Post()
  create(
    @Body()
    dto: CreateRequestDto,
  ) {
    return this.requestsService.create(dto);
  }

  /**
   * ============================================================
   * GET ALL
   * ============================================================
   *
   * GET /requests
   *
   * Principalement utile pour tester.
   */
  @Get()
  findAll() {
    return this.requestsService.findAll();
  }

  /**
   * ============================================================
   * GET ONE
   * ============================================================
   *
   * GET /requests/:id
   */
  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe)
    id: string,
  ) {
    return this.requestsService.findOne(id);
  }

  /**
   * ============================================================
   * ACCEPT REQUEST
   * ============================================================
   *
   * POST /requests/:id/accept
   *
   * Le vendeur accepte la demande.
   *
   * La request doit être :
   *
   * PAYMENT_AUTHORIZED
   *
   * Et Stripe :
   *
   * requires_capture
   *
   * Cette route appelle ensuite :
   *
   * stripe.paymentIntents.capture()
   */
  @Post(':id/accept')
  async accept(
    @Param('id', ParseUUIDPipe)
    id: string,
  ): Promise<AcceptRequestResponseDto> {
    return this.requestsService.accept(id);
  }

  /**
   * ============================================================
   * CANCEL REQUEST
   * ============================================================
   *
   * POST /requests/:id/cancel
   *
   * Refus / annulation par le vendeur.
   *
   * Si le PaymentIntent n'est pas encore
   * capturé, il est annulé chez Stripe.
   */
  @Post(':id/cancel')
  cancel(
    @Param('id', ParseUUIDPipe)
    id: string,
  ) {
    return this.requestsService.cancel(id);
  }

  /**
   * ============================================================
   * COMPLETE REQUEST
   * ============================================================
   *
   * POST /requests/:id/complete
   *
   * Après paiement et réalisation
   * de la transaction.
   *
   * PAID -> COMPLETED
   */
  @Post(':id/complete')
  complete(
    @Param('id', ParseUUIDPipe)
    id: string,
  ) {
    return this.requestsService.complete(id);
  }
}
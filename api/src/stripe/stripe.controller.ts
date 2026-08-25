import {
  BadRequestException,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
} from '@nestjs/common';

import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';

import { StripeService } from './stripe.service';

@Controller('stripe')
export class StripeController {
  constructor(
    private readonly stripeService: StripeService,
  ) {}

  @Post('connect/:sellerId/account')
  createConnectedAccount(
    @Param('sellerId', ParseUUIDPipe)
    sellerId: string,
  ) {
    return this.stripeService.createConnectedAccount(
      sellerId,
    );
  }

  @Post('connect/:sellerId/onboarding')
  createAccountLink(
    @Param('sellerId', ParseUUIDPipe)
    sellerId: string,
  ) {
    return this.stripeService.createAccountLink(
      sellerId,
    );
  }

  @Get('connect/:sellerId/status')
  refreshAccountStatus(
    @Param('sellerId', ParseUUIDPipe)
    sellerId: string,
  ) {
    return this.stripeService.refreshAccountStatus(
      sellerId,
    );
  }

  @Post('webhook')
  handleWebhook(
    @Req()
    request: RawBodyRequest<Request>,

    @Headers('stripe-signature')
    signature: string,
  ) {
    if (!request.rawBody) {
      throw new BadRequestException(
        'Missing Stripe webhook body',
      );
    }

    if (!signature) {
      throw new BadRequestException(
        'Missing Stripe signature',
      );
    }

    return this.stripeService.handleWebhook(
      request.rawBody,
      signature,
    );
  }
}
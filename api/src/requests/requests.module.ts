import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RequestsController } from './requests.controller';
import { RequestsService } from './requests.service';

import { PurchaseRequest } from './entities/purchase-request.entity';
import { Product } from '../products/entities/product.entity';

import { PricingModule } from '../pricing/pricing.module';
import { StripeModule } from '../stripe/stripe.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PurchaseRequest,
      Product,
    ]),
    PricingModule,
    StripeModule,
  ],
  controllers: [
    RequestsController,
  ],
  providers: [
    RequestsService,
  ],
  exports: [
    RequestsService,
  ],
})
export class RequestsModule {}
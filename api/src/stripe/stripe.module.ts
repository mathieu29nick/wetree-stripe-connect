import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Seller } from '../sellers/entities/seller.entity';
import { PurchaseRequest } from '../requests/entities/purchase-request.entity';
import { StripeController } from './stripe.controller';
import { StripeService } from './stripe.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Seller,
      PurchaseRequest,
    ]),
  ],
  controllers: [
    StripeController,
  ],
  providers: [
    StripeService,
  ],
  exports: [
    StripeService,
  ],
})
export class StripeModule {}
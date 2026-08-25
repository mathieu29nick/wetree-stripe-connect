import { Injectable } from '@nestjs/common';

@Injectable()
export class PricingService {
  private readonly buyerFeeBps = 500;
  private readonly sellerFeeBps = 1000;

  calculate(
    unitPriceCents: number,
    quantity: number,
  ) {
    const baseAmountCents =
      unitPriceCents * quantity;

    const buyerFeeCents =
      this.calculateFee(
        baseAmountCents,
        this.buyerFeeBps,
      );

    const sellerFeeCents =
      this.calculateFee(
        baseAmountCents,
        this.sellerFeeBps,
      );

    const buyerTotalCents =
      baseAmountCents +
      buyerFeeCents;

    const applicationFeeCents =
      buyerFeeCents +
      sellerFeeCents;

    const sellerNetCents =
      buyerTotalCents -
      applicationFeeCents;

    return {
      baseAmountCents,
      buyerFeeCents,
      sellerFeeCents,
      buyerTotalCents,
      sellerNetCents,
      applicationFeeCents,
    };
  }

  private calculateFee(
    amountCents: number,
    basisPoints: number,
  ) {
    return Math.round(
      (amountCents * basisPoints) /
        10_000,
    );
  }
}
import { PricingService } from './pricing.service';
import { describe, it } from 'node:test';

describe('PricingService', () => {
  const service =
    new PricingService();

  it('should calculate commissions correctly', () => {
    const result =
      service.calculate(
        10000,
        1,
      );

    expect(result).toEqual({
      baseAmountCents: 10000,
      buyerFeeCents: 500,
      sellerFeeCents: 1000,
      buyerTotalCents: 10500,
      sellerNetCents: 9000,
      applicationFeeCents: 1500,
    });
  });
});
import { RequestStatus } from '../entities/purchase-request.entity';

export class AcceptRequestResponseDto {
  message?: string;
  requestId?: string;
  paymentIntentId?: string;
  stripeStatus?: string;
  requestStatus?: RequestStatus;
}
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Product } from '../../products/entities/product.entity';

export enum RequestStatus {
  PENDING = 'pending',
  PAYMENT_AUTHORIZED = 'payment_authorized',
  PAID = 'paid',
  COMPLETED = 'completed',
  PAYMENT_FAILED = 'payment_failed',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled',
}

@Entity('purchase_requests')
export class PurchaseRequest {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'integer',
  })
  quantity!: number;

  @Column({
    name: 'requested_date',
    type: 'date',
  })
  requestedDate!: string;

  @Column({
    name: 'requested_time',
  })
  requestedTime!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  message!: string | null;

  @Column({
    name: 'base_amount_cents',
    type: 'integer',
  })
  baseAmountCents!: number;

  @Column({
    name: 'buyer_fee_cents',
    type: 'integer',
  })
  buyerFeeCents!: number;

  @Column({
    name: 'seller_fee_cents',
    type: 'integer',
  })
  sellerFeeCents!: number;

  @Column({
    name: 'buyer_total_cents',
    type: 'integer',
  })
  buyerTotalCents!: number;

  @Column({
    name: 'seller_net_cents',
    type: 'integer',
  })
  sellerNetCents!: number;

  @Column({
    name: 'application_fee_cents',
    type: 'integer',
  })
  applicationFeeCents!: number;

  @Column({
    name: 'stripe_payment_intent_id',
    type: 'varchar',
    nullable: true,
    unique: true,
  })
  stripePaymentIntentId!: string | null;

  @Column({
    type: 'enum',
    enum: RequestStatus,
    default: RequestStatus.PENDING,
  })
  status!: RequestStatus;

  @Column({
    name: 'product_id',
    type: 'uuid',
  })
  productId!: string;

  @ManyToOne(
    () => Product,
    (product) => product.requests,
    {
      nullable: false,
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    name: 'product_id',
  })
  product!: Product;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt!: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt!: Date;
}
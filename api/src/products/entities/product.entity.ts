import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Seller } from '../../sellers/entities/seller.entity';
import { PurchaseRequest } from '../../requests/entities/purchase-request.entity';

export enum ProductStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column({
    type: 'text',
  })
  description!: string;

  @Column({
    name: 'unit_price_cents',
    type: 'integer',
  })
  unitPriceCents!: number;

  @Column()
  location!: string;

  @Column({
    name: 'harvest_day',
  })
  harvestDay!: string;

  @Column({
    name: 'day_period',
  })
  dayPeriod!: string;

  @Column({
    name: 'estimated_quantity',
    type: 'integer',
    nullable: true,
  })
  estimatedQuantity!: number | null;

  @Column({
    name: 'product_type',
    type: 'varchar',
    nullable: true,
  })
  productType!: string | null;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.DRAFT,
  })
  status!: ProductStatus;

  @Column({
    name: 'seller_id',
    type: 'uuid',
  })
  sellerId!: string;

  @ManyToOne(
    () => Seller,
    (seller) => seller.products,
    {
      nullable: false,
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    name: 'seller_id',
  })
  seller!: Seller;

  @OneToMany(
    () => PurchaseRequest,
    (request) => request.product,
  )
  requests!: PurchaseRequest[];

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt!: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt!: Date;
}
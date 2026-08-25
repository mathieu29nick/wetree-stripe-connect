import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';

@Entity('sellers')
export class Seller {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({
    unique: true,
  })
  email!: string;

  @Column({
    name: 'stripe_account_id',
    type: 'varchar',
    nullable: true,
    unique: true,
  })
  stripeAccountId!: string | null;

  @Column({
    name: 'charges_enabled',
    default: false,
  })
  chargesEnabled!: boolean;

  @Column({
    name: 'payouts_enabled',
    default: false,
  })
  payoutsEnabled!: boolean;

  @OneToMany(
    () => Product,
    (product) => product.seller,
  )
  products!: Product[];

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt!: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt!: Date;
}
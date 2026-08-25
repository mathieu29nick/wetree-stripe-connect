import 'reflect-metadata';
import 'dotenv/config';

import { DataSource } from 'typeorm';

import { Seller } from './src/sellers/entities/seller.entity';
import { Product } from './src/products/entities/product.entity';
import { PurchaseRequest } from './src/requests/entities/purchase-request.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST,
  port: Number(
    process.env.DATABASE_PORT ?? 5432,
  ),
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  ssl: {
    rejectUnauthorized: false,
  },
  entities: [
    Seller,
    Product,
    PurchaseRequest,
  ],
  migrations: [
    './migrations/*{.ts,.js}',
  ],
  synchronize: false,
});

export default AppDataSource;
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Seller } from '../sellers/entities/seller.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { Product, ProductStatus } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Seller)
    private readonly sellerRepository: Repository<Seller>,
  ) {}

  async create(
    dto: CreateProductDto,
  ) {
    const seller =
      await this.sellerRepository.findOne({
        where: {
          id: dto.sellerId,
        },
      });

    if (!seller) {
      throw new NotFoundException(
        'Seller not found',
      );
    }

    if (
      !seller.chargesEnabled ||
      !seller.payoutsEnabled
    ) {
      throw new BadRequestException(
        'Stripe account is not fully activated',
      );
    }

    const product =
      this.productRepository.create({
        title: dto.title,
        description: dto.description,
        unitPriceCents: dto.unitPriceCents,
        location: dto.location,
        harvestDay: dto.harvestDay,
        dayPeriod: dto.dayPeriod,
        estimatedQuantity: dto.estimatedQuantity,
        productType: dto.productType,
        sellerId: seller.id,
        status: ProductStatus.PUBLISHED,
      });

    return this.productRepository.save(
      product,
    );
  }

  async findOne(id: string) {
    const product =
      await this.productRepository.findOne({
        where: {
          id,
        },

        relations: {
          seller: true,
        },
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    return product;
  }

  async findAll(): Promise<Product[]> {
    return this.productRepository.find({
      where: {
        status: ProductStatus.PUBLISHED,
      },
      relations: {
        seller: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }
}

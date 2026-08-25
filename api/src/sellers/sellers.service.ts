import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateSellerDto } from "./dto/create-seller.dto";
import { Seller } from "./entities/seller.entity";

@Injectable()
export class SellersService {
  constructor(
    @InjectRepository(Seller)
    private readonly sellerRepository:
      Repository<Seller>,
  ) {}

  async create(
    dto: CreateSellerDto,
  ): Promise<Seller> {
    const existing =
      await this.sellerRepository.findOne({
        where: {
          email: dto.email,
        },
      });

    if (existing) {
      throw new ConflictException(
        'A seller with this email already exists',
      );
    }
    const seller = this.sellerRepository.create(dto);
    return this.sellerRepository.save(seller);
  }

  async findOne(id: string) {
    const seller =
      await this.sellerRepository.findOne({
        where: {
          id,
        },
      });

    if (!seller) {
      throw new NotFoundException(
        'Seller not found',
      );
    }

    return seller;
  }
}
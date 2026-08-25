import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  /**
   * POST /products
   *
   * Création d'un produit.
   *
   * Le ProductsService vérifiera que :
   *
   * - le vendeur existe
   * - son compte Stripe existe
   * - chargesEnabled = true
   * - payoutsEnabled = true
   */
  @Post()
  create(
    @Body() dto: CreateProductDto,
  ) {
    return this.productsService.create(dto);
  }

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  /**
   * GET /products/:id
   *
   * Fiche produit.
   *
   * Cette route sera utilisée
   * par le frontend Next.js.
   */
  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe)
    id: string,
  ) {
    return this.productsService.findOne(id);
  }
}
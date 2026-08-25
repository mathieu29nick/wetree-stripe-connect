import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';

import { SellersService } from './sellers.service';
import { CreateSellerDto } from './dto/create-seller.dto';

@Controller('sellers')
export class SellersController {
  constructor(
    private readonly sellersService: SellersService,
  ) {}

  /**
   * POST /sellers
   *
   * Crée un vendeur dans notre base.
   *
   * Exemple :
   * {
   *   "name": "Julien Dupont",
   *   "email": "julien@test.com"
   * }
   */
  @Post()
  create(
    @Body() dto: CreateSellerDto,
  ) {
    return this.sellersService.create(dto);
  }

  /**
   * GET /sellers/:id
   *
   * Récupère un vendeur.
   */
  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe)
    id: string,
  ) {
    return this.sellersService.findOne(id);
  }
}
import { Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Put } from '@nestjs/common';
import { FavoritesService } from './favorites.service.js';

const DEMO_USER_ID = 1; // No auth in the MVP: every request acts as the seeded demo user.

@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  findListings() {
    return this.favoritesService.findListings(DEMO_USER_ID);
  }

  @Get('ids')
  findListingIds() {
    return this.favoritesService.findListingIds(DEMO_USER_ID);
  }

  @Put(':listingId')
  @HttpCode(204)
  add(@Param('listingId', ParseIntPipe) listingId: number) {
    return this.favoritesService.add(DEMO_USER_ID, listingId);
  }

  @Delete(':listingId')
  @HttpCode(204)
  remove(@Param('listingId', ParseIntPipe) listingId: number) {
    return this.favoritesService.remove(DEMO_USER_ID, listingId);
  }
}

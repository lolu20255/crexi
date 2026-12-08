import { Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Put, UseGuards } from '@nestjs/common';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { FavoritesService } from './favorites.service.js';

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  findListings(@CurrentUserId() userId: number) {
    return this.favoritesService.findListings(userId);
  }

  @Get('ids')
  findListingIds(@CurrentUserId() userId: number) {
    return this.favoritesService.findListingIds(userId);
  }

  @Put(':listingId')
  @HttpCode(204)
  add(@CurrentUserId() userId: number, @Param('listingId', ParseIntPipe) listingId: number) {
    return this.favoritesService.add(userId, listingId);
  }

  @Delete(':listingId')
  @HttpCode(204)
  remove(@CurrentUserId() userId: number, @Param('listingId', ParseIntPipe) listingId: number) {
    return this.favoritesService.remove(userId, listingId);
  }
}

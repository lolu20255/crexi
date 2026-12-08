import { Module } from '@nestjs/common';
import { ListingsModule } from '../listings/listings.module.js';
import { UsersModule } from '../users/users.module.js';
import { FavoritesController } from './favorites.controller.js';
import { FavoritesService } from './favorites.service.js';

@Module({
  imports: [ListingsModule, UsersModule], // UsersModule backs JwtAuthGuard's user check.
  controllers: [FavoritesController],
  providers: [FavoritesService],
})
export class FavoritesModule {}

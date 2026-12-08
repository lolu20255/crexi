import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/search/search-page').then((m) => m.SearchPage), title: 'Plotline | Commercial real estate' },
  { path: 'login', loadComponent: () => import('./features/login/login-page').then((m) => m.LoginPage), title: 'Log in' },
  { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./features/profile/profile-page').then((m) => m.ProfilePage), title: 'Your profile' },
  { path: 'listings/new', loadComponent: () => import('./features/form/listing-form-page').then((m) => m.ListingFormPage), title: 'List a property' },
  { path: 'listings/:id', loadComponent: () => import('./features/detail/listing-detail-page').then((m) => m.ListingDetailPage), title: 'Listing' },
  { path: 'listings/:id/edit', loadComponent: () => import('./features/form/listing-form-page').then((m) => m.ListingFormPage), title: 'Edit listing' },
  { path: 'saved', canActivate: [authGuard], loadComponent: () => import('./features/favorites/favorites-page').then((m) => m.FavoritesPage), title: 'Saved properties' },
  { path: '**', redirectTo: '' },
];

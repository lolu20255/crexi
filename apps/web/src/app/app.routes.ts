import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/search/search-page').then((m) => m.SearchPage), title: 'Plotline | Commercial real estate' },
  { path: 'listings/new', loadComponent: () => import('./features/form/listing-form-page').then((m) => m.ListingFormPage), title: 'List a property' },
  { path: 'listings/:id', loadComponent: () => import('./features/detail/listing-detail-page').then((m) => m.ListingDetailPage), title: 'Listing' },
  { path: 'listings/:id/edit', loadComponent: () => import('./features/form/listing-form-page').then((m) => m.ListingFormPage), title: 'Edit listing' },
  { path: 'saved', loadComponent: () => import('./features/favorites/favorites-page').then((m) => m.FavoritesPage), title: 'Saved properties' },
  { path: '**', redirectTo: '' },
];

import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Listing, ListingFilters, ListingInput } from './models/listing';

export const LISTINGS_URL = '/api/listings';

/** Turns the filter panel state into query params, dropping empty values. */
export function toSearchParams(filters: ListingFilters, page: number, pageSize: number): HttpParams {
  const entries: [string, string | number | null][] = [
    ['q', filters.q.trim()],
    ['propertyTypes', filters.propertyTypes.join(',')],
    ['listingType', filters.listingType],
    ['state', filters.state],
    ['minPrice', filters.minPrice],
    ['maxPrice', filters.maxPrice],
    ['minSize', filters.minSize],
    ['maxSize', filters.maxSize],
    ['sort', filters.sort],
    ['page', page],
    ['pageSize', pageSize],
  ];
  return entries
    .filter(([, value]) => value !== null && value !== '')
    .reduce((params, [key, value]) => params.set(key, String(value)), new HttpParams());
}

@Injectable({ providedIn: 'root' })
export class ListingsApi {
  private readonly http = inject(HttpClient);

  create(input: ListingInput): Observable<Listing> {
    return this.http.post<Listing>(LISTINGS_URL, input);
  }

  update(id: number, input: Partial<ListingInput>): Observable<Listing> {
    return this.http.patch<Listing>(`${LISTINGS_URL}/${id}`, input);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${LISTINGS_URL}/${id}`);
  }
}

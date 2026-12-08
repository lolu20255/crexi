import { httpResource } from '@angular/common/http';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, map } from 'rxjs';
import { LISTINGS_URL, toSearchParams } from '../../core/listings-api';
import {
  LISTING_SORTS,
  ListingFilters,
  ListingPage,
  ListingSort,
  ListingType,
  PROPERTY_TYPE_LABELS,
  PROPERTY_TYPES,
  PropertyType,
  SORT_LABELS,
} from '../../core/models/listing';
import { ListingCard } from '../../shared/listing-card';

const PAGE_SIZE = 12;
const FILTER_DEBOUNCE_MS = 300;
const DEFAULT_FILTERS: ListingFilters = {
  q: '',
  propertyTypes: [],
  listingType: '',
  state: '',
  minPrice: null,
  maxPrice: null,
  minSize: null,
  maxSize: null,
  sort: 'newest',
};

@Component({
  selector: 'app-search-page',
  imports: [ReactiveFormsModule, ListingCard],
  templateUrl: './search-page.html',
})
export class SearchPage {
  protected readonly PROPERTY_TYPES = PROPERTY_TYPES;
  protected readonly PROPERTY_TYPE_LABELS = PROPERTY_TYPE_LABELS;
  protected readonly LISTING_SORTS = LISTING_SORTS;
  protected readonly SORT_LABELS = SORT_LABELS;
  private readonly formBuilder = inject(FormBuilder);
  protected readonly form = this.formBuilder.nonNullable.group({
    q: [DEFAULT_FILTERS.q],
    propertyTypes: [DEFAULT_FILTERS.propertyTypes],
    listingType: [DEFAULT_FILTERS.listingType as ListingType | ''],
    state: [DEFAULT_FILTERS.state],
    minPrice: [DEFAULT_FILTERS.minPrice as number | null],
    maxPrice: [DEFAULT_FILTERS.maxPrice as number | null],
    minSize: [DEFAULT_FILTERS.minSize as number | null],
    maxSize: [DEFAULT_FILTERS.maxSize as number | null],
    sort: [DEFAULT_FILTERS.sort as ListingSort],
  });
  protected readonly filters = toSignal(
    this.form.valueChanges.pipe(debounceTime(FILTER_DEBOUNCE_MS), map(() => this.form.getRawValue())),
    { initialValue: DEFAULT_FILTERS },
  );
  protected readonly page = linkedSignal({ source: this.filters, computation: () => 1 }); // Any filter change goes back to page 1.
  protected readonly results = httpResource<ListingPage>(() => ({
    url: LISTINGS_URL,
    params: toSearchParams(this.filters(), this.page(), PAGE_SIZE),
  }));
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil((this.results.value()?.total ?? 0) / PAGE_SIZE)));

  protected isTypeSelected(type: PropertyType): boolean {
    return this.form.controls.propertyTypes.value.includes(type);
  }

  protected toggleType(type: PropertyType): void {
    const selected = this.form.controls.propertyTypes.value;
    const next = selected.includes(type) ? selected.filter((item) => item !== type) : [...selected, type];
    this.form.controls.propertyTypes.setValue(next);
  }

  protected resetFilters(): void {
    this.form.reset(DEFAULT_FILTERS);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(1, page), this.totalPages()));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

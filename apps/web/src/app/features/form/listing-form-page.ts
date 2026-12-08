import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LISTINGS_URL, ListingsApi } from '../../core/listings-api';
import {
  LISTING_STATUSES,
  LISTING_TYPES,
  Listing,
  ListingInput,
  ListingStatus,
  ListingType,
  PROPERTY_TYPE_LABELS,
  PROPERTY_TYPES,
  PropertyType,
} from '../../core/models/listing';

const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
const STATE_PATTERN = /^[A-Za-z]{2}$/;

@Component({
  selector: 'app-listing-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './listing-form-page.html',
})
export class ListingFormPage {
  protected readonly PROPERTY_TYPES = PROPERTY_TYPES;
  protected readonly PROPERTY_TYPE_LABELS = PROPERTY_TYPE_LABELS;
  protected readonly LISTING_TYPES = LISTING_TYPES;
  protected readonly LISTING_STATUSES = LISTING_STATUSES;
  readonly id = input(undefined, { transform: (value: unknown) => (value === undefined ? undefined : numberAttribute(value)) }); // Set on /listings/:id/edit only.
  private readonly api = inject(ListingsApi);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  protected readonly isEdit = computed(() => this.id() !== undefined);
  protected readonly existing = httpResource<Listing>(() => (this.isEdit() ? `${LISTINGS_URL}/${this.id()}` : undefined));
  protected readonly saving = signal(false);
  protected readonly serverErrors = signal<string[]>([]);
  protected readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    propertyType: ['retail' as PropertyType, Validators.required],
    listingType: ['sale' as ListingType, Validators.required],
    status: ['active' as ListingStatus],
    price: [null as number | null, Validators.min(0)],
    leaseRateSqftYear: [null as number | null, Validators.min(0)],
    capRate: [null as number | null, [Validators.min(0), Validators.max(100)]],
    noi: [null as number | null],
    buildingSizeSqft: [null as number | null, Validators.min(0)],
    lotSizeAcres: [null as number | null, Validators.min(0)],
    yearBuilt: [null as number | null, [Validators.min(1800), Validators.max(2100)]],
    address: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', [Validators.required, Validators.pattern(STATE_PATTERN)]],
    zip: ['', [Validators.required, Validators.pattern(ZIP_PATTERN)]],
    description: ['', [Validators.required, Validators.minLength(20)]],
    imageUrlsText: [''], // One URL per line; converted to imageUrls on submit.
    brokerName: ['', Validators.required],
    brokerCompany: ['', Validators.required],
    brokerPhone: ['', [Validators.required, Validators.minLength(7)]],
    brokerEmail: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    effect(() => {
      const listing = this.existing.value();
      if (listing) this.form.patchValue({ ...listing, imageUrlsText: listing.imageUrls.join('\n') });
    });
  }

  protected showError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverErrors.set([]);
    try {
      const saved = await firstValueFrom(this.save(this.toInput()));
      await this.router.navigate(['/listings', saved.id]);
    } catch (error) {
      this.serverErrors.set(extractMessages(error));
      this.saving.set(false);
    }
  }

  private save(input: ListingInput) {
    const id = this.id();
    return id === undefined ? this.api.create(input) : this.api.update(id, input);
  }

  private toInput(): ListingInput {
    const { imageUrlsText, ...values } = this.form.getRawValue();
    const imageUrls = imageUrlsText.split('\n').map((url) => url.trim()).filter(Boolean);
    return { ...values, state: values.state.toUpperCase(), imageUrls };
  }
}

function extractMessages(error: unknown): string[] {
  if (!(error instanceof HttpErrorResponse)) return ['Something went wrong. Try again.'];
  const message = error.error?.message;
  if (Array.isArray(message)) return message;
  return [typeof message === 'string' ? message : `Request failed (${error.status})`];
}

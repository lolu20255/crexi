import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Listing } from '../../core/models/listing';
import { ListingFormPage } from './listing-form-page';

const LISTINGS_URL = '/api/listings';
const VALID_VALUES: Record<string, string> = {
  title: 'Retail Strip in Boca',
  description: 'A fully leased neighborhood retail strip with national tenants.',
  price: '2450000',
  address: '100 Test Ave',
  city: 'Boca Raton',
  state: 'fl',
  zip: '33431',
  imageUrlsText: 'https://img.test/a.jpg\n\n https://img.test/b.jpg ',
  brokerName: 'Jane Broker',
  brokerCompany: 'Plotline Realty',
  brokerPhone: '5615550100',
  brokerEmail: 'jane@example.com',
};
const EXISTING_LISTING = {
  id: 7,
  title: 'Existing Office',
  propertyType: 'office',
  listingType: 'lease',
  status: 'active',
  price: null,
  leaseRateSqftYear: 24,
  capRate: null,
  noi: null,
  buildingSizeSqft: 5000,
  lotSizeAcres: null,
  yearBuilt: 2001,
  address: '1 Main St',
  city: 'Miami',
  state: 'FL',
  zip: '33101',
  description: 'Bright second floor office suite close to transit.',
  imageUrls: ['https://img.test/1.jpg', 'https://img.test/2.jpg'],
  brokerName: 'Sam',
  brokerCompany: 'Acme',
  brokerPhone: '3055550100',
  brokerEmail: 'sam@example.com',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
} satisfies Listing;

describe('ListingFormPage', () => {
  let fixture: ComponentFixture<ListingFormPage>;
  let httpTesting: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    httpTesting = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(ListingFormPage);
  });

  afterEach(() => httpTesting.verify());

  describe('create mode', () => {
    beforeEach(async () => {
      await fixture.whenStable();
    });

    it('shows validation errors and sends nothing when submitted empty', async () => {
      await submit(fixture);

      expect(text(fixture)).toContain('At least 5 characters.');
      expect(text(fixture)).toContain('5-digit ZIP.');
      expect(text(fixture)).toContain('Enter a valid email.');
      httpTesting.expectNone(LISTINGS_URL);
    });

    it('posts a cleaned-up listing and opens it', async () => {
      fillForm(fixture, VALID_VALUES);

      await submit(fixture);
      const request = httpTesting.expectOne(LISTINGS_URL);
      expect(request.request.method).toBe('POST');
      expect(request.request.body).toMatchObject({
        title: 'Retail Strip in Boca',
        state: 'FL',
        price: 2450000,
        imageUrls: ['https://img.test/a.jpg', 'https://img.test/b.jpg'],
      });
      request.flush({ ...EXISTING_LISTING, id: 42 });

      await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith(['/listings', 42]));
    });

    it('shows the API validation messages when the server rejects it', async () => {
      fillForm(fixture, VALID_VALUES);

      await submit(fixture);
      httpTesting
        .expectOne(LISTINGS_URL)
        .flush({ message: ['price must not be less than 0'] }, { status: 400, statusText: 'Bad Request' });

      await vi.waitFor(() => expect(text(fixture)).toContain('price must not be less than 0'));
      expect(navigate).not.toHaveBeenCalled();
      expect(button(fixture).disabled).toBe(false);
    });
  });

  describe('edit mode', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('id', 7);
      fixture.detectChanges(); // Fires the httpResource GET; whenStable() would wait on it forever.
      httpTesting.expectOne(`${LISTINGS_URL}/7`).flush(EXISTING_LISTING);
      await fixture.whenStable();
    });

    it('prefills the form from the loaded listing', () => {
      expect(input(fixture, 'title').value).toBe('Existing Office');
      expect(input(fixture, 'leaseRateSqftYear').value).toBe('24');
      expect(input(fixture, 'imageUrlsText').value).toBe('https://img.test/1.jpg\nhttps://img.test/2.jpg');
      expect(button(fixture).textContent).toContain('Save changes');
    });

    it('saves changes with PATCH to the same listing', async () => {
      fillForm(fixture, { title: 'Renamed Office' });

      await submit(fixture);
      const request = httpTesting.expectOne(`${LISTINGS_URL}/7`);
      expect(request.request.method).toBe('PATCH');
      expect(request.request.body.title).toBe('Renamed Office');
      request.flush({ ...EXISTING_LISTING, title: 'Renamed Office' });

      await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith(['/listings', 7]));
    });
  });
});

function input(fixture: ComponentFixture<ListingFormPage>, name: string): HTMLInputElement {
  return fixture.nativeElement.querySelector(`[formcontrolname="${name}"]`);
}

function button(fixture: ComponentFixture<ListingFormPage>): HTMLButtonElement {
  return fixture.nativeElement.querySelector('button[type="submit"]');
}

function text(fixture: ComponentFixture<ListingFormPage>): string {
  return fixture.nativeElement.textContent;
}

/** Types into the real inputs, the way a user would, so the reactive form sees DOM events. */
function fillForm(fixture: ComponentFixture<ListingFormPage>, values: Record<string, string>): void {
  for (const [name, value] of Object.entries(values)) {
    const element = input(fixture, name);
    element.value = value;
    element.dispatchEvent(new Event('input'));
  }
}

async function submit(fixture: ComponentFixture<ListingFormPage>): Promise<void> {
  button(fixture).click();
  await fixture.whenStable();
}

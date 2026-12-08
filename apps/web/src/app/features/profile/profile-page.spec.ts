import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthStore, ME_URL, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../../core/auth-store';
import { User } from '../../core/models/user';
import { ProfilePage } from './profile-page';

const DEMO_USER: User = {
  id: 1,
  email: 'demo@example.com',
  name: 'Demo Broker',
  phone: null,
  company: 'Plotline Realty',
  createdAt: '2026-03-15T12:00:00Z',
};

describe('ProfilePage', () => {
  let fixture: ComponentFixture<ProfilePage>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'token-123');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEMO_USER));
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProfilePage);
    fixture.detectChanges(); // Fires the httpResource GET; whenStable() would wait on it forever.
    httpTesting.expectOne(ME_URL).flush(DEMO_USER);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('shows the read-only details and prefills the form', () => {
    expect(fixture.nativeElement.querySelector('[data-testid="profile-email"]').textContent).toContain('demo@example.com');
    expect(fixture.nativeElement.querySelector('[data-testid="profile-member-since"]').textContent).toContain('March 2026');
    expect(input(fixture, 'name').value).toBe('Demo Broker');
    expect(input(fixture, 'phone').value).toBe('');
    expect(input(fixture, 'company').value).toBe('Plotline Realty');
  });

  it('saves with PATCH, confirms, and updates the signed-in user', async () => {
    fill(fixture, { name: '  New Name ', phone: '5615550100', company: '' });

    await submit(fixture);
    const request = httpTesting.expectOne(ME_URL);
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ name: 'New Name', phone: '5615550100', company: null });
    request.flush({ ...DEMO_USER, name: 'New Name', phone: '5615550100', company: null });

    await vi.waitFor(() => expect(text(fixture)).toContain('Profile saved.'));
    expect(TestBed.inject(AuthStore).user()?.name).toBe('New Name');
  });

  it('requires a name', async () => {
    fill(fixture, { name: '' });

    await submit(fixture);

    expect(text(fixture)).toContain('Required.');
    httpTesting.expectNone(ME_URL);
  });

  it('shows the API validation messages', async () => {
    fill(fixture, { phone: '12' });

    await submit(fixture);
    httpTesting
      .expectOne(ME_URL)
      .flush({ message: ['phone must be longer than or equal to 7 characters'] }, { status: 400, statusText: 'Bad Request' });

    await vi.waitFor(() => expect(text(fixture)).toContain('phone must be longer than or equal to 7 characters'));
    expect(text(fixture)).not.toContain('Profile saved.');
    expect(TestBed.inject(AuthStore).user()?.phone).toBeNull();
  });
});

function input(fixture: ComponentFixture<ProfilePage>, name: string): HTMLInputElement {
  return fixture.nativeElement.querySelector(`[formcontrolname="${name}"]`);
}

function text(fixture: ComponentFixture<ProfilePage>): string {
  return fixture.nativeElement.textContent;
}

function fill(fixture: ComponentFixture<ProfilePage>, values: Record<string, string>): void {
  for (const [name, value] of Object.entries(values)) {
    const element = input(fixture, name);
    element.value = value;
    element.dispatchEvent(new Event('input'));
  }
}

async function submit(fixture: ComponentFixture<ProfilePage>): Promise<void> {
  fixture.nativeElement.querySelector('button[type="submit"]').click();
  await fixture.whenStable();
}

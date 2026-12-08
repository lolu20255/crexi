import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthStore, LOGIN_URL } from '../../core/auth-store';
import { LoginPage } from './login-page';

const DEMO_USER = { id: 1, email: 'demo@example.com', name: 'Demo', phone: null, company: null, createdAt: '2026-01-01T00:00:00Z' };

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let httpTesting: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    httpTesting = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(LoginPage);
    await fixture.whenStable();
  });

  afterEach(() => httpTesting.verify());

  it('shows field errors and sends nothing when submitted empty', async () => {
    await submit(fixture);

    expect(text(fixture)).toContain('Enter a valid email.');
    expect(text(fixture)).toContain('Required.');
    httpTesting.expectNone(LOGIN_URL);
  });

  it('rejects a malformed email', async () => {
    fill(fixture, { email: 'not-an-email', password: 'demo1234' });

    await submit(fixture);

    expect(text(fixture)).toContain('Enter a valid email.');
    httpTesting.expectNone(LOGIN_URL);
  });

  it('shows the server message on wrong credentials and re-enables the button', async () => {
    fill(fixture, { email: 'demo@example.com', password: 'wrong' });

    await submit(fixture);
    expect(button(fixture).textContent).toContain('Signing in...');
    expect(button(fixture).disabled).toBe(true);
    httpTesting
      .expectOne(LOGIN_URL)
      .flush({ message: 'Invalid email or password' }, { status: 401, statusText: 'Unauthorized' });

    await vi.waitFor(() => expect(text(fixture)).toContain('Invalid email or password'));
    expect(button(fixture).disabled).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('signs in and goes to the returnUrl', async () => {
    fixture.componentRef.setInput('returnUrl', '/saved');
    fill(fixture, { email: 'demo@example.com', password: 'demo1234' });

    await submit(fixture);
    httpTesting.expectOne(LOGIN_URL).flush({ accessToken: 'token-123', user: DEMO_USER });

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/saved'));
    expect(TestBed.inject(AuthStore).isSignedIn()).toBe(true);
  });

  it('goes home when the returnUrl points off-site', async () => {
    fixture.componentRef.setInput('returnUrl', '//evil.example.com');
    fill(fixture, { email: 'demo@example.com', password: 'demo1234' });

    await submit(fixture);
    httpTesting.expectOne(LOGIN_URL).flush({ accessToken: 'token-123', user: DEMO_USER });

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/'));
  });
});

function button(fixture: ComponentFixture<LoginPage>): HTMLButtonElement {
  return fixture.nativeElement.querySelector('button[type="submit"]');
}

function text(fixture: ComponentFixture<LoginPage>): string {
  return fixture.nativeElement.textContent;
}

function fill(fixture: ComponentFixture<LoginPage>, values: Record<string, string>): void {
  for (const [name, value] of Object.entries(values)) {
    const element: HTMLInputElement = fixture.nativeElement.querySelector(`[formcontrolname="${name}"]`);
    element.value = value;
    element.dispatchEvent(new Event('input'));
  }
}

async function submit(fixture: ComponentFixture<LoginPage>): Promise<void> {
  button(fixture).click();
  await fixture.whenStable();
}

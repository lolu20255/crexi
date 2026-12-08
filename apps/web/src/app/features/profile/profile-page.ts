import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { AuthStore, ME_URL } from '../../core/auth-store';
import { extractMessages } from '../../core/http-errors';
import { ProfileUpdate, User } from '../../core/models/user';
import { ProfileApi } from '../../core/profile-api';

@Component({
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './profile-page.html',
})
export class ProfilePage {
  private readonly api = inject(ProfileApi);
  private readonly auth = inject(AuthStore);
  private readonly formBuilder = inject(FormBuilder);
  protected readonly me = httpResource<User>(() => ME_URL);
  protected readonly saving = signal(false);
  protected readonly saved = signal(false);
  protected readonly serverErrors = signal<string[]>([]);
  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    phone: [''],
    company: [''],
  });

  constructor() {
    effect(() => {
      if (!this.me.hasValue()) return; // value() throws while the resource is in an error state.
      const user = this.me.value();
      this.form.reset({ name: user.name, phone: user.phone ?? '', company: user.company ?? '' });
    });
  }

  protected showError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected async save(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverErrors.set([]);
    try {
      const user = await firstValueFrom(this.api.update(this.toUpdate()));
      this.applySavedUser(user);
    } catch (error) {
      this.serverErrors.set(extractMessages(error));
    } finally {
      this.saving.set(false);
    }
  }

  private applySavedUser(user: User): void {
    this.auth.setUser(user);
    this.me.set(user);
    this.saved.set(true);
  }

  private toUpdate(): ProfileUpdate {
    const { name, phone, company } = this.form.getRawValue();
    return { name: name.trim(), phone: phone.trim() || null, company: company.trim() || null };
  }
}

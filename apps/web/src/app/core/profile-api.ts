import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ME_URL } from './auth-store';
import { ProfileUpdate, User } from './models/user';

@Injectable({ providedIn: 'root' })
export class ProfileApi {
  private readonly http = inject(HttpClient);

  update(changes: ProfileUpdate): Observable<User> {
    return this.http.patch<User>(ME_URL, changes);
  }
}

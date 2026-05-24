import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { MockApiService } from './mock-api.service';
import { AuthResponse, LoginPayload, RegisterPayload, User } from '../models';
import { STORAGE_KEYS } from '../constants/app-config';

/**
 * AuthService
 * -----------
 * Holds the authenticated user as a Signal and persists the (fake) session in
 * localStorage so a page refresh keeps the user logged in. All credential
 * exchange is delegated to the MockApiService.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(MockApiService);
  private readonly router = inject(Router);

  private readonly _user = signal<User | null>(this.restore());

  /** Reactive, read-only view of the current user. */
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.api.login(payload).pipe(tap((res) => this.persist(res)));
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.api.register(payload).pipe(tap((res) => this.persist(res)));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
    this._user.set(null);
    this.router.navigateByUrl('/login');
  }

  private persist(res: AuthResponse): void {
    localStorage.setItem(STORAGE_KEYS.token, res.token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(res.user));
    this._user.set(res.user);
  }

  private restore(): User | null {
    try {
      const token = localStorage.getItem(STORAGE_KEYS.token);
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      if (!token || !raw) {
        return null;
      }
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}

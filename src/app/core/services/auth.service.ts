
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  BehaviorSubject,
  Observable,
  of
} from 'rxjs';

import {
  catchError,
  map,
  switchMap,
  tap
} from 'rxjs/operators';

import { environment } from '../../../environments/environments';
import { CsrfService } from '../../csrf.service';

export interface AuthUser {
  id: number;
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  username?: string | null;
  email: string;
  phone?: string | null;
  profileImgUrl?: string | null;
  picture?: string | null;
  role?: string | null;
}

export interface LoginResponse {
  success?: boolean;
  message?: string;
  data?: {
    userId: number;
    email: string;
    role: string;
  };
}

export interface RegisterResponse {
  success?: boolean;
  message?: string;
  data?: {
    userId: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface SessionResponse {
  success?: boolean;
  data?: AuthUser | null;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly csrfService = inject(CsrfService);

  private readonly apiUrl =
    `${environment.apiUrl.replace(/\/+$/, '')}/auth`;

  private sessionVersion = 0;
  private readonly currentUserSubject =new BehaviorSubject<AuthUser | null>(null);

  readonly currentUser$ =this.currentUserSubject.asObservable();

  /**
   * Current authenticated user.
   */
  get currentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  /**
   * Update authenticated user.
   */
  setCurrentUser(user: AuthUser): void {
    this.currentUserSubject.next(user);
  }

  /**
   * Clear authenticated user.
   */
  clearCurrentUser(): void {
    this.sessionVersion += 1;
    this.currentUserSubject.next(null);
  }

  /**
   * Restore the server-side session after page refresh.
   *
   * Backend:
   * GET /auth/me
   */
  restoreSession(): Observable<AuthUser | null> {
    const requestVersion = this.sessionVersion;

    return this.http.get<SessionResponse>(
      `${this.apiUrl}/me`,
      {
        withCredentials: true
      }
    ).pipe(

      map(response => response.data ?? null),

      tap(user => {
        if (requestVersion !== this.sessionVersion) {
          return;
        }

        if (user) {
          this.setCurrentUser(user);
        } else {
          this.clearCurrentUser();
        }
      }),

      catchError(error => {

        if (requestVersion === this.sessionVersion) {
          this.clearCurrentUser();
        }

        if (
          error?.status !== 401 &&
          error?.status !== 403
        ) {
          console.error(
            'Session restoration failed:',
            error
          );
        }

        return of(null);
      })
    );
  }

  /**
   * Login using email and password.
   *
   * Backend:
   * POST /auth/login
   */
  loginWithPassword(
    email: string,
    password: string
  ): Observable<LoginResponse> {

    return this.csrfService.initialize().pipe(

      switchMap(() =>
        this.http.post<LoginResponse>(
          `${this.apiUrl}/login`,
          new URLSearchParams({
            email: email.trim(),
            password
          }).toString(),
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            withCredentials: true
          }
        )
      ),

      switchMap(response => {

        if (!response?.success || !response.data) {
          return of(response);
        }

        const authenticatedUser: AuthUser = {
          id: response.data.userId,
          email: response.data.email,
          role: response.data.role
        };

        this.sessionVersion += 1;
        this.setCurrentUser(authenticatedUser);

        // Refresh the authenticated session and load the complete profile.
        return this.csrfService.refresh().pipe(
          switchMap(() => this.restoreSession()),
          map(user => {
            if (!user) {
              this.setCurrentUser(authenticatedUser);
            }

            return response;
          })
        );
      })
    );
  }

  /**
   * Register a user with the provided account details.
   *
   * Backend:
   * POST /auth/register
   */
  register(
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword: string
  ): Observable<RegisterResponse> {
    return this.csrfService.initialize().pipe(
      switchMap(() =>
        this.http.post<RegisterResponse>(
          `${this.apiUrl}/register`,
          {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            password,
            confirmPassword
          },
          {
            withCredentials: true
          }
        )
      )
    );
  }

  /**
   * Logout and invalidate the server-side session.
   *
   * Backend:
   * POST /auth/logout
   */
  logout(): Observable<void> {

    return this.csrfService.refresh().pipe(

      switchMap(() =>
        this.http.post<void>(
          `${this.apiUrl}/logout`,
          {},
          {
            withCredentials: true
          }
        )
      ),

      tap(() => {
        this.clearCurrentUser();
      }),

      // Obtain a fresh CSRF token for the anonymous session.
      switchMap(() =>
        this.csrfService.refresh()
      )
    );
  }
}

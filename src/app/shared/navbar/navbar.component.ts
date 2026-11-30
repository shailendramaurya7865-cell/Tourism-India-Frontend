import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';

import { AuthService, AuthUser } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatMenuModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly mobileMenuOpen = signal(false);
  readonly profileMenuOpen = signal(false);
  readonly loggingOut = signal(false);

  readonly currentUser = toSignal(this.authService.currentUser$, {
    initialValue: null,
  });

  ngOnInit(): void {
    // Restore the user from the server session after page refresh.
    this.authService.restoreSession().subscribe();
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((isOpen) => !isOpen);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
    this.profileMenuOpen.set(false);
  }

  getInitials(user: AuthUser): string {
    const first = user.firstName?.trim().charAt(0) ?? '';
    const last = user.lastName?.trim().charAt(0) ?? '';

    if (first || last) {
      return `${first}${last}`.toUpperCase();
    }

    return user.email.charAt(0).toUpperCase();
  }

  logout(): void {
    if (this.loggingOut()) {
      return;
    }

    this.loggingOut.set(true);

    this.authService.logout().subscribe({
      next: () => {
        this.loggingOut.set(false);
        this.closeMobileMenu();
        void this.router.navigateByUrl('/');
      },
      error: (error) => {
        this.loggingOut.set(false);

        // If the server session has already expired, clear the UI too.
        if (error.status === 401 || error.status === 403) {
          this.authService.clearCurrentUser();
          this.closeMobileMenu();
          void this.router.navigateByUrl('/');
          return;
        }

        console.error('Logout failed:', error);
      },
    });
  }
}

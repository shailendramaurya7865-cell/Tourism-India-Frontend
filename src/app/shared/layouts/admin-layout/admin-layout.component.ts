
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, AuthUser } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly currentUser$ = this.authService.currentUser$;
  profileMenuOpen = false;
  loggingOut = false;

  navigation = [
    {
      heading: '',
      items: [
        { label: 'Dashboard', icon: '▦', route: '/admin/dashboard' }
      ]
    },
    {
      heading: 'DESTINATIONS',
      items: [
        { label: 'States', icon: '♟', route: '/admin/states' },
        { label: 'Cities', icon: '▥', route: '/admin/cities' },
        { label: 'Tourist Places', icon: '♦', route: '/admin/tourist-places' },
        { label: 'Categories', icon: '▦', route: '/admin/categories' }
      ]
    },
    {
      heading: 'USER MANAGEMENT',
      items: [
        { label: 'Users', icon: '♟', route: '/admin/users' },
        { label: 'Roles & Permissions', icon: '♙', route: '/admin/roles' }
      ]
    },
    {
      heading: 'SYSTEM',
      items: [
        { label: 'Settings', icon: '⚙', route: '/admin/settings' }
      ]
    }
  ];

  getInitials(user: AuthUser): string {
    const first = user.firstName?.trim().charAt(0) ?? '';
    const last = user.lastName?.trim().charAt(0) ?? '';

    return (first + last || user.email.charAt(0)).toUpperCase();
  }

  toggleProfileMenu(): void {
    this.profileMenuOpen = !this.profileMenuOpen;
  }

  logout(): void {
    if (this.loggingOut) {
      return;
    }

    this.loggingOut = true;
    this.authService.logout().subscribe({
      next: () => {
        this.loggingOut = false;
        this.profileMenuOpen = false;
        void this.router.navigateByUrl('/');
      },
      error: error => {
        this.loggingOut = false;

        if (error.status === 401 || error.status === 403) {
          this.authService.clearCurrentUser();
          void this.router.navigateByUrl('/');
          return;
        }

        console.error('Admin logout failed:', error);
      }
    });
  }
}

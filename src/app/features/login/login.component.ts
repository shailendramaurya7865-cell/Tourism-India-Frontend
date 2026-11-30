import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { AuthService, LoginResponse } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatFormFieldModule, MatInputModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  email = '';
  password = '';
  message = '';
  loading = false;
  hasError = false;

  ngOnInit(): void {
    if (this.activatedRoute.snapshot.queryParamMap.get('registered') === 'true') {
      this.message = 'Registration successful. Please log in.';
    }
  }

  submitLogin(): void {
    if (this.loading) {
      return;
    }

    this.message = '';
    this.hasError = false;

    if (!this.email.trim() || !this.password) {
      this.hasError = true;
      this.message = 'Please enter your email and password.';
      return;
    }

    this.loading = true;
    this.message = 'Signing in...';

    this.authService.loginWithPassword(this.email.trim(), this.password).subscribe({
      next: (response: LoginResponse) => {
        this.loading = false;

        if (!response?.success || !response.data) {
          this.hasError = true;
          this.message = response?.message || 'Login failed. Please try again.';
          return;
        }

        this.message = `Welcome, ${response.data.email}!`;

        if (response.data.role?.trim().toUpperCase() === 'ADMIN') {
          void this.router.navigateByUrl('/admin/dashboard');
        } else {
          void this.router.navigateByUrl('/');
        }
      },
      error: (error) => {
        this.loading = false;
        this.hasError = true;
        this.message = this.getLoginErrorMessage(error);
        console.error('Password login failed:', error);
      },
    });
  }

  private getLoginErrorMessage(error: {
    status?: number;
    error?: {
      detail?: string;
      message?: string;
    };
  }): string {
    if (error.status === 0) {
      return 'Cannot reach the server. Check your connection and backend.';
    }

    if (error.status === 401) {
      return 'Invalid email or password.';
    }

    if (error.status === 403) {
      return 'Your account is inactive or security verification failed.';
    }

    return error.error?.detail || error.error?.message || 'Login failed. Please try again.';
  }
}

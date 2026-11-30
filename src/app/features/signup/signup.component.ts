import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService, RegisterResponse } from '../../core/services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatFormFieldModule, MatInputModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css',
})
export class SignupComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  confirmPassword = '';
  message = '';
  loading = false;
  hasError = false;

  submitSignup(): void {
    if (this.loading) {
      return;
    }

    this.message = '';
    this.hasError = false;

    if (
      !this.firstName.trim() ||
      !this.lastName.trim() ||
      !this.email.trim() ||
      !this.password ||
      !this.confirmPassword
    ) {
      this.hasError = true;
      this.message = 'Please complete all fields.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.hasError = true;
      this.message = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.message = 'Creating your account...';

    this.authService
      .register(this.firstName, this.lastName, this.email, this.password, this.confirmPassword)
      .subscribe({
        next: (response: RegisterResponse) => {
          this.loading = false;

          if (!response?.success || !response.data) {
            this.hasError = true;
            this.message = response?.message || 'Sign up failed. Please try again.';
            return;
          }

          void this.router.navigate(['/login'], {
            queryParams: { registered: 'true' },
          });
        },
        error: (error) => {
          this.loading = false;
          this.hasError = true;
          this.message = this.getSignupErrorMessage(error);
          console.error('Registration failed:', error);
        },
      });
  }

  private getSignupErrorMessage(error: {
    status?: number;
    error?: {
      detail?: string;
      message?: string;
    };
  }): string {
    if (error.status === 0) {
      return 'Cannot reach the server. Check your connection and backend.';
    }

    return (
      error.error?.detail ||
      error.error?.message ||
      'Sign up failed. Please review your details and try again.'
    );
  }
}

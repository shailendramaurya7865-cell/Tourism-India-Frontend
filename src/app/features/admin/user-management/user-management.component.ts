import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { AdminUserService } from '../../../core/services/admin-user.service';
import { AdminUser, AdminUserStats } from '../models/admin-user.model';
import { PageResponse } from '../../../shared/models/page-response.model';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent implements OnInit {
  private readonly userService = inject(AdminUserService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly pageSize = 10;
  users: AdminUser[] = [];
  stats: AdminUserStats = {
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    adminUsers: 0
  };

  currentPage = 0;
  totalPages = 0;
  totalElements = 0;
  searchTerm = '';
  roleFilter = 'ALL';
  statusFilter = 'ALL';
  loading = false;
  statsLoading = true;
  errorMessage = '';
  statsErrorMessage = '';

  ngOnInit(): void {
    this.loadUsers();
    this.loadStats();
  }

  get filteredUsers(): AdminUser[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.users.filter(user => {
      const name = this.getDisplayName(user).toLowerCase();
      const matchesSearch = !search ||
        name.includes(search) ||
        user.email.toLowerCase().includes(search) ||
        (user.phoneNumber ?? '').toLowerCase().includes(search);
      const matchesRole = this.roleFilter === 'ALL' || user.role === this.roleFilter;
      const matchesStatus = this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' ? user.status : !user.status);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index);
  }

  getDisplayName(user: AdminUser): string {
    const username = user.username?.trim();
    return username || user.email.split('@')[0] || user.email;
  }

  getAvatarLetter(user: AdminUser): string {
    return this.getDisplayName(user).charAt(0).toUpperCase() || '?';
  }

  loadUsers(): void {
    if (this.loading) return;

    this.loading = true;
    this.errorMessage = '';
    this.userService.getUsers(this.currentPage, this.pageSize)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: PageResponse<AdminUser>) => {
          this.users = response.content ?? [];
          this.totalElements = response.totalElements ?? this.users.length;
          this.totalPages = response.totalPages ?? Math.ceil(this.totalElements / this.pageSize);
          this.cdr.detectChanges();
        },
        error: error => {
          this.users = [];
          this.totalElements = 0;
          this.totalPages = 0;
          this.errorMessage = this.getErrorMessage(error, 'Unable to load users. Please try again.');
          console.error('Load admin users failed:', error);
          this.cdr.detectChanges();
        }
      });
  }

  loadStats(): void {
    this.statsLoading = true;
    this.statsErrorMessage = '';
    this.userService.getStats()
      .pipe(finalize(() => {
        this.statsLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: stats => {
          this.stats = stats;
          this.cdr.detectChanges();
        },
        error: error => {
          this.statsErrorMessage = this.getErrorMessage(error, 'Unable to load user statistics.');
          console.error('Load admin user statistics failed:', error);
          this.cdr.detectChanges();
        }
      });
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages || page === this.currentPage || this.loading) return;
    this.currentPage = page;
    this.loadUsers();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.roleFilter = 'ALL';
    this.statusFilter = 'ALL';
  }

  get hasActiveFilters(): boolean {
    return Boolean(this.searchTerm.trim()) ||
      this.roleFilter !== 'ALL' ||
      this.statusFilter !== 'ALL';
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (
      typeof error === 'object' &&
      error !== null &&
      'error' in error &&
      typeof error.error === 'object' &&
      error.error !== null &&
      'message' in error.error &&
      typeof error.error.message === 'string'
    ) {
      return error.error.message;
    }

    return fallback;
  }
}

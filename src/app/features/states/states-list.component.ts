import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { StateService } from '../../core/services/state.services';
import { State } from '../../core/models/state.model';

@Component({
  selector: 'app-states-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './states-list.component.html',
  styleUrl: './states-list.component.css',
})
export class StatesListComponent implements OnInit {
  private readonly stateService = inject(StateService);
  private readonly cdr = inject(ChangeDetectorRef);

  states: State[] = [];
  loading = false;
  errorMessage = '';
  searchTerm = '';
  sortBy: 'name-asc' | 'name-desc' = 'name-asc';
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;

  readonly pageSizeOptions = [10, 20, 50];
  readonly Math = Math;

  get visibleStates(): State[] {
    const term = this.searchTerm.trim().toLocaleLowerCase();
    const states = this.states.filter((state) =>
      `${state.name} ${state.tagline ?? ''} ${state.description ?? ''}`
        .toLocaleLowerCase()
        .includes(term),
    );

    return states.sort((first, second) => {
      const comparison = first.name.localeCompare(second.name);
      return this.sortBy === 'name-asc' ? comparison : -comparison;
    });
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index);
  }

  ngOnInit(): void {
    this.loadStates();
  }

  loadStates(page = this.currentPage): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.stateService.getStatesPage(page, this.pageSize).subscribe({
      next: (response) => {
        this.states = response.content;
        this.currentPage = response.number;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Unable to load public states.', error);
        this.loading = false;
        this.errorMessage = 'Unable to load states. Please try again.';
        this.cdr.detectChanges();
      },
    });
  }

  retry(): void {
    this.loadStates();
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages && page !== this.currentPage) {
      this.loadStates(page);
    }
  }

  changePageSize(size: number): void {
    if (this.pageSizeOptions.includes(size) && size !== this.pageSize) {
      this.pageSize = size;
      this.loadStates(0);
    }
  }

  getStateInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .map((word) => word.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  getStateDescription(state: State): string {
    return (
      state.description ||
      `Discover the culture, heritage, landscapes and remarkable destinations of ${state.name}.`
    );
  }

  getStateTagline(state: State): string {
    return (
      state.tagline ||
      `Discover the culture, heritage, landscapes and remarkable destinations of ${state.name}.`
    );
  }
}

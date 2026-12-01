import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { TouristPlaceService } from '../../core/services/tourist-place.service';
import { TouristPlace } from '../../core/models/tourist-place.model';

@Component({
  selector: 'app-tourist-place-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './tourist-place-list.component.html',
  styleUrl: './tourist-place-list.component.css',
})
export class TouristPlacesListComponent implements OnInit {
  private readonly touristPlaceService = inject(TouristPlaceService);
  private readonly cdr = inject(ChangeDetectorRef);

  touristPlaces: TouristPlace[] = [];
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

  get visibleTouristPlaces(): TouristPlace[] {
    const term = this.searchTerm.trim().toLocaleLowerCase();
    const places = this.touristPlaces.filter((place) =>
      `${place.title} ${place.slug ?? ''} ${place.cityName ?? ''} ${place.stateName ?? ''}`
        .toLocaleLowerCase()
        .includes(term),
    );

    return places.sort((first, second) => {
      const comparison = first.title.localeCompare(second.title);
      return this.sortBy === 'name-asc' ? comparison : -comparison;
    });
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index);
  }

  ngOnInit(): void {
    this.loadTouristPlaces();
  }

  loadTouristPlaces(page = this.currentPage): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.touristPlaceService.getTouristPlacesPage(page, this.pageSize).subscribe({
      next: (response) => {
        this.touristPlaces = response.content;
        this.currentPage = response.number;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Unable to load public tourist places.', error);
        this.loading = false;
        this.errorMessage = 'Unable to load tourist places. Please try again.';
        this.cdr.detectChanges();
      },
    });
  }

  retry(): void {
    this.loadTouristPlaces();
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages && page !== this.currentPage) {
      this.loadTouristPlaces(page);
    }
  }

  changePageSize(size: number): void {
    if (this.pageSizeOptions.includes(size) && size !== this.pageSize) {
      this.pageSize = size;
      this.loadTouristPlaces(0);
    }
  }

  getTouristPlacesInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .map((word) => word.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }
}

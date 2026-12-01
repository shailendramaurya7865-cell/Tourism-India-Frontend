import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { CityService } from '../../core/services/city.services';
import { City } from '../../core/models/city.model';

@Component({
  selector: 'app-cities-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './city-list.component.html',
  styleUrl: './city-list.component.css',
})
export class CitiesListComponent implements OnInit {
  private readonly cityService = inject(CityService);
  private readonly cdr = inject(ChangeDetectorRef);

  cities: City[] = [];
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

  get visibleCities(): City[] {
    const term = this.searchTerm.trim().toLocaleLowerCase();
    const cities = this.cities.filter((city) =>
      `${city.name} ${city.stateName ?? ''} ${city.shortDescription ?? ''}`
        .toLocaleLowerCase()
        .includes(term),
    );

    return cities.sort((first, second) => {
      const comparison = first.name.localeCompare(second.name);
      return this.sortBy === 'name-asc' ? comparison : -comparison;
    });
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index);
  }

  ngOnInit(): void {
    this.loadCities();
  }

  loadCities(page = this.currentPage): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.cityService.getCitiesPage(page, this.pageSize).subscribe({
      next: (response) => {
        this.cities = response.content;
        this.currentPage = response.number;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Unable to load public cities.', error);
        this.loading = false;
        this.errorMessage = 'Unable to load cities. Please try again.';
        this.cdr.detectChanges();
      },
    });
  }

  retry(): void {
    this.loadCities();
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages && page !== this.currentPage) {
      this.loadCities(page);
    }
  }

  changePageSize(size: number): void {
    if (this.pageSizeOptions.includes(size) && size !== this.pageSize) {
      this.pageSize = size;
      this.loadCities(0);
    }
  }

  getCityInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .map((word) => word.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  getCityDescription(city: City): string {
    return (
      city.shortDescription ||
      `Discover the culture, heritage, landscapes and remarkable destinations of ${city.name}.`
    );
  }
}

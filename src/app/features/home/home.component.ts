import { Component, inject, ChangeDetectionStrategy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { injectQuery } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';

import { HomeService } from '../../core/services/home.service';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly homeService = inject(HomeService);
  readonly homeQuery = injectQuery(() => ({
    queryKey: ['home'],
    queryFn: () => lastValueFrom(this.homeService.getHomeData()),
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnReconnect: false,
  }));
  readonly featuredDestinations = computed(
    () => this.homeQuery.data()?.data?.featuredDestinations ?? [],
  );
  readonly categories = computed(() => this.homeQuery.data()?.data?.categories ?? []);
  readonly loading = computed(() => this.homeQuery.isPending() || this.homeQuery.isFetching());
  readonly errorMessage = computed(() =>
    this.homeQuery.isError() ? 'Unable to load homepage data. Please try again.' : '',
  );

  retry(): void {
    void this.homeQuery.refetch();
  }

  getCategoryIcon(name: string): string {
    const icons: Record<string, string> = {
      Historical: '🏛️',
      Religious: '🛕',
      Beach: '🏖️',
      Adventure: '🧗',
      Wildlife: '🐅',
      'Hill Station': '⛰️',
      Nature: '🌿',
    };

    return icons[name] ?? '✨';
  }
}

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  inject,
} from '@angular/core';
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
export class HomeComponent implements AfterViewInit, OnDestroy {
  private readonly homeService = inject(HomeService);
  private featuredScrollerElement: HTMLElement | null = null;
  private autoScrollTimer: ReturnType<typeof setInterval> | undefined;

  @ViewChild('featuredScroller')
  set featuredScroller(ref: ElementRef<HTMLElement> | undefined) {
    this.featuredScrollerElement = ref?.nativeElement ?? null;
    this.updateAutoScroll();
  }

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
  readonly heroCategories = computed(() => {
    const categories = this.categories().slice(0, 6);
    return categories.length
      ? categories.map((category) => ({
          name: category.name,
          slug: category.slug || this.toSlug(category.name),
        }))
      : [
          { name: 'Heritage', slug: 'heritage' },
          { name: 'Religious', slug: 'religious' },
          { name: 'Nature', slug: 'nature' },
          { name: 'Adventure', slug: 'adventure' },
          { name: 'Beaches', slug: 'beaches' },
          { name: 'Hill Stations', slug: 'hill-stations' },
        ];
  });
  readonly loading = computed(() => this.homeQuery.isPending() || this.homeQuery.isFetching());
  readonly errorMessage = computed(() =>
    this.homeQuery.isError() ? 'Unable to load homepage data. Please try again.' : '',
  );

  retry(): void {
    void this.homeQuery.refetch();
  }

  ngAfterViewInit(): void {
    this.updateAutoScroll();
  }

  ngOnDestroy(): void {
    this.stopAutoScroll();
  }

  scrollFeatured(direction: -1 | 1): void {
    const scroller = this.featuredScrollerElement;
    if (!scroller) {
      return;
    }

    const card = scroller.querySelector<HTMLElement>('.featured-card');
    const gap = Number.parseFloat(getComputedStyle(scroller).columnGap) || 0;
    const step = (card?.getBoundingClientRect().width ?? scroller.clientWidth) + gap;
    const atEnd = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2;
    const atStart = scroller.scrollLeft <= 2;

    if (direction > 0 && atEnd) {
      scroller.scrollTo({ left: 0, behavior: 'smooth' });
      return;
    }

    if (direction < 0 && atStart) {
      scroller.scrollTo({ left: scroller.scrollWidth, behavior: 'smooth' });
      return;
    }

    scroller.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  private updateAutoScroll(): void {
    this.stopAutoScroll();

    if (
      !this.featuredScrollerElement ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    this.autoScrollTimer = setInterval(() => {
      this.scrollFeatured(1);
    }, 3000);
  }

  private stopAutoScroll(): void {
    if (this.autoScrollTimer !== undefined) {
      clearInterval(this.autoScrollTimer);
      this.autoScrollTimer = undefined;
    }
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

  private toSlug(value: string): string {
    return value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
}

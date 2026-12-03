import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { StateDetailService } from '../../core/services/state-detail.service';
import { TouristPlace } from '../../core/models/tourist-place.model';
import {
  PopularCity,
  StateDetailState,
  StateGalleryImage,
} from '../../core/models/state-detail-response.model';

@Component({
  selector: 'app-state-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './state-detail.component.html',
  styleUrl: './state-detail.component.css',
})
export class StateDetailComponent implements OnInit, OnDestroy {
  private requestCount = 0;
  private heroImageTimer: ReturnType<typeof setInterval> | undefined;
  private readonly route = inject(ActivatedRoute);
  private readonly stateDetailService = inject(StateDetailService);
  private readonly cdr = inject(ChangeDetectorRef);

  state: StateDetailState | null = null;
  activeHeroImageIndex = 0;
  popularCities: PopularCity[] = [];
  topTouristPlaces: TouristPlace[] = [];

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    console.log('[State Detail] Component initialized');

    this.route.paramMap.subscribe((params) => {
      const stateId = Number(params.get('id'));

      if (!Number.isInteger(stateId) || stateId <= 0) {
        this.stopHeroImageTimer();
        this.state = null;
        this.loading = false;
        this.errorMessage = 'Invalid state ID.';
        this.cdr.detectChanges();
        return;
      }

      this.loadStateDetail(stateId);
    });
  }

  loadStateDetail(stateId: number): void {
    const requestId = ++this.requestCount;
    this.stopHeroImageTimer();

    console.log(`[State Detail ${requestId}] Starting`, {
      stateId,
    });

    this.loading = true;
    this.errorMessage = '';

    this.stateDetailService.getStateDetail(stateId).subscribe({
      next: (response) => {
        console.log(`[State Detail ${requestId}] Response`, response);

        if (!response.success || !response.data?.state) {
          this.stopHeroImageTimer();
          this.errorMessage = 'Unable to load state information. Please try again.';

          this.state = null;
          this.popularCities = [];
          this.topTouristPlaces = [];
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.state = response.data.state;
        this.activeHeroImageIndex = 0;
        this.popularCities = response.data.popularCities ?? [];

        this.topTouristPlaces = response.data.topTouristPlaces ?? [];

        this.loading = false;

        this.updateHeroImageTimer();
        this.cdr.detectChanges();

        console.log(`[State Detail ${requestId}] Data assigned`, {
          state: this.state?.name,
          cities: this.popularCities.length,
          touristPlaces: this.topTouristPlaces.length,
          loading: this.loading,
        });
      },

      error: (error) => {
        console.error(`[State Detail ${requestId}] Error`, error);

        this.loading = false;
        this.errorMessage = 'Unable to load state information. Please try again.';

        this.cdr.detectChanges();
      },

      complete: () => {
        console.log(`[State Detail ${requestId}] Completed`);
      },
    });
  }

  ngOnDestroy(): void {
    this.stopHeroImageTimer();
  }

  retry(): void {
    const stateId = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isInteger(stateId) && stateId > 0) {
      this.loadStateDetail(stateId);
    }
  }

  get hasStateData(): boolean {
    return this.state !== null;
  }

  get stateImages(): StateGalleryImage[] {
    if (!this.state?.imageUrl) {
      return [];
    }

    const images = Array.isArray(this.state.imageUrl)
      ? this.state.imageUrl
      : [{ imageUrl: this.state.imageUrl, displayOrder: 0 }];

    return images
      .filter((image) => typeof image.imageUrl === 'string' && image.imageUrl.trim())
      .sort((first, second) => first.displayOrder - second.displayOrder);
  }

  changeHeroImage(direction: -1 | 1): void {
    const imageCount = this.stateImages.length;
    if (imageCount < 2) {
      return;
    }

    this.activeHeroImageIndex = (this.activeHeroImageIndex + direction + imageCount) % imageCount;
    this.cdr.detectChanges();
  }

  private updateHeroImageTimer(): void {
    this.stopHeroImageTimer();

    if (this.stateImages.length < 2) {
      return;
    }

    this.heroImageTimer = setInterval(() => {
      this.changeHeroImage(1);
    }, 5000);
  }

  private stopHeroImageTimer(): void {
    if (this.heroImageTimer !== undefined) {
      clearInterval(this.heroImageTimer);
      this.heroImageTimer = undefined;
    }
  }

  resolveImageUrl(imageUrl: string | null | undefined): string {
    if (!imageUrl) {
      return '';
    }

    if (/^(https?:)?\/\//i.test(imageUrl) || imageUrl.startsWith('data:')) {
      return imageUrl;
    }

    const key = imageUrl.replace(/^\/+/, '');
    return `https://tourism-india-images-unique.s3.ap-southeast-2.amazonaws.com/${key}`;
  }

  getCityTagline(city: PopularCity): string {
    return city.cityTagLine ?? city.cityTagline ?? city.cityDescription ?? '';
  }

  hasTouristPlaceImage(imageUrl: string | undefined): boolean {
    return !!imageUrl && imageUrl !== 'place-slug' && imageUrl !== 'place-image';
  }

  formatReviewCount(count: number | undefined): string {
    const reviews = count ?? 0;
    if (reviews >= 1000) {
      return `${(reviews / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    }

    return String(reviews);
  }
}

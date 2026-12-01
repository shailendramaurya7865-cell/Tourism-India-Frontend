import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, expect, it, beforeEach, afterEach } from 'vitest';

import { environment } from '../../../environments/environments';
import { MediaService, createMediaSlug } from './media.service';

describe('MediaService', () => {
  let service: MediaService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(MediaService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('sends file, folder, and normalized slug as multipart form data', () => {
    const file = new File(['image'], '12 angry men.jpg', {
      type: 'image/jpeg',
    });
    const responseData = {
      s3Key: 'states/uttar-pradesh/image.jpg',
      imageUrl: 'https://images.example.com/states/uttar-pradesh/image.jpg',
      fileName: 'image.jpg',
      folder: 'STATES' as const,
      slug: 'uttar-pradesh',
    };
    let responseKey: string | undefined;

    service.uploadImage(file, 'STATES', 'Uttar Pradesh').subscribe((response) => {
      responseKey = response.data.s3Key;
    });

    const request = httpTesting.expectOne(`${environment.apiUrl}/admin/media/upload`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeInstanceOf(FormData);

    const formData = request.request.body as FormData;
    expect(formData.get('file')).toBe(file);
    expect(formData.get('folder')).toBe('STATES');
    expect(formData.get('slug')).toBe('uttar-pradesh');

    request.flush({
      success: true,
      message: 'Image uploaded successfully',
      data: responseData,
    });

    expect(responseKey).toBe(responseData.s3Key);
  });

  it('rejects uploads without a usable slug', () => {
    let errorMessage = '';

    service.uploadImage(new File(['image'], 'image.jpg'), 'STATES', '---').subscribe({
      error: (error: Error) => {
        errorMessage = error.message;
      },
    });

    expect(errorMessage).toBe('An entity slug is required to upload an image.');
    httpTesting.expectNone(`${environment.apiUrl}/admin/media/upload`);
  });

  it('normalizes accented names into URL slugs', () => {
    expect(createMediaSlug('  Côte d’Azur  ')).toBe('cote-d-azur');
  });
});

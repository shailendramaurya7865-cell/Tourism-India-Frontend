import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';

import { environment } from '../../../environments/environments';
import { ApiResponse } from '../models/api-response.model';
import { MediaFolder } from '../../shared/models/media-folder.model';

export interface MediaUploadResponse {
    s3Key: string;
    imageUrl: string;
    fileName: string;
    folder: MediaFolder;
    slug: string;
}

export function createMediaSlug(value: string | null | undefined): string {
    return (value ?? '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

@Injectable({
    providedIn: 'root'
})
export class MediaService {

    private readonly http = inject(HttpClient);

    private readonly mediaUrl =
        `${environment.apiUrl}/admin/media`;

    // ================= UPLOAD IMAGE =================

    uploadImage(
        file: File,
        folder: MediaFolder,
        slug: string
    ): Observable<ApiResponse<MediaUploadResponse>> {
        const normalizedSlug = createMediaSlug(slug);
        if (!normalizedSlug) {
            return throwError(
                () => new Error('An entity slug is required to upload an image.')
            );
        }

        const formData = new FormData();

        formData.append('file', file);
        formData.append('folder', folder);
        formData.append('slug', normalizedSlug);

        return this.http.post<ApiResponse<MediaUploadResponse>>(
            `${this.mediaUrl}/upload`,
            formData
        );
    }

    // ================= DELETE IMAGE =================

    deleteImage(key: string): Observable<ApiResponse<void>> {

        const params = new HttpParams()
            .set('key', key);

        return this.http.delete<ApiResponse<void>>(
            this.mediaUrl,
            { params }
        );
    }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environments';
import { ApiResponse } from '../models/api-response.model';
import { PageResponse } from '../../shared/models/page-response.model';
import { AdminUser, AdminUserStats } from '../../features/admin/models/admin-user.model';

@Injectable({
  providedIn: 'root'
})
export class AdminUserService {
  private readonly http = inject(HttpClient);
  private readonly usersUrl = `${environment.apiUrl.replace(/\/+$/, '')}/admin/users`;

  getUsers(page: number, size: number): Observable<PageResponse<AdminUser>> {
    return this.http
      .get<ApiResponse<PageResponse<AdminUser>>>(this.usersUrl, {
        params: {
          page: page.toString(),
          size: size.toString()
        }
      })
      .pipe(map(response => response.data));
  }

  getStats(): Observable<AdminUserStats> {
    return this.http
      .get<ApiResponse<AdminUserStats>>(`${this.usersUrl}/stats`)
      .pipe(map(response => response.data));
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page } from '../../core/api/page';
import { Activity, ProfileUpdate, Site, UserProfile } from './profile.models';

const ME_URL = '/api/v1/moi';

/** HTTP calls of the signed-in user's own account. */
@Injectable({ providedIn: 'root' })
export class ProfileApi {
  private readonly http = inject(HttpClient);

  get(): Observable<UserProfile> {
    return this.http.get<UserProfile>(ME_URL);
  }

  update(changes: ProfileUpdate): Observable<UserProfile> {
    return this.http.put<UserProfile>(ME_URL, changes);
  }

  /** Closes every session of the user on success (204). */
  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.put<void>(`${ME_URL}/mot-de-passe`, {
      motDePasseActuel: currentPassword,
      nouveauMotDePasse: newPassword,
    });
  }

  history(page: number, size: number): Observable<Page<Activity>> {
    return this.http.get<Page<Activity>>(`${ME_URL}/historique`, { params: { page, size } });
  }

  sites(): Observable<Site[]> {
    return this.http.get<Site[]>('/api/v1/sites');
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private API = 'http://127.0.0.1:8077/api/auth';

  constructor(private http: HttpClient) {}

  login(data: any) {
    return this.http.post<any>(`${this.API}/login`, data).pipe(
      tap(res => {
        localStorage.setItem('access', res.access_token);
        localStorage.setItem('refresh', res.refresh_token);
      })
    );
  }

  signup(data: any) {
    return this.http.post(`${this.API}/signup`, data);
  }

  logout() {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    window.location.href = '/login';
  }

  getAccessToken() {
    return localStorage.getItem('access');
  }

  getRefreshToken() {
    return localStorage.getItem('refresh');
  }

  setAccessToken(token: string) {
    localStorage.setItem('access', token);
  }

  refreshToken() {
    return this.http.post<any>(
      `${this.API}/refresh`,
      {},
      { headers: { Authorization: `Bearer ${this.getRefreshToken()}` } }
    );
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  // ✅ FIXED USERNAME EXTRACTION
  getUsername(): string | null {
    const token = this.getAccessToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.email || null;
    } catch {
      return null;
    }
  }
}

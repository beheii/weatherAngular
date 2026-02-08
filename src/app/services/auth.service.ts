import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, tap, catchError, throwError, switchMap, of } from 'rxjs';

interface LoginDto {
  email: string;
  password: string;
}

interface RegisterDto {
  email: string;
  password: string;
}

interface LoginResponse {
  message: string;
  email: string;
}

interface RefreshResponse {
  message: string;
}

interface UserInfo {
  email: string;
  role: string;
}

interface MeResponse {
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private readonly API_URL = environment.apiUrl;
  private readonly USER_KEY = 'user_data';
  
  isAuthenticated = signal<boolean>(false);
  currentUser = signal<UserInfo | null>(null);

  constructor() {
    if (this.isBrowser()) {
      this.checkAuthStatus();
    }
  }

  login(loginDto: LoginDto): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/login`, loginDto, { withCredentials: true })
      .pipe(
        switchMap((loginResponse) => 
          this.http.get<MeResponse>(`${this.API_URL}/auth/me`, { withCredentials: true })
            .pipe(
              tap((userInfo) => this.setUserData({
                email: userInfo.email || loginDto.email,
                role: userInfo.role || 'User'
              })),
              switchMap(() => of(loginResponse))
            )
        )
      );
  }

  register(registerDto: RegisterDto): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/register`, registerDto, { withCredentials: true });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/logout`, {}, { withCredentials: true })
      .pipe(
        tap(() => this.clearUserData())
      );
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'Admin';
  }

  // isUser(): boolean {
  //   return this.currentUser()?.role === 'User';
  // }

  refreshToken(): Observable<RefreshResponse> {
    return this.http.post<RefreshResponse>(`${this.API_URL}/auth/refresh-token`, {}, { withCredentials: true })
      .pipe(
        tap(() => this.checkAuthStatus()),
        catchError(error => {
          this.clearUserData();
          return throwError(() => error);
        })
      );
  }

  checkAuthStatus(): void {
    if (!this.isBrowser()) {
      return;
    }
    
    const userData = localStorage.getItem(this.USER_KEY);
    if (userData) {
      try {
        const user = JSON.parse(userData) as UserInfo;
        this.isAuthenticated.set(true);
        this.currentUser.set(user);
      } catch {
        this.clearUserData();
      }
    } else {
      // Verify auth status with backend
      this.http.get<MeResponse>(`${this.API_URL}/auth/me`, { withCredentials: true })
        .subscribe({
          next: (response) => this.setUserData({
            email: response.email || '',
            role: response.role || 'User'
          }),
          error: () => this.clearUserData()
        });
    }
  }
// store user data in local storage
  private setUserData(userData: UserInfo): void {
    if (!this.isBrowser()) {
      return;
    }
    localStorage.setItem(this.USER_KEY, JSON.stringify(userData));
    this.isAuthenticated.set(true);
    this.currentUser.set(userData);
  }

  private clearUserData(): void {
    if (this.isBrowser()) {
      localStorage.removeItem(this.USER_KEY);
    }
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }
}


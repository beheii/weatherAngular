import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, NavigationEnd } from '@angular/router';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { AuthService } from '../../services/auth.service';

interface User {
  userId: number;
  email: string;
  role: string;
}

interface PagedResponse<T> {
  data: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private router = inject(Router);
  authService = inject(AuthService);
  private destroy$ = new Subject<void>();
  message = signal<string | null>(null);
  isError = signal(false);
  
  // User list pagination
  users = signal<User[]>([]);
  currentPage = signal(1);
  pageSize = signal(5);
  totalCount = signal(0);
  totalPages = signal(0);
  isLoading = signal(false);
  private isUpdatingUrl = false; // Prevent infinite loops
  
  Math = Math;

  ngOnInit() {
    // Read initial page from URL and load users
    this.readPageFromUrl(true);
    
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.readPageFromUrl(true);
      });
    
    // Listen for browser back/forward buttons 
    window.addEventListener('popstate', this.handlePopState);
  }

  private handlePopState = () => {
    this.readPageFromUrl(true);
  }

  ngOnDestroy() {
    window.removeEventListener('popstate', this.handlePopState);
    this.destroy$.next();
    this.destroy$.complete();
  }

  private readPageFromUrl(loadUsers: boolean = false) {
    const urlParams = new URLSearchParams(window.location.search);
    const pageParam = urlParams.get('page');
    const page = pageParam ? parseInt(pageParam, 10) : 1;
    
    if (page >= 1 && page !== this.currentPage() && !this.isUpdatingUrl) {
      this.currentPage.set(page);
      if (loadUsers) {
        this.loadUsers();
      }
    } else if (loadUsers && !this.isUpdatingUrl) {
      // If page didn't change but we need to load, load users
      this.loadUsers();
    }
  }

  private updateUrl(page: number) {
    if (this.isUpdatingUrl) return;
    
    this.isUpdatingUrl = true;
    const url = new URL(window.location.href);
    const currentPageParam = url.searchParams.get('page');
    const currentPageFromUrl = currentPageParam ? parseInt(currentPageParam, 10) : 1;
    
    // Only update URL if page actually changed
    if (page === currentPageFromUrl) {
      this.isUpdatingUrl = false;
      return;
    }
    
    if (page > 1) {
      url.searchParams.set('page', page.toString());
    } else {
      url.searchParams.delete('page');
    }
    

    window.history.pushState({ page }, '', url.toString());
    
    // Reset flag after a short delay to allow URL reading
    setTimeout(() => {
      this.isUpdatingUrl = false;
    }, 100);
  }

  loadUsers() {
    this.isLoading.set(true);
    const page = this.currentPage();
    const size = this.pageSize();
    
    this.http.get<PagedResponse<User>>(
      `http://localhost:5009/api/users?pageNumber=${page}&pageSize=${size}`,
      { withCredentials: true }
    ).subscribe({
      next: (response) => {
        this.users.set(response.data);
        this.currentPage.set(response.pageNumber);
        this.totalCount.set(response.totalCount);
        this.totalPages.set(response.totalPages);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.message.set(`Error loading users: ${err.error?.message || err.message || 'Failed to load users'}`);
        this.isError.set(true);
        this.isLoading.set(false);
      }
    });
  }

  goToPage(page: number | string) {
    // Only proceed if page is a number
    if (typeof page === 'number' && page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.updateUrl(page);
      this.loadUsers();
    }
  }

  previousPage() {
    if (this.currentPage() > 1) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  getPageNumbers(): (number | string)[] {
    const current = this.currentPage();
    const total = this.totalPages();
    const pages: (number | string)[] = [];
    
    if (total <= 2) {
      // Show all pages if 2 (7) or fewer
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      if (current > 3) {
        pages.push('...');
      }
      
      // Show pages around current page
      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (current < total - 2) {
        pages.push('...');
      }
      
      // Always show last page
      pages.push(total);
    }
    
    return pages;
  }

  logout() {
    this.authService.logout().subscribe();
  }
}


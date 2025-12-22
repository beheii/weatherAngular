import { Component, inject, effect, signal, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    CommonModule,
    LoginComponent,
    RegisterComponent,
    UserDashboardComponent,
    AdminDashboardComponent
  ],
  template: `
    @if (isBillingRoute()) {
      <router-outlet />
    } @else {
      @if (!authService.isAuthenticated()) {
        @if (showRegister()) {
          <app-register (showLogin)="onShowLogin()" />
        } @else {
          <app-login (showRegister)="onShowRegister()" />
        }
      } @else if (authService.isAdmin()) {
        <app-admin-dashboard />
      } @else {
        <app-user-dashboard />
      }
      <router-outlet />
    }
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100vh;
      overflow: hidden;
    }
  `],
  styleUrl: './app.css'
})
export class App implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);
  showRegister = signal(false);
  isBillingRoute = signal(false);

  constructor() {
    // React to auth state changes
    effect(() => {
      this.authService.isAuthenticated();
      this.authService.currentUser();
    });
  }

  ngOnInit() {

    this.updateBillingRoute();
    
    // Track route changes
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateBillingRoute();
      });
  }

  private updateBillingRoute() {
    const url = this.router.url || window.location.pathname;
    const isBilling = url === '/billing' || url.startsWith('/billing/');
    this.isBillingRoute.set(isBilling);
  }

  onShowRegister() {
    this.showRegister.set(true);
  }

  onShowLogin() {
    this.showRegister.set(false);
  }
}

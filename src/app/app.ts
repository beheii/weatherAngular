import { Component, inject, effect, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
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
export class App {
  authService = inject(AuthService);
  showRegister = signal(false);

  constructor() {
    // React to auth state changes
    effect(() => {
      this.authService.isAuthenticated();
      this.authService.currentUser();
    });
  }

  onShowRegister() {
    this.showRegister.set(true);
  }

  onShowLogin() {
    this.showRegister.set(false);
  }
}

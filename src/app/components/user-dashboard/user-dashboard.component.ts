import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { WeatherComponent } from '../weather/weather.component';
import { AuthService } from '../../services/auth.service';
import { BillingService, SubscriptionStatus } from '../../services/billing.service';

@Component({
  selector: 'app-user-dashboard',
  imports: [CommonModule, WeatherComponent, RouterModule],
  templateUrl: './user-dashboard.component.html',
  styleUrl: './user-dashboard.component.css'
})
export class UserDashboardComponent implements OnInit {
  authService = inject(AuthService);
  billingService = inject(BillingService);
  router = inject(Router);

  subscription = signal<SubscriptionStatus | null>(null);
  loadingSubscription = signal<boolean>(true);

  ngOnInit(): void {
    this.loadSubscription();
  }

  loadSubscription(): void {
    this.billingService.getSubscription().subscribe({
      next: (data) => {
        this.subscription.set(data);
        this.loadingSubscription.set(false);
      },
      error: () => {
        this.loadingSubscription.set(false);
      }
    });
  }

  logout() {
    this.authService.logout().subscribe();
  }

  manageBilling(): void {
    this.billingService.createPortalSession().subscribe({
      next: (response) => {
        window.location.href = response.url;
      },
      error: (err) => {
        console.error('Error creating portal session:', err);
      }
    });
  }

  renewSubscription(): void {
    this.billingService.createCheckoutSession().subscribe({
      next: (response) => {
        // Redirect to Stripe Checkout
        window.location.href = response.url;
      },
      error: (err) => {
        console.error('Error creating checkout session:', err);
      }
    });
  }

  getStatusText(status: string | null): string {
    switch (status) {
      case 'active':
        return 'Active';
      case 'trialing':
        return 'Trial';
      case 'past_due':
        return 'Trial ended';
      case 'canceled':
        return 'Canceled';
      default:
        return 'No Subscription';
    }
  }
}


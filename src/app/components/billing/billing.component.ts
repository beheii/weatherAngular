import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { BillingService, SubscriptionStatus } from '../../services/billing.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-billing',
  imports: [CommonModule, RouterModule],
  templateUrl: './billing.component.html',
  styleUrl: './billing.component.css'
})
export class BillingComponent implements OnInit {
  private billingService = inject(BillingService);
  private router = inject(Router);
  authService = inject(AuthService);

  subscription = signal<SubscriptionStatus | null>(null);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);
  processing = signal<boolean>(false);

  ngOnInit(): void {
    this.loadSubscription();
  }

  loadSubscription(): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.billingService.getSubscription().subscribe({
      next: (data) => {
        this.subscription.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load subscription status');
        this.loading.set(false);
        console.error('Error loading subscription:', err);
      }
    });
  }

  manageBilling(): void {
    this.processing.set(true);
    this.billingService.createPortalSession().subscribe({
      next: (response) => {
        // Redirect to Stripe Customer Portal
        window.location.href = response.url;
      },
      error: (err) => {
        this.error.set('Failed to open billing portal. Please try again.');
        this.processing.set(false);
        console.error('Error creating portal session:', err);
      }
    });
  }

  getStatusBadgeClass(status: string | null): string {
    switch (status) {
      case 'active':
        return 'badge-success';
      case 'trialing':
        return 'badge-info';
      case 'canceled':
      case 'past_due':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  getStatusText(status: string | null): string {
    switch (status) {
      case 'active':
        return 'Active';
      case 'trialing':
        return 'Trial';
      case 'canceled':
        return 'Canceled';
      case 'past_due':
        return 'Past Due';
      default:
        return 'Unknown';
    }
  }
}


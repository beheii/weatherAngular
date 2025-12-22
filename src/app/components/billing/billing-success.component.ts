import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { BillingService } from '../../services/billing.service';

@Component({
  selector: 'app-billing-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './billing-success.component.html',
  styleUrl: './billing-success.component.css'
})
export class BillingSuccessComponent implements OnInit {
  router = inject(Router);
  billingService = inject(BillingService);
  loading = true;
  subscriptionStatus: any = null;

  ngOnInit(): void {
    // Refresh subscription status after successful payment
    this.billingService.getSubscription().subscribe({
      next: (status) => {
        this.subscriptionStatus = status;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  goToDashboard(): void {
    this.router.navigate(['/']);
  }

  goToBilling(): void {
    this.billingService.createPortalSession().subscribe({
      next: (response) => {
        window.location.href = response.url;
      },
      error: (err) => {
        console.error('Error creating portal session:', err);
      }
    });
  }
}


import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface SubscriptionStatus {
  hasSubscription: boolean;
  status: string | null;
  inTrial: boolean;
  daysRemaining: number | null;
  trialStart: string | null;
  trialEnd: string | null;
  cancelAt: string | null;
  requiresPayment: boolean;
}

export interface PortalSessionResponse {
  url: string;
}

export interface CheckoutSessionResponse {
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class BillingService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.apiUrl;

  getSubscription(): Observable<SubscriptionStatus> {
    return this.http.get<SubscriptionStatus>(`${this.API_URL}/billing/subscription`, { withCredentials: true });
  }

  createPortalSession(): Observable<PortalSessionResponse> {
    return this.http.post<PortalSessionResponse>(`${this.API_URL}/billing/create-portal-session`, {}, { withCredentials: true });
  }

  createCheckoutSession(): Observable<CheckoutSessionResponse> {
    return this.http.post<CheckoutSessionResponse>(`${this.API_URL}/billing/create-checkout-session`, {}, { withCredentials: true });
  }
}


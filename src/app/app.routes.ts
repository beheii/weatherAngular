import { Routes } from '@angular/router';
import { BillingComponent } from './components/billing/billing.component';
import { BillingSuccessComponent } from './components/billing/billing-success.component';
import { RootComponent } from './components/root/root.component';

export const routes: Routes = [
  {
    path: '',
    component: RootComponent
  },
  {
    path: 'billing',
    component: BillingComponent
  },
  {
    path: 'billing/success',
    component: BillingSuccessComponent
  }
];

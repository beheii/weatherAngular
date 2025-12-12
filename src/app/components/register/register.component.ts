import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  private authService = inject(AuthService);
  
  showLogin = output<void>();
  signupData = { email: '', password: '' };
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  goToLogin() {
    this.showLogin.emit();
  }

  onSignUp() {
    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    
    this.authService.register(this.signupData).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.success.set('Account created successfully! Redirecting to login...');
        // Clear form
        this.signupData = { email: '', password: '' };
        // Redirect to login after 2 seconds
        setTimeout(() => {
          this.goToLogin();
        }, 2000);
      },
      error: (err) => {
        this.loading.set(false);
        let errorMsg = 'Sign up failed';
        
        if (err.error) {
          // Handle object error response
          if (typeof err.error === 'object') {
            errorMsg = err.error.errors 
              ? Object.values(err.error.errors).flat().join(', ')
              : err.error.message || err.error.detail || errorMsg;
          } 
          // Handle string error response
          else if (typeof err.error === 'string') {
            errorMsg = err.error;
          }
        }
        
        this.error.set(errorMsg);
      }
    });
  }
}


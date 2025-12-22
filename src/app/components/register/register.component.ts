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
        // after successful registration, automatically log in the user
        this.success.set('Account created successfully! Logging you in...');
        
        // auto-login with the same credentials
        this.authService.login({
          email: this.signupData.email,
          password: this.signupData.password
        }).subscribe({
          next: () => {
            this.loading.set(false);
          },
          error: (loginErr) => {
            this.loading.set(false);
            // if auto-login fails, redirect to login page
            this.success.set('Account created! Please log in.');
            setTimeout(() => {
              this.goToLogin();
            }, 2000);
          }
        });
      },
      error: (err) => {
        this.loading.set(false);
        let errorMsg = 'Sign up failed';
        
        if (err.error) {
          if (typeof err.error === 'object') {
            errorMsg = err.error.errors 
              ? Object.values(err.error.errors).flat().join(', ')
              : err.error.message || err.error.detail || errorMsg;
          } 
          else if (typeof err.error === 'string') {
            errorMsg = err.error;
          }
        }
        
        this.error.set(errorMsg);
      }
    });
  }
}


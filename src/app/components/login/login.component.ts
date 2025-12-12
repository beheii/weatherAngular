import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private authService = inject(AuthService);
  
  showRegister = output<void>();
  loginData = { email: '', password: '' };
  loading = signal(false);
  error = signal<string | null>(null);

  goToRegister() {
    this.showRegister.emit();
  }

  onLogin() {
    this.loading.set(true);
    this.error.set(null);
    
    this.authService.login(this.loginData).subscribe({
      next: () => {
        this.loading.set(false);
        // Auth state will be updated automatically by AuthService
      },
      error: (err) => {
        this.loading.set(false);
        let errorMsg = 'Login failed';
        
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


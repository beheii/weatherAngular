import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WeatherService } from '../../services/weather.service';
import { WeatherResponse } from '../../models/weather.model';

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './weather.component.html',
  styleUrl: './weather.component.css'
})
export class WeatherComponent {
  private weatherService = inject(WeatherService);
  

  Math = Math;
  
  cityName = signal('');
  weatherData = signal<WeatherResponse | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  searchByCity() {
    if (!this.cityName().trim()) {
      this.error.set('Please enter a city name');
      return;
    }
    
    this.loading.set(true);
    this.error.set(null);
    this.weatherData.set(null);
    
    this.weatherService.getWeatherByCity(this.cityName())
      .subscribe({
        next: (data) => {
          console.log('Weather data received:', data);
          if (typeof data === 'string') {
            try {
              data = JSON.parse(data);
            } catch (e) {
              console.error('Failed to parse JSON string:', e);
              this.error.set('Invalid data format received');
              this.loading.set(false);
              return;
            }
          }
          this.weatherData.set(data as WeatherResponse);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Error fetching weather:', err);
          const errorMessage = err.error?.detail || err.error?.message || err.message || 'Failed to fetch weather data';
          this.error.set(errorMessage);
          this.loading.set(false);
          this.weatherData.set(null);
        }
      });
  }

  getTimeString(timestamp: number, timezoneOffset: number): string {
    const date = new Date((timestamp + timezoneOffset) * 1000);
  
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'UTC'
    });
  }
  
  getDateTimeString(timestamp: number, timezoneOffset: number): string {
    const date = new Date((timestamp + timezoneOffset) * 1000);
  
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'UTC'
    });
  }
  
  getTimezoneString(timezoneOffset: number): string {
    const hours = timezoneOffset / 3600;
    const sign = hours >= 0 ? '+' : '';
    return `UTC${sign}${hours}`;
  }

  getWindDirection(deg: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(deg / 22.5) % 16;
    return directions[index];
  }

  getPressureStatus(pressure: number): string {
    if (pressure < 1000) return 'Low';
    if (pressure > 1020) return 'High';
    return 'Normal';
  }

  getVisibilityStatus(visibility: number): string {
    const km = visibility / 1000;
    if (km >= 10) return 'Excellent';
    if (km >= 5) return 'Good';
    if (km >= 2) return 'Moderate';
    return 'Poor';
  }
}

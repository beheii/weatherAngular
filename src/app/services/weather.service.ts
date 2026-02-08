import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WeatherResponse } from '../models/weather.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getWeatherByCity(city: string): Observable<WeatherResponse> {
    const params = new HttpParams().set('city', city);
    
    return this.http.get<WeatherResponse>(`${this.apiUrl}/weather/city`, {
      withCredentials: true, 
      params,
      responseType: 'json'
    });
  }
}


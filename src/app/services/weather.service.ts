import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WeatherResponse } from '../models/weather.model';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5009/api';

  getWeatherByCity(city: string): Observable<WeatherResponse> {
    const params = new HttpParams().set('city', city);
    
    return this.http.get<WeatherResponse>(`${this.apiUrl}/weather/city`, {
      withCredentials: true, 
      params,
      responseType: 'json'
    });
  }
}


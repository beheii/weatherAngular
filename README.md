# Frontend of weather forecast application

Frontend for a weather application with authentication and subscription billing. Works with the [weatherapp](../weatherapp) backend API.

## Tech Stack

- Angular 21
- Angular SSR 
- RxJS
- Environment-based API configuration

## Prerequisites

- Node.js (LTS)
- npm
- Running [weatherapp](../weatherapp) backend (for full functionality)

## Getting Started

```bash
npm install
npm start
```

The app runs at `http://localhost:4200`. The backend API URL is configured in `environment.apiUrl` (default: `http://localhost:5009/api`).

## Configuration

| Environment | File | apiUrl |
|-------------|------|--------|
| Development | `src/environments/environment.ts` | `http://localhost:5009/api` |
| Production | `src/environments/environment.prod.ts` | Points to deployed API |

Production builds use file replacement to inject the correct environment.

## Features

- Weather search by city (OpenWeatherMap via backend)
- User authentication (login, register, logout)
- Subscription billing (Stripe via backend)
- Admin dashboard (user management)
- User dashboard (subscription status)

## Project Structure

| Folder | Description |
|--------|-------------|
| src/app/components | Login, Register, Weather, Billing, Admin/User dashboards |
| src/app/services | Auth, Billing, Weather, auth interceptor |
| src/app/models | Weather model |
| src/environments | Dev and prod API configuration |


## Deployment

- Deployed to **Azure Static Web Apps** via GitHub Actions on push to `main`


# Frontend of weather forecast application

Frontend for a weather application with authentication and subscription billing. Works with the [weatherapp](https://github.com/beheii/weatherBack) backend API.

## Tech Stack

- Angular 21
- Angular SSR 
- RxJS
- Environment-based API configuration

## Prerequisites

- Node.js (LTS)
- npm
- Running [weatherapp](https://github.com/beheii/weatherBack) backend (for full functionality)

## Getting Started

```bash
npm install
npm start
```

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


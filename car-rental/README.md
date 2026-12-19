# Velora — Car Rental Website

A modern car rental website built with **Next.js 16**, **React 19**, **TypeScript** and **Tailwind CSS 4**.
Customers can browse the fleet, filter cars, open a detailed page for each car, check availability in a rental calendar and book online.

![Home page](docs/home.jpg)

## Features

- **Car catalog** with 18 cars across 5 classes (Economy, Comfort, Business, SUV, Sports)
- **Filters** by brand, class, price range and transmission, plus search and sorting. Filters are kept in the URL, so links like `/cars?class=SUV` can be shared
- **Car cards** with photo, rating, key specs and daily price
- **Car detail pages** with specs, features, rental terms, pricing and similar cars (statically generated for every car)
- **Rental calendar** with booked dates, range selection and protection against overlapping bookings
- **Booking form** with pick-up/return locations and times, extras, form validation and a live price summary (weekly discount, extras, hotel delivery)
- **Booking confirmation** with a reference number; booked dates are stored in the browser and appear as unavailable
- **Responsive design** for mobile, tablet and desktop, with a filter drawer and sticky price bar on mobile
- Custom 404 page, SEO metadata for every page, accessible labels on interactive elements

| Catalog | Car page |
| --- | --- |
| ![Catalog](docs/catalog.jpg) | ![Car page](docs/car-page.jpg) |

| Booking | Mobile |
| --- | --- |
| ![Booking form](docs/booking.jpg) | ![Mobile](docs/mobile.jpg) |

## Tech stack

| Technology | Used for |
| --- | --- |
| Next.js 16 (App Router) | Routing, static generation, image optimisation |
| React 19 | UI components and state |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling and responsive layout |
| Vercel | Hosting |

## Run locally

```bash
cd car-rental
npm install
npm run dev
```

Open http://localhost:3000.

## Project structure

```
src/
  app/              Pages: home, /cars catalog, /cars/[slug] car page, 404
  components/       Header, Footer, CarCard, Catalog, filters, RentalCalendar, Booking, Faq…
  data/cars.ts      Fleet data, classes, locations and extras
  lib/              Date helpers and demo booking storage
```

> This is a demo project for a portfolio. No real bookings or payments are made. Car photos are from [Unsplash](https://unsplash.com).

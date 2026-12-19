# Wayfare — Travel Agency Website

A cinematic travel agency website built with **Next.js 16**, **React 19**, **TypeScript** and **Tailwind CSS 4**.
Visitors switch between destinations in a full-screen slider, open a tour without a page reload, filter the tour catalog and book a trip step by step.

![Home page](docs/home.jpg)

## Features

- **Full-screen destination slider** on the home page with 8 destinations: Italy, Vietnam, Indonesia, Turkey, UAE, Maldives, Thailand and Egypt
- Background photo cross-fades with a slow zoom, and the title, description and price animate in line by line
- Row of destination cards that slide into place after every switch, with arrows, a progress bar and a slide counter
- Autoplay with a timer line, paused on hover or with the pause button
- Keyboard arrows and swipe on touch screens
- Responsive layout for mobile, tablet and desktop, with a full-screen mobile menu
- The current destination stays first in the row, highlighted; clicking it opens the tour
- **Tour pages** with their own URL (`/tours/rome`, `/tours/bali`, ...): the cards fly up into a strip and the tour details rise in underneath, without reloading the page
- Tour details: what is included, departure dates with prices and seats left, photo gallery with a full-screen viewer, hotel and a day-by-day itinerary
- **Tour catalog** (`/tours`) with search, filters by country, holiday type, departure month, duration and price, and sorting. Filters are kept in the URL, so links like `/tours?type=Beach&month=2027-02` can be shared. Mobile filters open in a bottom sheet
- **Booking in steps** (`/tours/rome/book`): the card strip flies off the top of the screen and the background blurs. Dates in a calendar with prices, travelers, departure city, hotel class, room, meal plan and add-ons, contact form with validation, payment option and a confirmation with a booking reference
- Live price summary with every line of the calculation, early booking savings and a price lock timer
- **Tour request form** (`/request`): destinations, month, length, budget, travelers and contact method; opened from the header or prefilled from a tour page
- **Destinations** page with the best season, flight time and weather for every country, and a season filter that highlights where to go right now
- **Hot deals** page with a countdown to the end of the week, the biggest discounts, departures with the last seats and a newsletter form
- **About** and **Contacts** pages: story, numbers, team, reviews, office, contact form and FAQ
- Bookings and requests are saved in the browser (demo, no backend)
- Tour pages are statically generated, with their own title and description for SEO
- Respects the "reduce motion" system setting

| Tour page | Catalog |
| --- | --- |
| ![Tour page](docs/tour.jpg) | ![Catalog](docs/catalog.jpg) |

| Booking | Destinations |
| --- | --- |
| ![Booking](docs/booking.jpg) | ![Destinations](docs/destinations.jpg) |

<p align="center"><img src="docs/mobile.jpg" alt="Mobile home page" width="300"></p>

## Tech stack

| Technology | Used for |
| --- | --- |
| Next.js 16 (App Router) | Routing, shared layouts, static generation, image optimisation |
| React 19 | UI components and state |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling, responsive layout and animations |
| Web Animations API | Card transitions between the slider and the tour pages |
| Vercel | Hosting |

## Run locally

```bash
cd travel-agency
npm install
npm run dev
```

Open http://localhost:3000.

## Project structure

```
src/
  app/
    (explore)/          Home slider, /tours/[slug] tour pages and /tours/[slug]/book, sharing one layout
    tours/              Tour catalog with filters
    destinations/ deals/ about/ contacts/ request/
  components/           Explorer (slider), TourCatalog, BookingWizard, RequestForm, Gallery, Header, Footer…
  data/                 Destinations and tours: prices, departures, hotels, itineraries
  lib/                  Price calculation and demo storage
```

> This is a demo project for a portfolio. No real bookings or payments are made. Prices, contacts and people are examples. Photos are from [Unsplash](https://unsplash.com).

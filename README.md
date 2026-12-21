<div align="center">

# MSATracker

**Your personal tracker for movies, TV series and anime.**
Discover what to watch next, track what you're watching now, and remember everything you've finished.

[**Live App**](https://msatracker.com) - [**Features**](#features) -
[**Tech Stack**](#tech-stack) - [**Getting Started**](#getting-started)

![MSATracker Logo Banner](src/assets/images/LogoBanner.png)

|         Page         |                                                    Desktop                                                    |                                                   Mobile                                                    |
|:--------------------:|:-------------------------------------------------------------------------------------------------------------:|:-----------------------------------------------------------------------------------------------------------:|
|       **Home**       |         ![MSATracker Home Page Desktop Screenshot](public/screenshots/HomePageDesktopScreenshot.png)          |         ![MSATracker Home Page Mobile Screenshot](public/screenshots/HomePageMobileScreenshot.png)          |
|    **Watchlist**     |    ![MSATracker Watchlist Page Desktop Screenshot](public/screenshots/WatchlistPageDesktopScreenshot.png)     |    ![MSATracker Watchlist Page Mobile Screenshot](public/screenshots/WatchlistPageMobileScreenshot.png)     |
| **Episode Tracking** |     ![MSATracker Track Episode Desktop Screenshot](public/screenshots/TrackEpisodeDesktopScreenshot.png)      |     ![MSATracker Track Episode Mobile Screenshot](public/screenshots/TrackEpisodeMobileScreenshot.png)      |
|    **Completed**     |    ![MSATracker Completed Page Desktop Screenshot](public/screenshots/CompletedPageDesktopScreenshot.png)     |    ![MSATracker Completed Page Mobile Screenshot](public/screenshots/CompletedPageMobileScreenshot.png)     |
|  **Media Details**   | ![MSATracker Media Details Page Desktop Screenshot](public/screenshots/MediaDetailsPageDesktopScreenshot.png) | ![MSATracker Media Details Page Mobile Screenshot](public/screenshots/MediaDetailsPageMobileScreenshot.png) |
|     **Profile**      |      ![MSATracker Profile Page Desktop Screenshot](public/screenshots/ProfilePageDesktopScreenshot.png)       |      ![MSATracker Profile Page Mobile Screenshot](public/screenshots/ProfilePageMobileScreenshot.png)       |

</div>

---

## About

msatracker is a personal hobby project built to solve a simple problem: keeping track of the movies, TV series and anime
I want to watch.

What started as a fix for my own watchlist chaos became a chance to explore web development, experiment with modern
technologies and turn an idea into a fully functional application.

## Features

| Feature                         | Description                                        |
|---------------------------------|----------------------------------------------------|
| **Discover Media**              | Search for movies and TV series powered by TMDB.   |
| **Watchlist**                   | Save the movies and series you want to watch.      |
| **Currently Watching**          | Manage everything you're in the middle of.         |
| **Completed**                   | Keep a record of what you've finished.             |
| **Media Details**               | Descriptions, ratings, release dates and more.     |
| **Episode Tracking**            | Keep track of your viewing progress for series.    |
| **Profile and Personalization** | Manage your account and tweak display preferences. |

## Tech Stack

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![React Hook Form](https://img.shields.io/badge/React%20Hook%20Form-%23EC5990.svg?style=for-the-badge&logo=reacthookform&logoColor=white)
![React Query](https://img.shields.io/badge/-React%20Query-FF4154?style=for-the-badge&logo=react%20query&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MUI](https://img.shields.io/badge/Material_UI-007FFF?style=for-the-badge&logo=mui&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TMDB](https://img.shields.io/badge/TMDB-01B4E4?style=for-the-badge&logo=themoviedatabase&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Cloudflare](https://img.shields.io/badge/-Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Upstash](https://img.shields.io/badge/Upstash-black?style=for-the-badge&logo=upstash)
![Cloudflare](https://img.shields.io/badge/Resend-white?style=for-the-badge&logo=resend&logoColor=black)
![Docker](https://img.shields.io/badge/docker-5E6EF6?style=for-the-badge&logo=docker&logoColor=black)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) and npm
- A [Supabase](https://supabase.com/) project
- A [TMDB](https://www.themoviedb.org/) API account and access token

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>

# 2. Move into the project
cd msatracker

# 3. Install dependencies
npm install
```

Create a `.env` file in the project root:

```env
VITE_TMDB_BEARER_TOKEN=your_tmdb_bearer_token
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Start the development server and open the local URL Vite prints:

```bash
npm run dev
```

## Available Scripts

| Command           | Description                           |
|-------------------|---------------------------------------|
| `npm run dev`     | Starts the development server         |
| `npm run build`   | Builds the app for production         |
| `npm run lint`    | Runs the linter                       |
| `npm run preview` | Previews the production build locally |

## API and Attribution

msatracker uses the [TMDB API](https://developer.themoviedb.org/) to retrieve movie and TV series information.
This product uses the TMDB API but is not endorsed or certified by TMDB.

## Disclaimer

msatracker is a media tracking and organization application. It does not host, distribute or stream movies, television
series or anime.

## License and Usage Terms

*Copyright © 2026 MSATracker. All rights reserved.*

This repository is made public for **viewing and reference purposes only**.

- **Allowed:** Viewing and reading the source code.
- **Not allowed:** Copying, modifying, distributing, or using this code (in whole or in part) in personal, academic, or
  commercial projects without explicit written permission.

For licensing inquiries, contact **contact@msatacker.com**.
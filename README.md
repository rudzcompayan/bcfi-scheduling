# BCFI SmartSched

BCFI SmartSched is a web-based scheduling system for Blancia College Foundation Inc. (BCFI). It helps administrators and registrars manage courses, rooms, and lesson schedules, while faculty and department heads can review assigned teaching loads and schedules.

The application is built with Laravel, Inertia.js, React, and Tailwind CSS.

## Overview

BCFI SmartSched provides a single system for:

- Managing faculty lesson schedules on a weekly calendar
- Preventing scheduling conflicts for faculty and rooms
- Managing rooms and room capacities
- Managing courses and assigning them to faculty
- Allowing users to book and cancel lesson seats when permitted
- Viewing upcoming lessons, bookings, and resource totals from a dashboard

## Users

| Users           | Responsibilities                       |
| :-------------- | :------------------------------------- |
| Administrator   | Manages the entire system.             |
| Registrar       | Monitors and validates schedules.      |
| Faculty         | Views assigned teaching schedules.     |
| Department Head | Reviews faculty loading and schedules. |

## Main Features

### Scheduling

- Weekly calendar view (`/schedule`)
- Create, edit, view, and delete lessons (Administrator, Registrar)
- Filter schedule by faculty and room
- Conflict detection for:
    - Faculty double-booking
    - Room double-booking
    - Lesson capacity exceeding room capacity
    - Minimum lesson duration (15 minutes)

### Booking

- Users can book seats in scheduled lessons
- Booking checks prevent:
    - Booking a full lesson
    - Booking a cancelled lesson
    - Booking a lesson that already started
    - Booking overlapping lessons
    - Faculty booking their own lesson
- Users can cancel their own bookings
- Administrators/Registrars can cancel bookings; assigned faculty can also cancel bookings for their lesson

### Course & Room Management

- Course management (Administrator, Registrar)
- Room management (Administrator, Registrar)
- Active/inactive room and course support
- Room capacity used for lesson validation

### Dashboard

- Upcoming lessons summary
- Active courses count
- Available rooms count
- My bookings count

## Tech Stack

- **Backend:** Laravel 13, PHP 8.5+
- **Frontend:** Inertia.js v3, React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Auth:** Laravel Fortify
- **Routing (frontend):** Laravel Wayfinder
- **Database:** MySQL (default in `.env.example`) or SQLite
- **Testing:** Pest, PHPUnit, Laravel test tools
- **Static analysis/formatting:** PHPStan (Larastan), Laravel Pint

## Project Structure (Key Areas)

```text
app/
  Actions/                # Scheduling/booking business logic
  Http/Controllers/       # Dashboard, lessons, bookings, courses, rooms
  Http/Requests/          # Validation/form requests
  Models/                 # User, Room, Course, Lesson, Booking
  Policies/               # Role/permission rules

resources/js/
  pages/                  # Inertia pages (dashboard, schedule, bookings, etc.)
  components/             # Shared UI/components
  routes/                 # Generated Wayfinder route helpers

routes/
  web.php                 # Main web routes
  schedule.php            # Scheduling/booking/course/room routes

database/
  migrations/             # Database schema
  seeders/                # Demo data
```

## Prerequisites

Make sure you have these installed:

- PHP 8.4+ (PHP 8.5 recommended for this project setup)
- Composer
- Node.js + npm
- MySQL (or MariaDB) if using MySQL
- A local web server setup (Laravel Herd, XAMPP, or `php artisan serve`)

> Note: If your terminal uses an older PHP version (e.g. XAMPP PHP 8.0), point to a compatible PHP 8.4+ binary before running Artisan/Composer commands.

## Setup Instructions

### 1. Clone / open the project

```bash
cd /path/to/bcfi-scheduling
```

### 2. Install PHP dependencies

```bash
composer install
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Create the environment file

```bash
cp .env.example .env
php artisan key:generate
```

### 5. Configure the database

This project is configured for MySQL in `.env.example`.

#### Option A: MySQL (recommended)

Update `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bcfi_scheduling
DB_USERNAME=root
DB_PASSWORD=
```

Create the database (example using MySQL CLI):

```bash
mysql -u root -h 127.0.0.1 -P 3306 -e "CREATE DATABASE IF NOT EXISTS bcfi_scheduling CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

#### Option B: SQLite

Update `.env`:

```env
DB_CONNECTION=sqlite
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=laravel
# DB_USERNAME=root
# DB_PASSWORD=
```

Create the SQLite file if needed:

```bash
touch database/database.sqlite
```

### 6. Run migrations and seed demo data

```bash
php artisan migrate --fresh --seed
```

This creates the tables and loads sample users, rooms, courses, lessons, and bookings.

### 7. Build frontend assets

For a production build:

```bash
npm run build
```

For development with hot reload:

```bash
npm run dev
```

Or run the full Laravel dev stack (server, queue, logs, Vite):

```bash
composer run dev
```

### 8. Open the application

- App URL: `http://localhost:8000`
- Login page: `http://localhost:8000/login`

## Demo Accounts

All seeded demo accounts use the password:

```text
password
```

| Role            | Name          | Email                   |
| --------------- | ------------- | ----------------------- |
| Administrator   | Alex Morgan   | `admin@example.com`     |
| Registrar       | Jamie Santos  | `registrar@example.com` |
| Department Head | Pat Cruz      | `head@example.com`      |
| Faculty         | Dana Reynolds | `faculty1@example.com`  |
| Faculty         | Jordan Lee    | `faculty2@example.com`  |

## Main URLs

| Page                       | URL                 |
| -------------------------- | ------------------- |
| Homepage                   | `/`                 |
| Login                      | `/login`            |
| Register                   | `/register`         |
| Dashboard                  | `/dashboard`        |
| Schedule (weekly calendar) | `/schedule`         |
| Create lesson              | `/schedule/create`  |
| My Bookings                | `/bookings`         |
| Courses                    | `/courses`          |
| Rooms                      | `/rooms`            |
| Profile settings           | `/settings/profile` |

## Development Commands

```bash
# Start full dev environment (server, queue, logs, Vite)
composer run dev

# Run tests (includes Pint check and PHPStan)
composer run test

# Run only PHP tests
php artisan test --compact

# Format PHP code
vendor/bin/pint --format agent

# Frontend checks
npm run check
npm run types:check

# Build frontend
npm run build
```

## TablePlus / Database Connection

### MySQL

Use these values (based on `.env`):

- Host: `127.0.0.1`
- Port: `3306`
- User: `root`
- Password: _(blank by default in local XAMPP setup)_
- Database: `bcfi_scheduling`

### SQLite

Connect using the database file:

```text
database/database.sqlite
```

## Troubleshooting

- **`Vite manifest not found` / assets not loading**
    - Run `npm run build` or start Vite with `npm run dev`.

- **PHP version mismatch in terminal**
    - Use a PHP 8.4+ binary (this project was set up with PHP 8.5 via Herd Lite).

- **MySQL connection refused**
    - Make sure MySQL is running and your `.env` credentials match your local MySQL setup.

- **Changes not visible in browser**
    - Hard refresh (`Cmd+Shift+R`).
    - If using built assets, run `npm run build` again.

## License

This project is for internal/school use unless otherwise specified.

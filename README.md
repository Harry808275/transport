# School Transport Management System

A comprehensive school transport management system with real-time GPS tracking, alerts, and multi-user portals.

## 🚀 Features

### Admin Portal
- Bus, Driver, Route, and Student Management
- Real-time Live Tracking with Map Integration
- Safety Alerts (Speed, Route Deviation, SOS)
- Trip Management and Analytics
- Test Tracking Tools

### Driver Portal
- Professional Dashboard with Shadcn UI
- Start/End Trip Management
- Real-time Location Sharing
- SOS Emergency Button
- Route Navigation

### Parent Portal
- Live Bus Tracking with ETA
- Real-time Notifications
- Attendance History
- Route Overview
- Driver Contact Information
- Bus Arrival Alerts (5 minutes proximity)

## 🛠️ Tech Stack

### Backend
- **Laravel 11** - PHP Framework
- **Laravel Sanctum** - API Authentication
- **Laravel Echo / Pusher** - Real-time Broadcasting
- **MySQL** - Database

### Frontend
- **Next.js 16** - React Framework
- **TypeScript** - Type Safety
- **Shadcn UI** - Component Library
- **Tailwind CSS** - Styling
- **Zustand** - State Management
- **Axios** - HTTP Client
- **Leaflet / Mapbox** - Map Integration

## 📋 Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8.0+
- Pusher/Soketi for real-time features

## 🔧 Installation

### Backend Setup

```bash
cd transport/backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve --host=0.0.0.0 --port=8000
```

### Frontend Setup

```bash
cd transport/frontend
npm install
# Create .env.local with:
# NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
# NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
# NEXT_PUBLIC_PUSHER_HOST=127.0.0.1
# NEXT_PUBLIC_PUSHER_PORT=6001
npm run dev
```

### Real-time Setup (Soketi)

```bash
npm install -g @soketi/soketi
soketi start
```

## 🔐 Default Credentials

### Admin
- Email: `admin@transport.test`
- Password: Check your database seeders

### Driver
- Phone: Check your database
- Password: Check your database

### Parent
- Email: Check your database
- Password: Check your database

## 📁 Project Structure

```
transport/
├── backend/          # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/API/
│   │   ├── Events/
│   │   └── Models/
│   ├── routes/
│   └── database/
├── frontend/         # Next.js Application
│   ├── app/
│   │   ├── admin/    # Admin Portal
│   │   ├── driver/   # Driver Portal
│   │   └── parent/   # Parent Portal
│   └── components/
└── instruction       # Project Requirements
```

## 🗺️ Features Overview

### Real-time Tracking
- GPS location updates every 2-5 seconds
- Live map visualization
- Route deviation detection
- Speed monitoring

### Safety Alerts
- Over-speed alerts (>80 km/h)
- Route deviation alerts
- SOS emergency alerts
- Real-time notification system

### Multi-Portal System
- **Admin**: Full system management
- **Driver**: Trip management and navigation
- **Parent**: Child tracking and notifications

## 📝 API Endpoints

### Authentication
- `POST /api/admin/login`
- `POST /api/parent/login`
- `POST /api/driver/login`

### Admin
- `GET /api/admin/buses/live`
- `GET /api/admin/alerts`
- `POST /api/admin/alerts/{alert}/resolve`

### Parent
- `GET /api/parent/dashboard`
- `GET /api/parent/live-tracking`
- `GET /api/parent/notifications`
- `GET /api/parent/attendance`

### Driver
- `POST /api/driver/start-trip`
- `POST /api/driver/update-location`
- `POST /api/driver/end-trip`
- `POST /api/driver/sos`

## 🚦 Getting Started

1. Clone the repository
2. Set up backend (Laravel)
3. Set up frontend (Next.js)
4. Configure environment variables
5. Run migrations
6. Start servers

## 📄 License

This project is for educational purposes.

## 👥 Contributors

- Your Name/Team

## 📞 Support

For issues and questions, please open an issue on GitHub.


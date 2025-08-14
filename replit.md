# Overview

This is a study buddy application that gamifies studying through social features, timers, and leaderboards. The app allows users to track study sessions with different timer types (stopwatch, countdown, Pomodoro), add photo proof of their sessions, and compete with friends on weekly leaderboards. Users can send friend requests, view each other's study streaks, and participate in challenges to maintain engagement.

# User Preferences

Preferred communication style: Simple, everyday language.
Navigation preference: After ending a study session, show session-end page for logging, then redirect to Study tab with reset timers (not Leaderboard).

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript, using Vite for build tooling
- **Routing**: Wouter for client-side routing with mobile-first navigation
- **State Management**: TanStack Query for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Mobile Design**: Responsive design optimized for mobile devices with bottom navigation

## Backend Architecture
- **Runtime**: Node.js with Express server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured error handling and request logging
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **File Uploads**: Integration with Google Cloud Storage for photo proof uploads

## Database Design
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema**: 
  - Users table with levels, streaks, and total study time
  - Study sessions with timer types, subjects, and photo proof
  - Friendships with status tracking (pending/accepted/declined)
  - Weekly leaderboards for competitive features
- **Migrations**: Database migrations managed through Drizzle Kit

## Authentication & Authorization
- **Current State**: Demo mode with hardcoded "current_user"
- **Object Access Control**: Framework for file access permissions using custom metadata on Google Cloud Storage
- **Future-Ready**: Structured for easy integration of proper authentication system

## Timer System
- **Timer Types**: Three distinct modes - stopwatch (open-ended), countdown (set duration), and Pomodoro (25min work + 5min break cycles)
- **Real-time Updates**: Client-side timer calculations with server synchronization
- **Session Management**: Active session tracking with completion handling

## External Dependencies

- **Google Cloud Storage**: File storage for study session photo proofs using service account authentication via Replit sidecar
- **Neon Database**: PostgreSQL database hosting (configured but not actively used with in-memory storage)
- **Uppy**: File upload library with dashboard interface for photo uploads
- **Radix UI**: Comprehensive component library for accessible UI elements
- **TanStack Query**: Data fetching and caching for API requests
- **Wouter**: Lightweight routing library for single-page application navigation
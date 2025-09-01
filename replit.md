# Gallery Exhibit System

## Overview

A full-stack web application for managing museum galleries and exhibitions. This exhibit system provides a comprehensive solution for museum staff to manage museums, exhibits, items with VR integration, announcements, and events. The application features a React frontend with modern UI components and an Express.js backend with PostgreSQL database integration using Drizzle ORM.

The system supports role-based access control with public viewing capabilities and administrative functions for museum staff. Key features include museum location mapping, exhibit management with item cataloging, VR content integration, announcement publishing with image support, and event scheduling.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

### System Name Update (September 1, 2025)
- Changed system name from "Gallery System" to "Gallery Exhibit" throughout the application
- Updated main navbar, admin navigation, and documentation references

### Admin Navigation Enhancement (September 1, 2025) 
- Enhanced admin dashboard navigation with proper AdminNav component integration
- Added navigation bar to all admin pages (dashboard, museums, exhibits, categories, announcements)
- Fixed TypeScript typing issues in admin pages for proper data handling

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and data fetching
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom theme configuration and CSS variables
- **Animations**: Framer Motion for smooth animations and transitions
- **Forms**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **File Upload**: Multer for handling image uploads with local storage
- **Development**: Hot reload with Vite integration for seamless development experience

### Database Schema Design
The system uses a relational database structure with the following core entities:
- **Users**: Role-based system (admin, staff, researcher, visitor) with JWT authentication
- **Museums**: Geographic location data (latitude/longitude) for mapping functionality
- **Exhibits**: Categorized collections linked to museums
- **Items**: Individual artifacts with VR link support and multiple image associations
- **Announcements**: Content management with image gallery support
- **Schedules**: Event calendar system with location and time management

### Authentication & Authorization
- **JWT Tokens**: 7-day expiration with secure secret key management
- **Role-based Access**: Hierarchical permissions (admin > staff > researcher > visitor)
- **Route Protection**: Middleware-based authentication for admin/staff endpoints
- **Password Security**: Bcrypt hashing with salt rounds for secure storage

### File Management System
- **Upload Strategy**: Local file storage with configurable upload directory
- **Image Processing**: Multiple image support per item/announcement with featured image designation
- **File Validation**: MIME type checking and size limits (10MB maximum)
- **URL Generation**: Automatic URL generation for uploaded assets

## External Dependencies

### Database Infrastructure
- **PostgreSQL**: Primary database with Neon serverless integration for scalable cloud deployment
- **Drizzle ORM**: Type-safe database operations with automatic migration support
- **Connection Pooling**: Neon serverless pool for efficient database connections

### UI Component Libraries
- **Radix UI**: Accessible component primitives for complex UI interactions
- **Lucide React**: Consistent icon library for user interface elements
- **Framer Motion**: Advanced animation library for smooth user interactions

### Development Tools
- **TypeScript**: Full type safety across frontend and backend
- **Vite**: Fast development server with hot module replacement
- **ESBuild**: Production bundling for optimized builds
- **Drizzle Kit**: Database schema management and migration tools

### Authentication Services
- **JWT (jsonwebtoken)**: Token-based authentication system
- **bcrypt**: Secure password hashing and verification

### Image & File Handling
- **Multer**: Express middleware for handling multipart/form-data uploads
- **Local File System**: Direct file storage for uploaded images and assets

### Replit Integration
- **Cartographer**: Development-time code mapping and debugging
- **Runtime Error Modal**: Enhanced error display for development workflow
# SREC SMARTQ PRINT HUB

## Overview

SREC SMARTQ PRINT HUB is a comprehensive campus printing management system designed for Sri Eshwar College of Engineering (SREC). The application provides role-based access control for students, faculty, library operators, and food court operators, enabling secure document printing with integrated payment processing through UPI. The system features real-time order tracking, queue management, and specialized tools like confidential printing for faculty and wallet management for users.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **Styling**: TailwindCSS with Poppins font family and custom color scheme (white, light green, blue)
- **UI Components**: Radix UI primitives with shadcn/ui for consistent design system
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Authentication**: Context-based auth provider with role-based route protection

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Authentication**: Passport.js with local strategy and session-based auth
- **Session Management**: Express sessions with PostgreSQL store (connect-pg-simple)
- **File Upload**: Multer middleware for handling document uploads with file type validation
- **Security**: Scrypt-based password hashing with salt for secure authentication

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless for cloud hosting
- **ORM**: Drizzle ORM with schema-first design approach
- **Schema Design**: 
  - Users table with role-based access (student, faculty, library_operator, foodcourt_operator)
  - Orders table with print options, status tracking, and confidential flags
  - Payments table for transaction management
  - Rates table for location-specific pricing
- **File Storage**: Local filesystem storage for uploaded documents

### Authentication and Authorization
- **Multi-role System**: Four distinct user roles with specific dashboard access
- **Session Security**: Secure session management with PostgreSQL persistence
- **Protected Routes**: Component-level route protection based on user roles
- **Password Security**: Cryptographically secure password hashing using Node.js crypto module

### Business Logic Components
- **Print Management**: Comprehensive print options including orientation, color, binding, paper size
- **Pricing Engine**: Dynamic pricing calculation based on location-specific rates
- **Order Workflow**: Status progression from pending → in_progress → completed
- **Queue Management**: Location-based order queues for operators
- **Wallet System**: Prepaid wallet functionality with recharge capabilities

## External Dependencies

### Payment Integration
- **Razorpay**: UPI payment gateway for processing wallet recharges and direct payments
- **Payment Flow**: UPI intent integration (GPay, PhonePe, Paytm) with auto-calculated amounts

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with WebSocket support
- **Connection Pooling**: Neon's connection pooling for efficient database access

### Development and Build Tools
- **Vite**: Modern build tool with HMR for development
- **ESBuild**: Fast bundling for production builds
- **TypeScript**: Type checking and compilation

### UI and Styling Libraries
- **Radix UI**: Unstyled, accessible UI primitives for components
- **TailwindCSS**: Utility-first CSS framework with custom design tokens
- **Lucide Icons**: Modern icon library for consistent iconography
- **Google Fonts**: Poppins font family integration

### File Processing
- **Multer**: File upload middleware with size and type restrictions
- **File Validation**: Support for PDF, DOC, DOCX, JPG, JPEG, PNG formats

### Development Environment
- **Replit Integration**: Specialized plugins for Replit development environment
- **PostCSS**: CSS processing with Autoprefixer
- **ESLint/Prettier**: Code quality and formatting tools
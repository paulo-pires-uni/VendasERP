# Overview

This project is a comprehensive e-commerce ERP system with a public storefront and administrative backoffice. The system is designed for sales management, including customer management, inventory control, order processing, and delivery route optimization. It features a React-based frontend with a Node.js/Express backend, utilizing PostgreSQL with Drizzle ORM for data persistence and is designed to integrate with WhatsApp for automated customer communication.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Current Status (11 Jan 2025)
- Sistema ERP completamente funcional com interface pública e administrativa
- Storage híbrido: tenta conectar com Supabase automaticamente, volta para memória se falhar
- Problema atual: Conectividade com Supabase (hostname não resolve no DNS)
- Solução temporária: Sistema funciona perfeitamente com armazenamento em memória
- Próximos passos: Verificar URL do Supabase ou recriar projeto

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod for validation

The frontend is structured with two main sections:
- **Public Store**: Customer-facing product catalog with shopping cart functionality
- **Admin Dashboard**: Comprehensive management interface for orders, products, customers, and delivery routes

## Backend Architecture
- **Framework**: Node.js with Express server
- **Language**: TypeScript with ESM modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Storage Strategy**: Modular storage interface allowing for multiple implementations (currently includes in-memory storage for development)
- **API Design**: RESTful API endpoints with proper error handling and logging middleware

## Database Schema Design
The system uses four main entities:
- **Clientes (Customers)**: Customer information with geolocation data (hash, latitude, longitude)
- **Produtos (Products)**: Product catalog with inventory tracking and active/inactive status
- **Pedidos (Orders)**: Order management with JSON-based item storage and status tracking
- **Rotas (Routes)**: Delivery route optimization data with cost and time estimates

## Development Architecture
- **Build System**: Vite for frontend bundling and esbuild for backend compilation
- **Development Environment**: Integrated development server with hot reloading
- **Code Organization**: Shared schema definitions between frontend and backend using a monorepo structure
- **Type Safety**: Full TypeScript coverage with strict configuration

## Session and State Management
- **Client State**: React Query handles all server state with optimistic updates
- **Cart Management**: Local state management for shopping cart functionality
- **Form State**: React Hook Form with Zod validation for all user inputs

# External Dependencies

## Database and ORM
- **PostgreSQL**: Primary database using Neon Database (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe database operations with automatic migration support
- **Drizzle Kit**: Database schema management and migration tools

## UI and Styling
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind

## Maps and Geolocation
- **Google Maps API**: Planned integration for address validation, geocoding, and route calculation
- **Location Data**: Support for storing location hashes, latitude, and longitude for delivery optimization

## Communication Integration
- **WhatsApp Integration**: Planned integration with either n8n workflow automation or Evolution API for automated customer communication
- **Message Automation**: Order confirmations, status updates, and delivery notifications

## Development Tools
- **Vite**: Frontend build tool with hot module replacement
- **esbuild**: Fast JavaScript bundler for backend compilation
- **TypeScript**: Type safety across the entire application
- **ESLint/Prettier**: Code formatting and linting (configuration present)

## Form and Validation
- **React Hook Form**: Performant form handling with minimal re-renders
- **Zod**: Schema validation for forms and API endpoints
- **Hookform Resolvers**: Integration between React Hook Form and Zod

## Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **class-variance-authority**: Type-safe variant creation for components
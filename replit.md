# EKSU Campus Marketplace

## Overview

The EKSU Campus Marketplace is a secure and efficient platform for Ekiti State University (EKSU) students to buy and sell items, aiming to be the leading campus marketplace. It fosters a safe trading environment and generates revenue through featured listings, transaction fees, and premium subscriptions. Key capabilities include real-time communication, a robust trust system, role-based access, advanced safety features, and a variety of social and utility features. The platform is designed as a comprehensive campus hub for commerce, social interaction, and essential services.

## User Preferences

I prefer detailed explanations.
I want iterative development.
Ask before making major changes.
Do not make changes to the folder `Z`.
Do not make changes to the file `Y`.

## System Architecture

The marketplace employs a modern full-stack architecture focused on performance, security, and user experience, built with React, TypeScript, and Express.js.

**UI/UX Decisions:**
- **Design System:** Shadcn UI + Tailwind CSS for a responsive, mobile-first design with full dark mode support.
- **Real-Time Features:** WhatsApp-inspired chat UI, real-time status updates, and a social feed ("The Plug") with X/Twitter-style interaction.
- **Safety Features:** Safety Shield Modal, enhanced seller cards with trust scores, and an auto-follow system for new users.
- **Navigation:** Enhanced bottom navigation and header with dedicated links and unread badges.
- **Interaction:** Haptic feedback, pull-to-refresh, and back-to-top functionality.
- **Theming:** Support for 8 distinct themes with full CSS variable integration.

**Technical Implementations:**
- **Frontend:** React + TypeScript, Wouter for routing, TanStack Query for data fetching, WebSockets for real-time communication, optimized with lazy loading and skeleton loaders.
- **Backend:** Express.js, PostgreSQL with Drizzle ORM, Passport.js for authentication, and a WebSocket server.
- **Authentication:** Email/password, role-based access control (buyer/seller/admin/support), session management, and email verification with code/token options.
- **Products:** Multi-image uploads, advanced search/filter, seller dashboards, and admin moderation.
- **Chat:** WebSocket-based messaging with rich features like image sharing, voice input, message deletion, copy, pin, and archive.
- **User Management:** Editable profiles, verification badges, trust scores, sales history, reporting, and a virtual wallet with escrow.
- **Admin Panel:** Comprehensive moderation, analytics, revenue tracking, and support ticket management.
- **AI Chatbot:** Groq-powered with payment scam detection, safety warnings, quick help, Nigerian language support, and smart handoff to human support.
- **Payment System:** Squad/Habari integration for Card, Bank Transfer, USSD with instant settlements, fee calculation, and bank verification.
- **Order Management:** 11 delivery statuses with audit trails, role-based permissions, and escrow.
- **Security:** Role-based access control, user verification, reporting, and HTTPS.
- **Location Services:** Geolocation for campus detection and location-aware feeds.
- **KYC Verification:** Multi-step wizard with ID and liveness detection.
- **VTU Platform:** Comprehensive VTU service with data bundles, airtime, cable TV, electricity, exam pins, a 3-tier reseller system, scheduled purchases, bulk purchases, gift data, transaction export, rewards/cashback points, and beneficiary management. Resellers also get API access via a terminal interface for credential generation.
- **PWA Support:** Service worker for offline caching and install prompt.
- **Support Ticket System:** Threaded conversations with status tracking.
- **Social Features:** "The Plug" feed for posts (X-style), confessions page with voting, and a "Secret Messages Hub" for anonymous communication.
- **Educational Resources:** Study Materials feature for buying/selling academic resources.
- **Hostel & Roommate Finder:** Listings with filters, amenities, agent contact, and distance from campus.
- **Game Library:** Integration of 15+ multiplayer betting games (Ludo, Whot, Chess, Aviator, etc.) with wallet integration and real-time WebSocket support, using a token-based system for regulatory compliance.
- **Novel Library:** "My Novels" feature for authors to manage their stories with full CRUD operations, genre selection, and status filtering.
- **Token Gift Economy:** Comprehensive virtual gift system with 200+ gifts across 17 categories (appreciation, love, celebration, nature, food, motivation, luxury, gaming, music, spiritual, Nigerian culture, academic, animals, weather, space, emotions, ultimate). Features include:
  - 4 gift tiers (small, medium, large, ultimate) with tier-based animations
  - 70/30 revenue split (creator/platform) with mystery bonus system (10-30% extra)
  - GiftButton component integrated into profiles, posts, novels, and chat
  - Real-time WebSocket notifications when gifts are received
  - Creator earnings display on profiles showing total tokens received
- **Admin Promotions System:** Dashboard for promoting content across 6 types (product, novel, entertainment, hostel, study_material, post) with 4 promotion types (featured, spotlight, banner, boosted).
- **Share to Feed:** ShareToFeedButton component enabling users to share products, novels, and hostels to the social feed with custom messages.

**System Design Choices:**
- **Database Schema:** Structured for Users, Products, Categories, Messages, Reviews, Watchlist, Reports, Support Tickets, KYC, Sponsored Ads, Games, Study Materials, Hostels, and Novel Library.
- **File Structure:** `client/` for frontend, `server/` for backend, `shared/` for common utilities.
- **API Endpoints:** Organized by functionality.

## External Dependencies

- **PostgreSQL:** Primary database.
- **Groq API:** For AI Chatbot (`llama-3.3-70b-versatile`).
- **Squad/Habari API:** Payment gateway for Card, Bank Transfer, USSD transactions.
- **Passport.js:** Authentication middleware.
- **Drizzle ORM:** Database interaction layer.
- **Socket.io-like WebSocket:** Real-time communication.
- **Multer:** For handling multi-part form data, primarily image uploads.
- **Inlomax API:** For Virtual Top-Up (VTU) data, airtime, cable TV, electricity bills, and exam pins sales.
- **Resend Email API:** Primary email service.
- **Render:** Recommended deployment platform.
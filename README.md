# Nabori

Nabori is a location-based services marketplace that connects people who need everyday services with skilled, independent professionals who can provide them. Customers can discover professionals by service and location, review their experience and reputation, request work, and pay through a coordinated payment process. Workers can showcase their skills, choose the services they offer, manage requests, complete jobs, and build a trusted professional reputation.

The platform is designed around three account roles: **Customer**, **Worker**, and **Admin**. Its marketplace model combines service discovery, professional profiles, booking management, customer and worker reviews, notifications, and payment-status coordination in one platform.

## The marketplace

### For customers

Customers can:

- Explore the platform's service categories and find professionals offering each service.
- Discover available workers around a chosen location using geographic search.
- Compare worker profiles, services, experience, portfolios, availability, ratings, and written reviews.
- Create service requests with job descriptions, schedules, and service locations.
- Track a booking as it moves through the service lifecycle.
- Confirm when a worker has completed a job or raise a dispute when something goes wrong.
- Review workers after a completed service.
- Maintain a customer profile and receive reviews from workers where supported by the booking workflow.
- Save bank account details for supported payout or refund workflows.

### For workers

Workers can:

- Register as a worker and build a professional profile.
- Select the services they are qualified to provide.
- Add a professional introduction, experience, portfolio images, service area, and pricing information.
- Submit their profile for administrative review and approval.
- Set their availability and discover relevant service opportunities around their location.
- Receive and manage customer booking requests.
- Update the progress of accepted jobs and mark work as completed.
- Receive customer ratings and written reviews after completed bookings.
- Review customers and build a two-sided reputation on the platform.
- Add bank account information for supported payouts.

### For administrators

Administrators oversee marketplace quality and platform operations. Administrative capabilities include:

- Reviewing and approving worker profiles.
- Managing user accounts and account status.
- Managing service categories and the service directory.
- Monitoring bookings and service activity.
- Reviewing disputes and recording administrative resolutions.
- Viewing marketplace overview information and operational activity.

Administrator access is restricted; public registration is intended for customers and workers only.

## How the service journey works

1. A customer chooses a service and discovers available professionals who provide it.
2. The customer reviews worker profiles and submits a booking request with the job details, location, and preferred schedule.
3. A worker reviews the request and accepts or declines it.
4. Once accepted, the booking progresses as the worker performs the agreed service.
5. The worker marks the job as completed.
6. The customer confirms completion or raises a dispute.
7. The payment workflow progresses according to the booking outcome and configured payment-provider rules.
8. The customer and worker can leave reviews, helping future users make informed decisions.

The booking lifecycle and payment lifecycle are tracked separately so that service progress does not incorrectly imply that a payment has been settled or released.

## Trust, identity, and reputation

Nabori is designed to make marketplace interactions more accountable through:

- Email verification and one-time passwords for supported authentication flows.
- Google sign-in for supported web and mobile clients.
- Access-token and refresh-token authentication.
- Worker profile review and approval before approved workers are presented as verified marketplace professionals.
- Booking-linked reviews to associate feedback with actual platform transactions.
- Ratings and written feedback for both sides of the marketplace.
- Booking dispute states and administrative review.
- Notifications and real-time events for relevant account and booking activity.
- Audit-oriented records for important administrative actions.

Ratings and profile information should be interpreted in context. A rating is feedback from platform users, not a guarantee of future service quality.

## Payments and service protection

The platform includes a payment workflow designed to coordinate customer payment with service completion and confirmation. Payment records track provider references, amounts, currency, verification, release-pending, refund, and other payment states. The design supports integration with Paystack and a future approved marketplace settlement or payout arrangement.

**Payment and escrow distinction:** A payment marked as successful by a payment provider does not automatically mean that funds are held in a legally regulated escrow account. Before enabling live delayed settlements or worker payouts, the operator must have an approved provider arrangement and the required legal and compliance approvals for marketplace collections, split settlement or delayed settlement, refunds, and disputes. The current release-pending state is an integration point; it must be connected to an approved settlement workflow before live worker payouts are enabled. The application must not be marketed as providing regulated escrow unless that arrangement is in place.

Bank account details are stored for supported payout workflows. Account ownership and bank-detail verification must be completed through an appropriate provider before funds are transferred.

## Location-based discovery

Location is central to the marketplace experience. Customers can find professionals who serve a selected area, while workers can discover opportunities within their configured service radius. The backend uses latitude and longitude with geographic distance parameters to support nearby discovery. Users should provide accurate location information and grant location permission only when they choose to use location-based features.

## Technology

The backend is built with:

- Node.js and Express for the application server.
- TypeScript for typed application code.
- MongoDB for persistent marketplace data.
- Prisma ORM for data modeling and database access.
- Socket.IO for real-time communication.
- Google OAuth for supported social authentication.
- OTP-based verification and password recovery flows.
- Paystack integration for payment initialization and verification.
- Zod-based request validation and centralized error handling.
- Cryptographic password, OTP, and token utilities.

The codebase is organized by business domain, with separate modules for authentication, users, workers, services, bookings, payments, reviews, notifications, administration, and OAuth. Shared infrastructure is grouped into configuration, core utilities, middleware, database access, and common types.

## Running the project locally

### Requirements

- Node.js 20 or later.
- A MongoDB database compatible with Prisma's MongoDB connector.
- Google OAuth credentials for Google sign-in.
- Email delivery credentials for verification and password recovery messages.
- Paystack credentials when testing payment-provider flows.

### Setup

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

Configure the environment variables in `.env` before starting the application. Keep secrets out of source control. Use test credentials and provider test mode during development.

## Product principles

Nabori is built around five principles:

1. **Discoverability:** customers should be able to find relevant professionals without searching blindly.
2. **Professional identity:** workers should have a profile that communicates their skills, experience, service coverage, and work history.
3. **Mutual accountability:** customers and workers should both be able to build reputation through booking-linked feedback.
4. **Transparent service progress:** booking and payment states should clearly communicate what has happened and what still requires action.
5. **Trustworthy operations:** worker approval, dispute handling, secure authentication, and controlled administrative access should support a safer marketplace.

Nabori aims to make finding reliable help and building a sustainable service business simpler, more transparent, and more accessible.
# Nabori

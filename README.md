# Mr. X Steroid - Application Documentation

## Table of Contents
1. [Overview](#overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Installation](#installation)
5. [Configuration](#configuration)
6. [Security Features](#security-features)
7. [API Endpoints](#api-endpoints)
8. [Environment Variables](#environment-variables)
9. [Troubleshooting](#troubleshooting)
10. [Contributing](#contributing)
11. [License](#license)

## Overview

Mr. X Steroid is an enterprise-grade fitness and wellness application that provides users with tools for calculating macros, body fat percentage, genetic potential, and other health metrics. The application integrates with Supabase for authentication and database management, and SpaceRemit for payment processing.

## Features

- **Macro Calculator**: Calculate daily nutritional requirements based on body metrics and goals
- **Body Fat Calculator**: Estimate body fat percentage using scientifically validated formulas
- **Genetic Potential Calculator**: Estimate natural muscular potential based on skeletal measurements
- **Half-Life Visualizer**: Visual representation of steroid half-lives and optimal dosing schedules
- **Injection Map**: Interactive map for proper injection sites and techniques
- **Cycle Calendar Exporter**: Export steroid cycle schedules to calendar applications
- **Smart Lab Reference**: Comprehensive reference for interpreting lab results
- **Steroid Readiness Quiz**: Assessment to determine readiness for steroid use
- **AI-Powered Assistance**: Integration with Gemini and OpenAI for personalized recommendations
- **Multi-Language Support**: Full Arabic and English localization
- **Responsive Design**: Mobile-first responsive interface
- **Secure Authentication**: Supabase-based authentication with role management
- **Payment Integration**: Secure payment processing via SpaceRemit

## Technology Stack

### Frontend
- **Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS with custom themes
- **UI Components**: Radix UI primitives with custom styling
- **Animations**: Framer Motion
- **Forms**: React Hook Form with Zod validation
- **State Management**: React Context API
- **Routing**: React Router DOM

### Backend & Services
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime
- **Payment Gateway**: SpaceRemit
- **AI Integration**: Google Gemini, OpenAI
- **Hosting**: Vercel

### Development Tools
- **Build Tool**: Vite
- **Testing**: Vitest, React Testing Library
- **Linting**: ESLint with TypeScript
- **Formatting**: Prettier
- **Type Checking**: TypeScript

## Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn package manager

### Steps
1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/mrxsteroid.git
   cd mrxsteroid
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your Supabase and SpaceRemit credentials

5. Start the development server:
   ```bash
   npm run dev
   ```

## Configuration

### Environment Variables

The application requires the following environment variables:

#### Supabase Configuration
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

#### SpaceRemit Configuration
- `VITE_SPACEREMIT_PUBLIC_KEY`: SpaceRemit public key (for client-side)
- `VITE_SPACEREMIT_CALLBACK_URL`: Payment callback URL
- `VITE_PAYMENT_SUCCESS_URL`: Success redirect URL
- `VITE_PAYMENT_CANCEL_URL`: Cancel redirect URL

#### Server-Side Only (Vercel Environment Variables)
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (for server-side operations)
- `SPACEREMIT_SECRET_KEY`: SpaceRemit secret key (for server-side operations)
- `SPACEREMIT_WEBHOOK_SECRET`: Webhook verification secret

#### Optional AI Configuration
- `VITE_GEMINI_API_KEY`: Google Gemini API key
- `VITE_OPENAI_API_KEY`: OpenAI API key

### Database Setup

The application uses Supabase for database management. You'll need to set up the following tables:

1. `profiles` - User profile information
2. `subscriptions` - User subscription status
3. `payments` - Payment transaction records
4. `user_history` - User calculation history
5. `contact_messages` - Contact form submissions

## Checkout & Billing (combined invoice)

The checkout at `/checkout` (and `/ar/checkout`) is **invoice-first**: the
website prices the whole cart, writes ONE invoice + ONE order + ONE payment
intent, and only then opens a payment gateway to collect that invoice's total.
A gateway payment page (Kashier payment link, Fourthwall product page) is never
used as a substitute for the site invoice.

### How the cart is priced

1. `features/checkout/cart/useCart.ts` holds the lines (product + add-on +
   consultation) and the book language.
2. The server re-prices every line from `server/payments/pricing.ts`
   (`computeCombinedOrder`). No amount, shipping price or discount is accepted
   from the browser.
3. Regions:
   - **Egypt (EGP):** Kashier (card/wallet) or InstaPay (manual receipt). Local
     shipping is the approved flat **199 EGP**, charged once when the cart has a
     physical item.
   - **Global (USD):** Fourthwall storefront for print/digital editions, with a
     separate Kashier service leg for coaching/consultation. DHL (or another
     configured carrier) prices international shipping once
     `GLOBAL_SHIPPING_MODE=flat`.
4. Egypt prices include 14% VAT (informational breakdown on the summary); USD
   orders carry no Egyptian VAT.
5. Promo codes (`STEROIDIQ`, `IQ1P-XXXX`, `IQ05-XXXX`) are applied once to the
   combined subtotal by the server.

### What is stored

- `invoices` + `orders` rows (one each) with the full line breakdown in
  `orders.items` / `invoices.metadata.lines`, subtotal, shipping, discount,
  tax and shipping provider.
- `payment_intents` for the single total, and payment legs for a global mixed
  cart (merchandise on Fourthwall, services on Kashier).
- Affiliate attribution is resolved server-side (DB first, `mrx_ref` cookie
  fallback) and recorded on the invoice; self-referrals are dropped.
- The admin dashboard reads the same rows; guests can track via the resume
  token stored with the invoice.

### Environment needed for a real charge

| Purpose | Variables |
| --- | --- |
| Database / auth / admin | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Egypt cards (Kashier) | `KASHIER_MODE`, `KASHIER_TEST_*` or `KASHIER_LIVE_*` |
| Quote signing | `QUOTE_TOKEN_SECRET` (falls back to the service-role key) |
| Global storefront (Fourthwall) | `FOURTHWALL_STOREFRONT_TOKEN`, `FOURTHWALL_SHOP_DOMAIN`, `FOURTHWALL_PRODUCT_*` |
| International shipping | `GLOBAL_SHIPPING_MODE=flat`, `GLOBAL_SHIPPING_DEFAULT_PROVIDER`, `PRICING_SHIPPING_*_USD` |
| Carrier APIs (later) | `DHL_API_KEY`/`DHL_API_SECRET`, `SHIPPO_TOKEN`, `BOSTA_API_KEY` |

Local shipping (199 EGP) needs no key. InstaPay needs no key either: the
customer uploads a transfer receipt and an admin verifies it.

### Verify locally

```bash
npm install
npx tsc --noEmit
npx vitest run tests/unit/combinedOrder.test.ts tests/unit/checkoutQuote.test.ts \
  tests/unit/instapayCheckoutService.test.ts tests/unit/phase10CheckoutDecomposition.test.ts
npm run build
npm run dev   # open http://localhost:3000/checkout
```

Without Supabase credentials the page renders and validates, but submitting
returns a server error because no invoice can be written.

## Security Features

### Data Protection
- All sensitive API keys are stored in environment variables and never committed to the repository
- Input validation is performed on all user inputs
- XSS protection is implemented in all HTML rendering functions
- IDOR (Insecure Direct Object Reference) protection is implemented in payment callbacks

### Authentication & Authorization
- Supabase-based authentication with secure session management
- Role-based access control (user, delegate, admin)
- Secure password requirements (minimum 8 characters, uppercase, lowercase, number, special character)
- Rate limiting for authentication attempts

### Payment Security
- Secure payment processing via SpaceRemit
- Webhook signature verification
- Transaction ID validation
- Proper authorization checks in payment callbacks

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/signout` - User logout

### Payments
- `POST /api/payments/create` - Create payment session
- `POST /api/payments/callback` - Payment callback handler
- `GET /api/payments/status/:id` - Get payment status

### Calculators
- `POST /api/calculators/macro` - Calculate macros
- `POST /api/calculators/body-fat` - Calculate body fat
- `POST /api/calculators/genetic-potential` - Calculate genetic potential

### User Data
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `GET /api/user/history` - Get calculation history

## Environment Variables

### Required Variables
The following variables are required for the application to function:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# SpaceRemit Configuration
VITE_SPACEREMIT_PUBLIC_KEY=your_spaceremit_public_key
VITE_SPACEREMIT_CALLBACK_URL=https://yourdomain.com/api/payments/callback
VITE_PAYMENT_SUCCESS_URL=https://yourdomain.com/success
VITE_PAYMENT_CANCEL_URL=https://yourdomain.com/cancel
```

### Server-Side Only Variables (Set in Vercel/Hosting Platform)
```env
# Server-side only (never expose to client)
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SPACEREMIT_SECRET_KEY=your_spaceremit_secret_key
SPACEREMIT_WEBHOOK_SECRET=your_webhook_verification_secret
```

## Troubleshooting

### Common Issues

#### 1. Environment Variables Not Loading
- Make sure your `.env` file is in the root directory
- Verify that environment variable names match exactly (case-sensitive)
- Restart the development server after adding new environment variables

#### 2. Supabase Connection Issues
- Verify that your Supabase URL and keys are correct
- Check that your Supabase project is active
- Ensure that Row Level Security (RLS) policies are properly configured

#### 3. Payment Processing Issues
- Verify that SpaceRemit keys are correctly configured
- Check that callback URLs are properly set
- Ensure that webhook secrets are configured for verification

#### 4. Build Issues
- Run `npm run build` to check for build errors
- Verify that all dependencies are properly installed
- Check that TypeScript compilation passes

### Debugging Tips

1. Enable debug logging by adding `?debug=true` to the URL
2. Check browser console for JavaScript errors
3. Monitor network requests for API failures
4. Use the diagnostic page at `/diagnostic` to check system status

## Contributing

We welcome contributions to the Mr. X Steroid project! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass (`npm run test`)
6. Commit your changes (`git commit -m 'Add amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

### Code Standards

- Use TypeScript for all new code
- Follow the existing code style and formatting
- Write clear, descriptive comments
- Add tests for new functionality
- Ensure all tests pass before submitting a PR

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, please open an issue in the GitHub repository or contact the development team.

---

**Note**: This application is intended for educational purposes only. Consult with a healthcare professional before making any decisions related to fitness or health.
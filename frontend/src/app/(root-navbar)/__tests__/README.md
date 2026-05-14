# Landing Page Tests

This directory contains tests for the ClubHub landing page.

## Test File: `page.test.tsx`

### Overview
Tests the main landing page (`/`) of the ClubHub application, ensuring all UI elements render correctly and authentication logic works as expected.

### Test Coverage

#### 1. **Header Tests**
- Renders "ClubHub" header text
- Verifies header is visible on the page

#### 2. **Hero Section Tests**
- Renders "Welcome to ClubHub" heading
- Renders "Club organization made easy" subtitle
- Verifies proper heading hierarchy (h1)

#### 3. **CTA Button Tests**
- Renders "Create Account" button with correct link (`/auth/sign-up`)
- Renders "Login" button with correct link (`/auth/login`)
- Verifies both buttons are present (2 total links)
- Checks button styling (black background, white text)

#### 4. **Authentication Logic Tests**
- Redirects authenticated users to `/dashboard`
- Does not redirect unauthenticated users
- Properly checks Supabase auth claims

#### 5. **Styling Tests**
- Verifies main container has correct classes:
  - `min-h-screen` - Full viewport height
  - `bg-white` - White background
  - `fixed` - Fixed positioning
  - `inset-0` - Full screen coverage
  - `z-50` - High z-index to overlay navbar

### Running the Tests

```bash
# Run landing page tests only
npm test -- src/app/__tests__/page.test.tsx

# Run with coverage
npm test -- src/app/__tests__/page.test.tsx --coverage

# Run in watch mode
npm run test:watch -- src/app/__tests__/page.test.tsx
```

### Mocked Dependencies

The tests mock the following:
- **next/navigation** - For redirect functionality
- **@/lib/supabase/server** - For Supabase client and authentication
- **next/link** - For Link component with proper className support

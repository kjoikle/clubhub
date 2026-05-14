This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Frontend Testing

This guide explains how to run frontend tests for the ClubHub application.

### Prerequisites

1. Make sure you have Node.js and npm installed
2. Install project dependencies

### Setup

#### 1. Install Dependencies

```bash
cd frontend
npm install
```

This will install all necessary packages including:

- `jest` – Testing framework
- `@testing-library/react` – React component testing utilities
- `@testing-library/jest-dom` – Custom DOM matchers
- `@testing-library/user-event` – Simulate user interactions
- `ts-jest` – TypeScript support for Jest

#### 2. Set Up Environment Variables (Optional for Tests)

Most frontend tests use mocks, so you don’t need real environment variables. If you want to set up a `.env.local` for testing, you can:

```bash
cp .env.local .env.local
```

### Running Tests

#### Run All Tests

```bash
# From the frontend directory
npm run test
```

#### Run Specific Test Files

```bash
# Run only dashboard page tests
npm run test src/app/dashboard/__tests__/page.test.tsx

# Run only login form tests
npm run test src/components/auth/__tests__/login-form.test.tsx
```

#### Run Tests in Watch Mode (recommended for development)

```bash
npm run test:watch
```

### Understanding Test Output

- **Green check (✓)** – Tests passed
- **Red X (✗)** – Tests failed
- **Coverage %** – Percentage of code covered by tests

### Common Issues

- Make sure to appropriately account for loading states by using "waitFor", "findBy...", and similar functions
- Make sure to mock any dependencies and APIs needed

#### Import Errors

If you see import errors, make sure your path aliases are configured in `jest.config.js`:

```js
moduleNameMapper: {
  "^@/(.*)$": "<rootDir>/src/$1",
}
```

#### Environment Variable Errors

Most tests use mocks, so you shouldn’t see real environment variable errors. If you do, check your test setup and mocks.

### Continuous Integration

Tests are automatically run via GitHub Actions when you:

- Create a pull request to `main` or `develop`
- Push to `main` or `develop` branches
- Manually trigger the workflow

You can view test results in the "Actions" tab of your GitHub repository.

### Writing New Tests

1. Create a new test file in the appropriate `__tests__` directory (e.g., `src/components/auth/__tests__/`)
   a. A test file for a file called `page.tsx` should be `page.test.tsx`; for a file called `login-form.tsx`, `login-form.test.tsx`
   b. The `__tests__` folder should be at the root of whatever page/component you are testing
   c. example: tests for auth components should go in `src/components/auth/__tests__/`
   d. if there isn't already a `__tests__` folder at this location, create one.
2. Import the component or utility you want to test
3. Use React Testing Library to render components and query the DOM
4. Use Jest matchers to assert expected behavior

Example:

```tsx
import { render, screen } from "@testing-library/react";
import { LoginForm } from "../login-form";

test("renders login button", () => {
  render(<LoginForm />);
  expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
});
```

### Additional Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library Docs](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest DOM Matchers](https://github.com/testing-library/jest-dom)

## Testing Coverage

File                                         | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s   
---------------------------------------------|---------|----------|---------|---------|---------------------
All files                                    |   94.66 |    79.15 |   92.56 |   95.13 |                     
 app/(club-navbar)/clubs/[club_id]/resources |     100 |      100 |     100 |     100 |                     
  page.tsx                                   |     100 |      100 |     100 |     100 |                     
 app/(root-navbar)                           |     100 |      100 |     100 |     100 |                     
  page.tsx                                   |     100 |      100 |     100 |     100 |                     
 app/(root-navbar)/dashboard                 |    87.5 |    63.63 |      80 |    87.5 |                     
  page.tsx                                   |    87.5 |    63.63 |      80 |    87.5 | 26-28,45            
 components                                  |     100 |      100 |     100 |     100 |                     
  loading-page.tsx                           |     100 |      100 |     100 |     100 |                     
 components/auth                             |   98.64 |    81.25 |     100 |     100 |                     
  login-form.tsx                             |     100 |    85.71 |     100 |     100 | 47                  
  sign-up-form.tsx                           |   97.56 |    77.77 |     100 |     100 | 54-59               
 components/clubs                            |   98.59 |     87.5 |     100 |   98.59 |                     
  create-club-dialog.tsx                     |   97.61 |    85.71 |     100 |   97.61 | 76                  
  join-club-dialog.tsx                       |     100 |       90 |     100 |     100 | 45                  
 components/common                           |     100 |    80.95 |     100 |     100 |                     
  edit-dialog.tsx                            |     100 |       80 |     100 |     100 | 67,96,125-136       
  error-section.tsx                          |     100 |      100 |     100 |     100 |                     
  loading-section.tsx                        |     100 |      100 |     100 |     100 |                     
 components/events                           |   93.18 |    79.68 |   88.88 |    93.9 |                     
  create-event-dialog.tsx                    |     100 |      100 |     100 |     100 |                     
  edit-event-dialog.tsx                      |      88 |    78.57 |   66.66 |    91.3 | 70-73               
  event-card.tsx                             |    87.5 |    80.95 |     100 |   86.95 | 33,37-39            
  event-tag-selector.tsx                     |     100 |    76.92 |     100 |     100 | 43-45               
 components/resources                        |   97.02 |    93.44 |      90 |   97.38 |                     
  account-card.tsx                           |      90 |      100 |      80 |   94.73 | 42                  
  accounts-database.tsx                      |   98.24 |    88.88 |   92.85 |      98 | 128                 
  alumni-card.tsx                            |   97.05 |      100 |   85.71 |   97.05 | 74                  
  alumni-directory.tsx                       |   98.24 |    88.88 |   92.85 |      98 | 128                 
 components/ui                               |   92.68 |    66.66 |     100 |    94.8 |                     
  badge.tsx                                  |   83.33 |      100 |     100 |     100 |                     
  button.tsx                                 |      90 |    66.66 |     100 |     100 | 45                  
  card.tsx                                   |   92.85 |      100 |     100 |   92.85 | 79                  
  dialog.tsx                                 |    87.5 |      100 |     100 |    87.5 | 111-112,114         
  input.tsx                                  |     100 |      100 |     100 |     100 |                     
  label.tsx                                  |     100 |      100 |     100 |     100 |                     
  tabs.tsx                                   |     100 |      100 |     100 |     100 |                     
  textarea.tsx                               |     100 |      100 |     100 |     100 |                     
 context                                     |   96.15 |    66.66 |      80 |   95.65 |                     
  UserContext.tsx                            |   96.15 |    66.66 |      80 |   95.65 | 92                  
 lib                                         |   77.08 |    60.41 |     100 |   77.08 |                     
  event-utils.ts                             |      75 |    60.41 |     100 |      75 | ...-110,128,136-137 
  utils.ts                                   |     100 |      100 |     100 |     100 |                     
 types                                       |     100 |      100 |     100 |     100 |                     
  events.ts                                  |     100 |      100 |     100 |     100 |                     
  resources.ts                               |     100 |      100 |     100 |     100 |                     

Test Suites: 24 passed, 24 total
Tests:       167 passed, 167 total
Snapshots:   0 total
Time:        5.837 s

Last updated: 11/9/25

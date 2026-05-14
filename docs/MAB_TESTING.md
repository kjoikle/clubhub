# Multi-Armed Bandit (MAB) A/B Testing Implementation

## Overview

This implementation uses a **Multi-Armed Bandit (MAB)** algorithm with an **Epsilon-Greedy** strategy to automatically optimize which button variants perform best on the landing page.

## What is Multi-Armed Bandit Testing?

Unlike traditional A/B testing which splits traffic 50/50 and waits for statistical significance, MAB testing:

- **Dynamically allocates traffic** to better-performing variants
- **Reduces opportunity cost** by showing the best variant more often
- **Balances exploration vs exploitation** using the epsilon-greedy algorithm

### Epsilon-Greedy Algorithm

- **ε (epsilon) = 0.1** (10% of the time)
  - **Explore**: Show a random variant to gather new data
- **(1 - ε) = 0.9** (90% of the time)
  - **Exploit**: Show the best-performing variant based on current data

## Database Schema

The test uses the `mab_test_variants` table in Supabase:

```sql
CREATE TABLE mab_test_variants (
  id SERIAL PRIMARY KEY,
  variant_name VARCHAR(50),
  impressions INT DEFAULT 0,
  clicks INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Setup Instructions

### 1. Initialize Test Data

Insert the three button variants into your Supabase database:

```sql
INSERT INTO mab_test_variants (variant_name, impressions, clicks)
VALUES
  ('variant_a', 0, 0),
  ('variant_b', 0, 0),
  ('variant_c', 0, 0);
```

### 2. Variant Descriptions

#### Variant A (Control - Black Button)

- **Color**: Black (`bg-black`)
- **Text**: "Create Account" / "Login"
- **Style**: Standard rounded corners, medium font weight

#### Variant B (Blue Button)

- **Color**: Blue (`bg-blue-600`)
- **Text**: "Get Started" / "Sign In"
- **Style**: Standard rounded corners, medium font weight

#### Variant C (Green Button with Arrow)

- **Color**: Green (`bg-green-600`)
- **Text**: "Join Now →" / "Login →"
- **Style**: Rounded-xl corners, semibold font, elevated shadow

## How It Works

### Architecture

```
┌─────────────────┐
│  Landing Page   │
│  (Server Side)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   MABButton     │ ◄─── Client Component
│  (Client Side)  │
└────────┬────────┘
         │
         ├─────────────────────────────┐
         │                             │
         ▼                             ▼
┌──────────────────┐        ┌──────────────────┐
│  GET /api/mab/   │        │ POST /api/mab/   │
│     variant      │        │      track       │
│                  │        │                  │
│ • Fetches all    │        │ • Records click  │
│   variants       │        │ • Increments     │
│ • Runs MAB algo  │        │   click count    │
│ • Returns chosen │        │                  │
│   variant        │        └──────────────────┘
│ • Increments     │
│   impressions    │
└──────────────────┘
         │
         ▼
┌──────────────────┐
│    Supabase      │
│  mab_test_       │
│   variants       │
└──────────────────┘
```

### Request Flow

1. **Page Load**: User visits landing page
2. **Variant Assignment**:
   - `MABButton` component calls `GET /api/mab/variant`
   - API fetches all variants from database
   - Epsilon-greedy algorithm selects a variant
   - Impression count is incremented
   - Variant name is returned to client
3. **Rendering**: Button renders with variant-specific styling
4. **Click Tracking**:
   - User clicks button
   - `onClick` handler calls `POST /api/mab/track`
   - Click count is incremented
   - User is redirected to target page

## Files Created

```
frontend/
├── src/
│   ├── lib/
│   │   └── mab.ts                              # MAB algorithm logic
│   ├── app/
│   │   └── api/
│   │       └── mab/
│   │           ├── variant/
│   │           │   └── route.ts                # GET variant endpoint
│   │           └── track/
│   │               └── route.ts                # POST track endpoint
│   └── components/
│       └── ab-test/
│           └── mab-button.tsx                  # AB test button component
docs/
└── MAB_TESTING.md                              # This file
```

## Monitoring Results

### Query Current Statistics

```sql
SELECT
  variant_name,
  impressions,
  clicks,
  CASE
    WHEN impressions > 0 THEN ROUND((clicks::DECIMAL / impressions) * 100, 2)
    ELSE 0
  END AS ctr_percentage
FROM mab_test_variants
ORDER BY id;
```

### Example Output

| variant_name | impressions | clicks | ctr_percentage |
| ------------ | ----------- | ------ | -------------- |
| variant_a    | 150         | 12     | 8.00%          |
| variant_b    | 200         | 28     | 14.00%         |
| variant_c    | 180         | 30     | 16.67%         |

In this example, variant_c is performing best and will be shown ~90% of the time.

## Adjusting Parameters

### Change Exploration Rate

Edit [mab-button.tsx](src/components/ab-test/mab-button.tsx) and [variant/route.ts](src/app/api/mab/variant/route.ts):

```typescript
// Current: 10% exploration, 90% exploitation
const selectedVariantName = selectVariant(variants as Variant[], 0.1);

// More exploration (20%):
const selectedVariantName = selectVariant(variants as Variant[], 0.2);

// More exploitation (5% exploration):
const selectedVariantName = selectVariant(variants as Variant[], 0.05);
```

### Reset Test Data

```sql
UPDATE mab_test_variants
SET impressions = 0, clicks = 0;
```

## Testing Locally

1. **Start the development server**:

   ```bash
   cd frontend
   npm run dev
   ```

2. **Visit the landing page**: `http://localhost:3000`

3. **Observe variant assignment**:

   - Initially, all variants have 0 impressions, so random selection occurs
   - Click buttons to record conversions
   - Refresh page multiple times to see the algorithm adapt

4. **Check database**:
   - Open Supabase dashboard
   - Run statistics query to see results

## References

- [Multi-Armed Bandit Wikipedia](https://en.wikipedia.org/wiki/Multi-armed_bandit)
- [Epsilon-Greedy Algorithm](https://en.wikipedia.org/wiki/Multi-armed_bandit#Semi-uniform_strategies)
- [A/B Testing vs MAB](https://vwo.com/blog/multi-armed-bandit-algorithm/)

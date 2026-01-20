# 🧠 AI-Powered Outfit Recommendation System

## Project Overview

This project implements an **AI-inspired Outfit Recommendation System** that generates **complete outfit combinations** using a **single base product** as input.

Given a product ID, budget, and season, the system simulates how a fashion stylist thinks by combining:
- Style compatibility
- Color harmony
- Season relevance
- Budget constraints

The output includes:
- A ranked list of **complete outfits** (top, bottom, footwear, wearable accessory)
- A separate list of **add-on products** (non-wearable lifestyle items)

The focus of this project is **system design, logic clarity, data handling, and performance**, not UI polish.

---

## Architecture Explanation

### High-Level Design
Client (curl / UI)
↓
Express API (server.js)
↓
Recommendation Engine (logic/)
↓
In-memory Product Catalog (products.json)


### Components

- **server.js**
  - Express server exposing REST API
  - Validates input and orchestrates recommendation flow

- **data/**
  - products.csv – raw catalog from provided Google Sheet
  - products.json – normalized, runtime-ready product data

- **scripts/convertCsvToJson.js**
  - One-time data normalization script
  - Converts CSV to structured JSON

- **logic/recommend.js**
  - Core outfit generation and filtering logic

- **logic/score.js**
  - Match scoring logic for individual items

### Data Flow

1. Client sends a recommendation request
2. Server loads products into memory
3. Base product is validated
4. Outfit combinations are generated
5. Outfits are scored and ranked
6. Response is returned (<1s)

---

## Recommendation Logic

### Outfit Generation

For a given base product:
- Select compatible **bottoms**
- Select compatible **footwear**
- Select **wearable accessories only**
- Generate full outfit combinations
- Enforce total budget constraint

Each outfit includes:
- Top (base product)
- Bottom
- Footwear
- One wearable accessory

### Wearable Accessory Filtering

Because the source catalog contains **both fashion and lifestyle products**, a dual-filter strategy is used:

- **Positive keywords** (bracelet, ring, pendant, earring, cap, etc.)
- **Negative keywords** (tumbler, plush, keychain, lip, bottle, etc.)

This ensures:
- Only **wearable accessories** appear in outfits
- Lifestyle products are preserved separately as `add_ons`

### Scoring & Ranking

Each item is scored based on:
- Style match
- Color compatibility
- Season relevance
- Budget fit

The **outfit match_score** is calculated as the average of its components and normalized to a 0–1 range.

Outfits are sorted by `match_score` and the top results are returned.

---

## Performance Strategy

The system consistently meets the **< 1 second response time requirement** through:

- **In-memory data loading**
  - No database or external API calls at runtime

- **Synchronous lightweight logic**
  - No heavy ML models or blocking operations

- **Pre-normalized data**
  - CSV → JSON conversion done offline

- **Limited result size**
  - Top-N outfits returned for quality and speed

This design prioritizes **predictable latency and reliability**.

---

## AI Usage (If Any)

No external AI or ML APIs are used.

Instead, the system uses **explainable rule-based reasoning** inspired by real recommendation engines:
- Attribute-based matching
- Weighted scoring
- Domain-aware filtering

This approach ensures:
- Transparency
- Speed
- Debuggability

The architecture can later be extended with ML-based scoring if needed.

---

## How to Run

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Installation

```bash
git clone https://github.com/Sortedsinghal/outfit-recommender.git
cd outfit-recommender
npm install
```

### Start Server
```bash
node server.js
```

### You should see:
```bash
Starting server...
Server running on http://localhost:3000
```

### Sample API Request;

``` bash
curl -X POST http://localhost:3000/recommend \
  -H "Content-Type: application/json" \
  -d '{
    "base_product_id": "PMUMYUOON947",
    "budget": 60000,
    "season": "all"
  }'
```

### Sample Response (Truncated);

``` bash
{
  "base_product": { "id": "PMUMYUOON947", "...": "..." },
  "outfits": [
    {
      "items": {
        "top": "...",
        "bottom": "...",
        "footwear": "...",
        "accessory": "..."
      },
      "match_score": 1
    }
  ],
  "add_ons": [
    { "id": "NFAICCKS331", "title": "AI - Crew Length Socks" }
  ]
}

```

## Assumptions & Trade-offs;

### High-Level Design

 - Product attributes (color, style, season) can be inferred from titles/tags
 - Gender compatibility is respected where available
 - All products are assumed to be available in stock

### Trade-offs
 - Rule-based scoring instead of ML for speed and explainability
 - In-memory data instead of database for simplicity
 - Basic color/style mapping instead of deep fashion ontology.

### Future Improvements
 - User preference personalization
 - Occasion-based recommendations
 - ML-driven scoring models
 - Persistent caching (Redis)
 - UI frontend

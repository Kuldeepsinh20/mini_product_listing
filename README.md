# Mini Product Listing

A full-stack **Mini Product Listing** web application developed as part of the **Delta Infosoft Internship Practical Test (December 16, 2026)**.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Project Setup and Installation](#project-setup-and-installation)
- [Database](#database)
- [API Documentation](#api-documentation)
- [State Management (Zustand)](#state-management-zustand)
- [AI Tools Disclosure](#ai-tools-disclosure)
- [Future Improvements](#future-improvements)
- [Unfinished Work and Known Limitations](#unfinished-work-and-known-limitations)

---

## Project Overview

**Mini Product Listing** is a full-stack web application built with a Next.js UI, Next.js API route handlers, a Zustand filter store, and a PostgreSQL `products` table. It demonstrates end-to-end full-stack development across database design, server-side API endpoints, client state management, and responsive frontend rendering.

### Objectives

- Display products retrieved from a PostgreSQL database.
- Add new products without a full-page reload.
- Search products by name.
- Filter products by category.

Users can view product names, categories, and prices, add new products through an inline form, and narrow down the displayed catalog using search and category filters.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js (App Router) | Frontend framework, routing, SSR, and API route handlers |
| JavaScript | Application programming language across frontend and backend |
| Tailwind CSS | Utility-first styling and responsive UI layout |
| Zustand | Lightweight client-side state management for product filters |
| PostgreSQL | Relational database storing product records |
| Node.js | Backend server runtime |
| `pg` | PostgreSQL client and connection pooling for Node.js |

- **Next.js (App Router)** powers page rendering (`app/page.js`), shared layout (`app/layout.js`), and server-side API route handlers under `app/api/`.
- **JavaScript** is used throughout the codebase without TypeScript.
- **Tailwind CSS** (`@tailwindcss/postcss` and Tailwind v4) handles styling, spacing, and responsive layouts.
- **Zustand** manages shared filter state without Redux-style boilerplate.
- **PostgreSQL** persists product records with schema-level data types and constraints.
- **Node.js** executes Next.js server rendering and API route handlers.
- **`pg`** connects API routes to PostgreSQL via a shared `Pool` instance in `lib/db.js`.

---

## Features

1. **Product Listing:** Fetches products through the backend API and displays their names, categories, and prices, with loading and error states.
2. **Add Product:** Allows users to submit new products through a form and updates the product list without a full-page reload.
3. **Search by Name:** Filters products in real time using case-insensitive partial matching against product names.
4. **Category Filter:** Filters products by the selected category, with an **All Categories** option to view all items.
5. **API-Based Retrieval:** Uses `GET /api/products` to retrieve product records from PostgreSQL in JSON format.
6. **Form Validation:** Validates product name, category, and price on both the client and backend before saving to the database.

---

## Project Structure

The repository is organized with clear separation between UI pages, components, state stores, database utilities, and SQL schema:

```text
ProductListing/
├── app/
│   ├── api/
│   │   └── products/
│   │       ├── [id]/
│   │       │   └── route.js        # Single-product route handler (PUT, PATCH, DELETE)
│   │       └── route.js            # Collection route handler (GET, POST)
│   ├── globals.css                 # Tailwind CSS import and lightweight UI animations
│   ├── layout.js                   # Root App Router layout and metadata
│   └── page.js                     # Main dashboard page
├── components/
│   ├── DeleteConfirmModal.js       # Confirmation dialog component
│   ├── ProductForm.js              # Add/Edit product form with validation
│   ├── ProductList.js              # Product listing, states, and row actions
│   └── SearchFilter.js             # Search input, category filter, and controls
├── database/
│   └── schema.sql                  # PostgreSQL products table schema and seed rows
├── lib/
│   ├── db.js                       # Reusable pg Pool connection
│   └── productValidation.js        # Shared input validation helper
├── store/
│   ├── favouritesStore.js          # Persistent favourites Zustand store
│   └── productStore.js             # Zustand store for searchText and selectedCategory
├── .env.example                    # Example environment configuration
├── jsconfig.json                   # Path alias configuration (@/*)
├── next.config.mjs                 # Next.js configuration
├── package.json                    # Dependencies and npm scripts
├── postcss.config.mjs              # PostCSS configuration for Tailwind CSS
└── README.md                       # Project documentation
```

- `app/` – App Router pages, root layout, global styles, and API route handlers (`app/api/products/route.js` and `app/api/products/[id]/route.js`).
- `components/` – Reusable client UI components for listing, forms, search/filtering, and confirmation dialogs.
- `store/` – Zustand state management (`store/productStore.js` for search and category filters, plus `store/favouritesStore.js`).
- `lib/` – Shared backend PostgreSQL connection pool (`lib/db.js`) and input validation (`lib/productValidation.js`).
- `database/` – PostgreSQL table creation and sample data seed script (`database/schema.sql`).

---

## Screenshots

No screenshot files are currently committed to the repository. To include screenshots in this documentation, capture the views below and save them in a `screenshots/` folder (for example, `screenshots/product-listing.png`), then replace these placeholders with standard Markdown image links (`![Alt text](screenshots/filename.png)`):

- **Product Listing Page** – *Placeholder: `screenshots/product-listing.png` (Main dashboard showing the header, product summary, and product rows)*
- **Add Product Form** – *Placeholder: `screenshots/add-product-form.png` (Expanded form with Product Name, Category, Price fields, and Save/Cancel actions)*
- **Search and Category Filters** – *Placeholder: `screenshots/search-and-filters.png` (Search input and category dropdown filtering the product list)*

---

## Project Setup and Installation

### Prerequisites

- **Node.js** (v18 or later recommended; verified on v20)
- **npm**
- **PostgreSQL** (running locally or accessible via connection string)

### Installation Steps

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   ```
2. **Navigate to the project directory:**
   ```bash
   cd ProductListing
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Create a PostgreSQL database:**
   ```bash
   createdb mini_product_listing
   ```
5. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and update it with your local PostgreSQL connection details:
   ```bash
   cp .env.example .env.local
   ```
   Example `.env.local` using the project's supported environment variables (`lib/db.js` reads `DATABASE_URL` first, or falls back to `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`):
   ```env
   # PostgreSQL connection string
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/mini_product_listing

   # Optional individual connection settings (used when DATABASE_URL is not set)
   # DB_HOST=localhost
   # DB_PORT=5432
   # DB_NAME=mini_product_listing
   # DB_USER=postgres
   # DB_PASSWORD=your_password
   ```
   > **Note:** Never commit `.env.local` or real database credentials to version control.
6. **Execute the database schema file** to create the `products` table and insert the 10 sample products:
   ```bash
   psql -d mini_product_listing -f database/schema.sql
   ```
7. **Start the development server:**
   ```bash
   npm run dev
   ```
8. **Open the application in your browser:**
   Visit `http://localhost:3000`.

---

## Database

The application uses a single PostgreSQL table named `products`, defined in `database/schema.sql`.

### `products` Table Schema

| Column | Data Type | Constraints & Default | Description |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-incrementing unique product identifier |
| `name` | `VARCHAR(100)` | `NOT NULL` | Product name (up to 100 characters) |
| `category` | `VARCHAR(50)` | `NOT NULL` | Product category (up to 50 characters) |
| `price` | `NUMERIC(10,2)` | `NOT NULL`, `CHECK (price > 0)` | Product price with two decimal places; strictly positive (rejects zero and negative prices) |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT NOW()` | Timestamp automatically set when the row is inserted |

### Definition in `database/schema.sql`

```sql
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price > 0),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

Running `database/schema.sql` also seeds 10 sample products across categories such as `Accessories`, `Displays`, `Audio`, `Storage`, `Networking`, and `Peripherals` (including `Wireless Mouse`, `Mechanical Keyboard`, and `27 inch Monitor`).

---

## API Documentation

The backend endpoints are implemented using Next.js App Router Route Handlers in `app/api/products/route.js` (with parameterized SQL queries via `lib/db.js`).

### `GET /api/products`

Retrieves all products from the PostgreSQL `products` table, ordered by `created_at DESC, id DESC`, and returns them as a JSON array.

- **Response `200 OK`:** JSON array of product objects (`id`, `name`, `category`, `price`, `created_at`).
- **Response `500 Internal Server Error`:**
  ```json
  {
    "error": "Failed to fetch products from the database."
  }
  ```

### `POST /api/products`

Creates a new product in PostgreSQL after validating the JSON request body via `validateProductInput` in `lib/productValidation.js`.

- **Required fields:**
  - `name`: Non-empty string (`<= 100` characters).
  - `category`: Non-empty string (`<= 50` characters).
  - `price`: Valid finite number greater than `0` (up to `99999999.99`).

- **Sample Request Body:**
  ```json
  {
    "name": "USB-C Hub",
    "category": "Accessories",
    "price": 1499.00
  }
  ```

- **Status Codes:**
  - `201` – Product created; returns the newly inserted database record as JSON.
  - `400` – Validation error (malformed JSON, missing/empty `name` or `category`, or invalid/zero/negative `price`); returns `{ "error": "<clear validation message>" }`.
  - `500` – Server or database error; returns `{ "error": "Failed to save the product to the database." }`.

*(Note: The repository also includes `app/api/products/[id]/route.js` supporting `PUT`/`PATCH` and `DELETE` operations for individual product records.)*

---

## State Management (Zustand)

Zustand was selected because it provides lightweight client-side state management with minimal boilerplate and direct hook-based subscriptions without requiring React context providers.

The filter store is defined in `store/productStore.js`:

- `searchText`: Stores the current product search query (`""` by default).
- `selectedCategory`: Stores the active category filter (`"All Categories"` by default).
- `setSearchText`: Updates `searchText`.
- `setSelectedCategory`: Updates `selectedCategory`.

### Data Flow

1. `components/SearchFilter.js` subscribes to `searchText` and `selectedCategory` and updates them via `setSearchText` and `setSelectedCategory` when the user types in the search input or selects a category.
2. `components/ProductList.js` reads both `searchText` and `selectedCategory` from `useProductStore` and filters the fetched product list simultaneously—applying case-insensitive partial matching on `product.name` alongside exact matching on `product.category` (unless `"All Categories"` is selected).

*(Note: An independent `store/favouritesStore.js` is also included in the repository for managing persisted favourite product IDs.)*

---

## AI Tools Disclosure

AI tools were used transparently as development aids during this project:

- **Gemini:** Research and technical information gathering.
- **ChatGPT:** Idea generation and planning.
- **Claude AI:** Development guidance and assistance.
- **ChatGPT:** Verification and review of implementation and functionality.

AI tools supported the development workflow, while all code, database queries, API responses, and application behavior were reviewed and tested to verify functionality.

---

## Future Improvements

Potential future enhancements beyond the core internship assignment scope include:

- Product deletion.
- Product editing.
- Price-based sorting.
- A separate favourites store.
- Server-side filtering and pagination.
- Database indexing for improved performance.
- Stricter schema validation and rate limiting.
- Debounced search, inline validation messages, and toast notifications.

---

## Unfinished Work and Known Limitations

- **Unfinished Work:** There is no unfinished assignment functionality. All required assignment features have been completed.
- **Known Limitation / Resolved Issue:** During initial development, product IDs did not generate sequentially as expected after adding three products. This issue was investigated and resolved (traceable to PostgreSQL `SERIAL` sequence increments from prior test deletions and constraint-rejected inserts), and is not a currently known functional limitation.

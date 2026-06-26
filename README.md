# Market — Storefront frontend (Vue 3)

A full storefront UI for the ECS-BACKEND Laravel API: browsing & search,
categories, product detail with reviews, cart, checkout, order history,
wishlist, auth, and profile.

## 1. Install & run

```bash
npm install
cp .env.example .env     # then edit VITE_API_BASE_URL if needed
npm run dev
```

Requires Node 18+. The app runs at `http://localhost:5173`.

## 2. Point it at your backend

Set `VITE_API_BASE_URL` in `.env` to your API root, e.g.:

```
VITE_API_BASE_URL=http://localhost:8000/api
```

Make sure your Laravel app allows CORS from `http://localhost:5173`
(`config/cors.php`, `allowed_origins`).

## 3. Endpoint paths — now matched to your routes/api.php

These are confirmed against the routes file you shared:

| Action | Method | Path |
|---|---|---|
| Register | POST | `/register` |
| Login | POST | `/login` |
| Logout | POST | `/logout` |
| List products | GET | `/products?category_id=&page=` |
| Search products | GET | `/products/search?q=&page=` |
| Product detail | GET | `/products/{id}` |
| List categories | GET | `/categories` |
| Get cart | GET | `/cart` |
| Add to cart | POST | `/cart` `{product_id, quantity}` |
| Update cart item | PUT | `/cart/{id}` `{quantity}` |
| Remove cart item | DELETE | `/cart/{id}` |
| List orders | GET | `/orders` |
| Order detail | GET | `/orders/{id}` |
| Place order | POST | `/checkout` `{address, payment_method}` |
| Get profile | GET | `/profile` |
| Update profile | PUT | `/profile` |
| Change password | PUT | `/profile/password` |
| Reviews for a product | GET | `/products/{id}/reviews` |
| Post a review | POST | `/products/{id}/reviews` `{rating, comment}` |
| Get wishlist | GET | `/wishlist` |
| Add to wishlist | POST | `/wishlist` `{product_id}` |
| Remove from wishlist | DELETE | `/wishlist/{id}` |

Two things I still can't see from the routes file alone, so I made a
reasonable guess — verify these in the actual controllers:

- **Search query param name** — `ProductController::search()` reads
  *something* from the request (`q`, `query`, `search`...). The app
  currently sends `q`. If search returns nothing, open that method and
  change the key in `src/services/products.js`.
- **`/products` category filtering** — I assume `index()` accepts a
  `category_id` query param. If it doesn't filter, either add that to
  the controller or tell me and I'll filter client-side instead.
- **Login/register response shape** — assumed `{ user, token }`. If your
  `AuthController` returns something else (e.g. `access_token` instead
  of `token`), update `persist()` in `src/stores/auth.js`.

**Auth:** confirmed token-based via `auth:sanctum` (not cookie/session),
so the bearer-token approach in `src/services/api.js` is correct as-is.

**Response shapes:** the app tries to gracefully handle a few common
Laravel response shapes (bare arrays, `{data: [...]}`, paginated
`{data:{data:[...], current_page, last_page}}`). If something doesn't
render, the most likely fix is adjusting the small "normalize" function
at the top of the relevant store/view to match your actual JSON shape —
paste me a sample response and I'll fix it directly.

## 4. What's included

- **Pages:** Home (search + category filter + pagination), Product detail
  (gallery, stock, reviews + review form), Cart, Checkout, Order history,
  Order detail, Wishlist, Profile, Login, Register, 404.
- **State:** Pinia stores for auth, cart, wishlist, categories, toasts.
- **Design:** a custom "shelf-tag" visual system (notched price/category
  tags) instead of a generic admin-template look — see `src/style.css`.
- **Auth guards:** cart, checkout, orders, wishlist, and profile redirect
  to `/login` if you're signed out; you're bounced back after signing in.

## 5. Project structure

```
src/
  services/        one file per resource (auth, products, cart, orders, ...)
  services/endpoints.js   <- all URL paths, edit here first
  services/api.js  axios instance, auth header, 401 handling, error helper
  stores/           Pinia state (auth, cart, wishlist, catalog, toast)
  components/       NavBar, ProductCard, StarRating, ReviewForm, etc.
  views/            one component per route
  router/           routes + auth guards
```

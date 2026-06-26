// ---------------------------------------------------------------------------
// All backend route paths live here, in ONE place.
// If your routes/api.php uses different paths than these, change them here
// only — every service file imports from this object.
//
// Assumed conventions (standard Laravel + Sanctum REST style), based on the
// controllers visible in your project: AuthController, ProductController,
// CategoryController, CartController, OrderController, ProfileController,
// ReviewController, WishlistController.
// ---------------------------------------------------------------------------

export const ENDPOINTS = {
  auth: {
    register: '/register',
    login: '/login',
    logout: '/logout',
    me: '/user',
  },
  products: {
    list: '/products',                 // GET  ?category_id=&page=
    search: '/products/search',        // GET  ?q=&page=  (separate route, not a /products param)
    detail: (id) => `/products/${id}`, // GET
  },
  categories: {
    list: '/categories',               // GET
  },
  cart: {
    list: '/cart',                     // GET
    add: '/cart',                      // POST  { product_id, quantity }
    update: (id) => `/cart/${id}`,     // PUT   { quantity }
    remove: (id) => `/cart/${id}`,     // DELETE
  },
  orders: {
    list: '/orders',                   // GET
    detail: (id) => `/orders/${id}`,   // GET
    checkout: '/checkout',             // POST  { address, payment_method }
  },
  profile: {
    show: '/profile',                  // GET
    update: '/profile',                // PUT   { name, email, phone, address }
    changePassword: '/profile/password', // PUT { current_password, password, password_confirmation }
  },
  reviews: {
    forProduct: (productId) => `/products/${productId}/reviews`, // GET
    create: (productId) => `/products/${productId}/reviews`,     // POST { rating, comment }
  },
  wishlist: {
    list: '/wishlist',                 // GET
    add: '/wishlist',                  // POST  { product_id }
    remove: (id) => `/wishlist/${id}`, // DELETE
  },
}

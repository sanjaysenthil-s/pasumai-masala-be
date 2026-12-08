# Pasumai Masala – Backend

A backend application for **Pasumai Masala**, an e-commerce platform for selling masala and spice products. It provides REST APIs for customer authentication, product and category management, shopping cart operations, order processing, and inventory management.

The backend is built using Node.js, Express.js, and MongoDB, following a modular structure with separate models, controllers, routes, and middleware.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT
- **Password Security:** bcrypt
- **API Testing:** Postman

## Key Features

### Customer

- Customer registration, login, and logout.
- Browse products and categories.
- View product details.
- Add, update, and remove products from the shopping cart.
- Place orders.
- View order history and individual order details.
- Cancel eligible orders.

### Admin

- Admin authentication and role-based access.
- Manage products and categories.
- Manage inventory and product availability.
- View all customer orders.
- View individual order details.
- Update order status throughout the fulfillment process.

## Project Structure

The backend follows a modular architecture to keep responsibilities separated and make the application easier to maintain.

```text
src/
├── config/          # Database and application configuration
├── controllers/     # Business logic for API endpoints
├── middleware/      # Authentication, authorization and error handling
├── models/          # Mongoose schemas and models
├── routes/          # API route definitions
├── utils/           # Validation and reusable helper functions
├── app.js           # Express application configuration
└── server.js        # Application entry point
```

## API Documentation

All API endpoints use the `/api/v1` base path.

### 1. Authentication APIs

| Method | Endpoint         | Description                   |
| ------ | ---------------- | ----------------------------- |
| POST   | `/auth/register` | Register a customer           |
| POST   | `/auth/login`    | Authenticate a user           |
| POST   | `/auth/logout`   | Logout the authenticated user |

### 2. Category APIs

| Method | Endpoint                  | Description               |
| ------ | ------------------------- | ------------------------- |
| GET    | `/categories`             | Retrieve categories       |
| POST   | `/categories`             | Create a category (Admin) |
| PATCH  | `/categories/:categoryId` | Update a category (Admin) |
| DELETE | `/categories/:categoryId` | Delete a category (Admin) |

### 3. Product APIs

| Method | Endpoint                     | Description                    |
| ------ | ---------------------------- | ------------------------------ |
| GET    | `/products`                  | Retrieve published products    |
| GET    | `/products/:productId`       | Retrieve product details       |
| POST   | `/products`                  | Create a product (Admin)       |
| PATCH  | `/products/:productId`       | Update product details (Admin) |
| PATCH  | `/products/:productId/stock` | Update product stock (Admin)   |

### 4. Shopping Cart APIs

| Method | Endpoint                 | Description                  |
| ------ | ------------------------ | ---------------------------- |
| GET    | `/cart`                  | Retrieve the customer's cart |
| POST   | `/cart/items`            | Add a product to the cart    |
| PATCH  | `/cart/items/:productId` | Update cart item quantity    |
| DELETE | `/cart/items/:productId` | Remove an item from the cart |
| DELETE | `/cart`                  | Clear the cart               |

### 5. Order APIs

| Method | Endpoint                  | Description                                                |
| ------ | ------------------------- | ---------------------------------------------------------- |
| POST   | `/orders`                 | Place a new order                                          |
| GET    | `/orders`                 | Retrieve customer order history / Admin all-orders listing |
| GET    | `/orders/:orderId`        | Retrieve order details                                     |
| PATCH  | `/orders/:orderId/cancel` | Cancel an eligible order                                   |
| PATCH  | `/orders/:orderId/status` | Update order status (Admin)                                |

_Note: The order listing endpoint returns customer-specific orders for customers and all orders for admins, subject to the authorization and filtering implemented in the controller._

## Important Business Logic

### Authentication and Authorization

- JWT-based authentication.
- Role-based access control for customer and admin operations.
- Protected routes using authentication and authorization middleware.

### Product and Inventory Management

- Products are associated with categories.
- Product availability is controlled using publication and active-status fields.
- Stock quantities are maintained in the database.
- Stock updates use atomic MongoDB operations where appropriate.

### Shopping Cart

- Each customer has an associated shopping cart.
- Duplicate product additions are handled by updating the existing cart item quantity.
- Product stock availability is checked before accepting cart operations.

### Order Processing

- Orders are created using cart data stored in the database.
- Product prices and names are preserved as order-item snapshots.
- Stock is deducted when an order is successfully placed.
- Order creation, stock deduction, and cart clearing are handled within a MongoDB transaction to maintain data consistency.

### Order Status Lifecycle

The order status transitions follow predefined business rules:

```text
PLACED
   ↓
CONFIRMED
   ↓
PROCESSING
   ↓
SHIPPED
   ↓
DELIVERED
```

An eligible order can also transition to `CANCELLED`.

Invalid status transitions are rejected using a predefined transition map. Conditional database updates help prevent conflicting concurrent status changes.

When an eligible order is cancelled, its product stock is restored within a transaction.

## Security and Data Validation

- Validate incoming request data before database operations.
- Validate MongoDB ObjectIds.
- Hash user passwords before storing them.
- Restrict admin-only operations using role-based authorization.
- Restrict customers to accessing their own orders.
- Use Mongoose schema validation and controlled field updates.
- Avoid exposing sensitive user information in API responses.

## Environment Variables

Create a `.env` file in the project root and configure the required environment variables.

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Use the actual environment variable names expected by the application. Never commit `.env` files or production secrets to GitHub.

## Running the Project Locally

**1. Clone the repository**

```bash
git clone <your-backend-repository-url>
```

**2. Navigate to the project**

```bash
cd pasumai-masala-be
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create the `.env` file with the required configuration.

**5. Start the server**

```bash
npm run dev
```

Use the development script configured in `package.json`.

## Future Enhancements

- Automated API and integration testing.
- Online payment integration using Razorpay.
- Product variant management.
- Advanced inventory reporting.
- Improved API documentation using Swagger / OpenAPI.
- Production deployment and monitoring.

---

**Project:** Pasumai Masala – Backend  
**Technology:** MERN Stack  
**Purpose:** E-commerce and inventory management backend.

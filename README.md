# Agro Services Platform - Master Documentation & Technical Specification

## 1. Project Abstract
Agro Services is a comprehensive web portal designed to revolutionize agricultural supply chains by directly connecting farmers with consumers and providing essential agrarian services. Built on the MERN stack (MongoDB, Express.js, React, Node.js), this platform supports multi-role interactions, farm management features, rural logistics, and an integrated e-commerce marketplace.

---

## 2. Technology Stack
- **Frontend**: React.js, Context API for state management, CSS for modern UI/UX
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ORM)
- **Mapping & Geolocation**: Mapbox integration for Farm Maps
- **Security**: bcryptjs for hashing, JWT for authentication

---

## 3. System Architecture Overview
The platform is a monolith Node.js/Express.js backend serving a React SPA frontend. 
- **Core Entities**: User (Farmers, Buyers, Logistics), Product (Marketplace), Machinery (Rentals), Order (Transactions and Logistics), Field (Geospatial boundaries).
- **Logistics Paradigm**: The system relies heavily on **District-based Logistical Hubs**. Deliveries are not point-to-point but routed through source and destination district hubs.

---

## 4. Role-Based Architecture
The system supports distinct user roles, each with a specialized dashboard and feature sets:

### 1. Farmer (`farmer`)
- Add and manage agricultural products for the marketplace.
- List heavy farming machinery for rental services.
- Map the geographical location of farms, crop types, and seasons to improve visibility.
- Track incoming orders and manage sales directly.

### 2. Consumer/Buyer (`buyer`)
- Browse the marketplace to purchase fresh produce directly from farmers.
- Rent agricultural machinery online.
- Check real-time weather forecasts to plan accordingly.
- View government agricultural schemes.
- Access the Farm Map with district/village/crop filtering to locate local farms.

### 3. Delivery Head (`delivery-head`) / Admin (`admin`)
- Manage multi-district delivery workflows.
- View orders that are "Ready for Pickup" or "At Hub".
- Assign specific orders to Delivery Partners for initial pickup and final delivery.

### 4. Delivery Partner (`delivery`)
- View a dedicated list of assigned pickups and final line deliveries.
- Complete pickups from farmers using a secure OTP mechanism.
- Complete deliveries to end consumers, again verified via OTP.
- Transport goods between district logistical hubs.

---

## 5. Core Features Matrix

### 🛒 Marketplace & E-commerce
Farmers can easily create product listings. Consumers can filter products, view details, add them to a cart, and proceed to checkout securely. Orders are tracked through stages (Pending, Shipped, Delivered).

### 🚜 Machinery Rentals
A dedicated section that enables under-utilized farm machinery to be rented out. Farmers can list tractors, harvesters, etc., with pricing matrices (per hour/day).

### 🗺️ Dynamic Farm Mapping
A crucial analytical feature providing a bird's-eye view of farming activities:
- **Cascading Filters**: Narrow down farm visibility using connected filters: *District > Village/City > Crop > Season > Land Size*.
- **Map Focus**: The map viewport dynamically reframes to focus on the geolocated farm fields resulting from a filter.

### 📦 Seamless Multi-District Logistics
An advanced delivery chain logic handling movement strictly based on the user's registered District.
- **Source to Hub**: Delivery partner picks up the product from the farmer's location and deposits it to the source district hub.
- **Inter-District Transit**: Admins can coordinate cross-district logistics.
- **Hub to Destination**: Another registered delivery partner handles final mile delivery from the destination hub to the buyer's local address.
- **OTP Verification**: Eliminates manual tracking errors with forced OTP exchanges for both receiving from farmers and handing off to buyers.

---

## 6. Database Schemas & Data Modeling

### 6.1 User (`models/User.js`)
Handles auth and role-based permissions.
- `role`: Enum `['farmer', 'buyer', 'admin', 'delivery', 'delivery-head']`. Defaults to `'buyer'`.
- `district`: CRITICAL field for logistics mapping. Determines which delivery hub the user belongs to.
- `otp` / `otpExpires`: Used for password resets or verifications.

### 6.2 Order (`models/Order.js`) [CRITICAL FOR LOGISTICS]
The most complex schema handling transactional state and delivery tracking.
- `shippingAddress.district`: Target district for the delivery hub calculation.
- `sourceHub`: String. The district of the Farmer.
- `destHub`: String. The district of the Buyer.
- `deliveryPerson`: ObjectId (ref: User) - Currently assigned individual handling the immediate leg of the journey.
- `pickupOtp` & `deliveryOtp`: Randomly generated strings acting as escrow passwords between Farmer -> Delivery Partner, and Delivery Partner -> Buyer.
- **State Fields**:
  - `deliveryStatus`: Basic UI status (`Pending`, `Ready`, `Shipped`, `Out for Delivery`, `Delivered`).
  - `logisticsStatus`: The underlying granular state machine (Detailed in Section 7).

### 6.3 Product (`models/Product.js`)
Marketplace entities posted by Farmers.
- Linked to `farmer` (ObjectId -> User).
- `location.district`: Replicates farmer's district to index searches.
- `unit`: Quantity specification (e.g., kg, ton, piece).

### 6.4 Field (`models/Field.js`)
Powers the Farm Map spatial mapping functionality.
- `boundary`: Array of `[lat, lng]` coordinate tuples drawing a polygon on Mapbox/Leaflet.
- `crop.season`: `['Kharif (Monsoon)', 'Rabi (Winter)', 'Zaid (Summer)', 'All-Year']`.
- `crop.stage`: Tracking physical growth (`Sowing`, `Vegetative`, `Flowering`, `Harvesting`, `Post-Harvest`).

### 6.5 Delivery Partner (`models/DeliveryPartner.js`)
Metadata for logistics staff.
- `userId`: ObjectId linking to auth `User` (role = 'delivery').
- `district`: The hub this partner operates within.
- `vehicleType`: `['Bike', 'Van', 'Truck', 'Auto']`.
- `currentDeliveries`: Int to track workload.

---

## 7. Order Logistics State Machine
The platform moves items through a strict multi-district logistical chain. Any logic for order updates MUST respect this state machine flow for `logisticsStatus`:

1.  **`Pending`**: Order created. Payment verified.
2.  **`ReadyForPickup`**: Triggered by the Farmer when the harvest/product is packed.
3.  **`AssignedToPickup`**: Triggered by the Source District `delivery-head`. Assigns a local `delivery` partner.
4.  **`PickedUp`**: Triggered by Delivery Partner. *Requires entering the `pickupOtp`* provided by the Farmer.
5.  **`AtSourceHub`**: Dropped off at the Farmer's district hub.
6.  **`InTransit`**: Moving between `sourceHub` and `destHub` (Usually managed by Admins).
7.  **`AtDestHub`**: Arrived at the Buyer's district hub.
8.  **`OutForDelivery`**: Target District `delivery-head` assigns a local delivery partner.
9.  **`Delivered`**: Delivery Partner hands over. *Requires entering the `deliveryOtp`* provided by the Buyer.

---

## 8. Frontend Architecture (`frontend/src`)

### Routing (`App.jsx`)
Protected routing enforces Role-Based Access Control using the `<ProtectedRoute />` wrapper.
- **Public**: `/login`, `/register`, `/forgot-password`, `/reset-password`
- **Buyer/Consumer (`role="buyer"`)**:
  - `/consumer-dashboard`: Root portal.
  - E-commerce: `/products`, `/products/:id`, `/cart`, `/order`, `/my-orders`.
  - Tools: `/weather`, `/map`, `/schemes`, `/machinery-rentals`.
- **Farmer (`role="farmer"`)**:
  - `/dashboard`: Manage listings, process incoming orders.
  - `/add-product`, `/add-machinery`.
- **Delivery & Delivery-Head (`role="delivery" | "delivery-head"`)**:
  - `/delivery/dashboard`: The unified logistics command center.
- **Admin (`role="admin"`)**:
  - `/admin`: Master override dashboard.

### Complex Frontend Components
- **`FarmMap.jsx`**: High complexity component handling cascaded filtering (District -> Village -> Crop -> Season -> Size) leading into a Map viewport "fly-to" logic using Geolocation fallbacks.
- **`HeadDeliveryDashboard.jsx`**: Handles assigning delivery drivers, checking hub states, restricting views based on the logged-in User's own `district`.

---

## 9. Security & Auth Flow
- JWT tokens are stored locally (context/localStorage).
- Middleware routes check `req.headers.authorization`.
- Role verification happens both on the frontend (`ProtectedRoute.jsx`) and backend logic controllers (i.e. Delivery-Head can only assign orders whose source or dest hub matches their own district).

---

## 10. AI Development Instructions
When modifying this codebase:
1.  **Do not break the OTP chain**: Any function circumventing OTP verification for logistics will break security protocols.
2.  **District Matching**: Always ensure queries for Delivery Partners or Delivery Heads filter by `district` to prevent cross-hub assignment errors.
3.  **Map Boundaries**: The `Field` coordinates must be closed polygons (last coordinate equals first) if converting to strictly GeoJSON standards in the future.

---

## 11. Future Enhancements Roadmap
- Integrated payment gateways (e.g., Stripe or Razorpay) to complete automated escrow for high-volume transactions.
- Web-socket integration for real-time delivery GPS tracking instead of static states.
- Enhanced analytics dashboard for Administrators to monitor regional transaction density and gross volumes.

# ShopCart - MERN Stack E-commerce Application

A full-stack e-commerce shopping cart application built with MongoDB, Express.js, React.js, and Node.js.

## Features

### 🛒 Shopping Cart
- Add/remove items from cart
- Update item quantities
- Real-time cart updates
- Cart persistence across sessions

### 🔐 Authentication
- User registration and login
- Google OAuth integration
- JWT-based authentication
- Session management

### 🛍️ Product Management
- Product catalog browsing
- Product categories
- Product search and filtering
- Product details and images

### 📦 Order Management
- Multi-step checkout process
- Order placement and tracking
- Order history
- Payment integration ready

### 👤 User Management
- User profiles
- Address management
- Order history

## Tech Stack

### Frontend
- **React.js** - UI framework
- **Vite** - Build tool and development server
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **React Hot Toast** - Notifications
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Passport.js** - Authentication middleware
- **bcryptjs** - Password hashing
- **Multer** - File upload handling

## Installation and Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB installation
- Google OAuth credentials (for Google login)

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure your `.env` file with the following variables:
   ```bash
   # Server Configuration
   PORT=5000
   
   # Database
   MONGODB_URI=your_mongodb_connection_string
   
   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_complex
   JWT_EXPIRES_IN=7d
   
   # Google OAuth Configuration (Optional)
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
   
   # Client URL
   CLIENT_URL=http://localhost:5173
   
   # Session Secret
   SESSION_SECRET=your_session_secret_here
   ```

5. Start the backend server:
   ```bash
   npm start
   ```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend application will run on `http://localhost:5173`

## Environment Variables

### Required
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT token generation

### Optional
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `PORT` - Server port (default: 5000)
- `CLIENT_URL` - Frontend URL for CORS and redirects
- `SESSION_SECRET` - Session secret for Passport.js

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `GET /api/auth/google` - Google OAuth login
- `GET /api/auth/google/callback` - Google OAuth callback

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item quantity
- `DELETE /api/cart/remove/:productId` - Remove item from cart
- `DELETE /api/cart/clear` - Clear entire cart

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order by ID

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized JavaScript origins:
   - `http://localhost:5173`
   - `http://localhost:5174`
6. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback`
7. Copy Client ID and Client Secret to your `.env` file

## Database Setup

### MongoDB Atlas (Recommended)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Create database user
4. Get connection string
5. Add connection string to `.env` file

### Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use local connection string: `mongodb://localhost:27017/shopcart`

## Deployment

### Frontend (Vercel/Netlify)
1. Build the frontend:
   ```bash
   cd client
   npm run build
   ```
2. Deploy the `dist` folder to your hosting platform

### Backend (Heroku/Railway)
1. Set environment variables on your hosting platform
2. Deploy the `server` directory
3. Update `CLIENT_URL` in production environment

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Security Notes

- Keep your `.env` file secure and never commit it to version control
- Use strong JWT secrets in production
- Enable HTTPS in production
- Regularly update dependencies
- Validate and sanitize all user inputs

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.

## Acknowledgments

- React.js team for the amazing frontend framework
- Express.js for the robust backend framework
- MongoDB for the flexible database solution
- All the open-source contributors who made this project possible

---

**Note**: This is a learning project. For production use, additional security measures, testing, and optimization should be implemented.
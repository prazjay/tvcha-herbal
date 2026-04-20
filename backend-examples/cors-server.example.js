/**
 * CORS setup for Tvacha Herbal backend (Express).
 * Allow Website (localhost:3000) and Admin (192.168.56.1:5001) origins.
 *
 * Usage: const cors = require('cors'); app.use(cors(corsOptions));
 */

const cors = require('cors')

const ALLOWED_ORIGINS = [
  'http://localhost:3000',      // Website (local)
  'http://127.0.0.1:3000',
  'http://192.168.56.1:5001',   // Admin panel
  'http://localhost:5001',
]

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}

module.exports = cors(corsOptions)

// Alternative: allow all (dev only)
// app.use(cors({ origin: true, credentials: true }))

/**
 * Backend endpoint example: Image upload for hero posters (and general use).
 * Express + Multer. Saves files to /uploads/hero-posters (or a folder you configure).
 *
 * 1. Install: npm install multer
 * 2. Mount this router (e.g. app.use('/api/upload', uploadRouter))
 * 3. Ensure uploads directory exists and is writable.
 * 4. Serve static files: app.use('/uploads', express.static('uploads')) so returned URLs work.
 */

const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

const router = express.Router()

// Config
const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'hero-posters')
const MAX_SIZE = 8 * 1024 * 1024 // 8MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Ensure directory exists
try {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
} catch (e) {
  console.warn('Could not create upload dir:', e.message)
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = (file.mimetype === 'image/jpeg' ? '.jpg' : file.mimetype === 'image/png' ? '.png' : '.webp')
    const name = `hero-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`
    cb(null, name)
  },
})

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Only JPG, PNG and WebP are allowed.'), false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE },
})

// POST /api/upload/image — single file, field name "image"
router.post('/image', (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ success: false, message: 'File too large. Max 8MB.' })
      }
      return res.status(400).json({ success: false, message: err.message || 'Upload failed' })
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided. Use field name "image".' })
    }
    // Return URL: adjust origin if you use a CDN or different host
    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 4001}`
    const url = `${baseUrl}/uploads/hero-posters/${req.file.filename}`
    res.json({ success: true, url })
  })
})

module.exports = router

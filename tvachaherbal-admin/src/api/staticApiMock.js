/**
 * In-browser admin API for college static demo (REACT_APP_STATIC_SITE=true).
 * Persists products, hero posters, and orders in localStorage.
 * Login: admin@demo.local / demo1234
 */

const STORAGE_KEY = 'tvacha_admin_static_v1'

const DEMO_EMAIL = 'admin@demo.local'
const DEMO_PASSWORD = 'demo1234'

function nowIso() {
  return new Date().toISOString()
}

function initialState() {
  const t = nowIso()
  const products = [
    {
      _id: 'static-p1',
      title: 'Neem & Tulsi Face Wash',
      description: 'Herbal face wash with neem and tulsi.',
      brand: 'Tvacha Herbal',
      category: 'Face Care',
      price: 349,
      discountPrice: 299,
      stock: 120,
      images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop'],
      tags: ['cleanser', 'herbal'],
      ratings: 4.6,
      reviews: [],
      createdBy: null,
      createdAt: t,
      updatedAt: t,
    },
    {
      _id: 'static-p2',
      title: 'Rose & Aloe Hydrating Gel',
      description: 'Lightweight gel moisturizer.',
      brand: 'Tvacha Herbal',
      category: 'Moisturizers',
      price: 499,
      discountPrice: null,
      stock: 45,
      images: ['https://images.unsplash.com/photo-1608248597279-f99d160bfe2c?w=800&h=800&fit=crop'],
      tags: ['hydrating'],
      ratings: 4.4,
      reviews: [],
      createdBy: null,
      createdAt: t,
      updatedAt: t,
    },
    {
      _id: 'static-p3',
      title: 'Turmeric Brightening Serum',
      description: 'Serum with turmeric extracts.',
      brand: 'Tvacha Herbal',
      category: 'Serums',
      price: 799,
      discountPrice: 649,
      stock: 8,
      images: ['https://images.unsplash.com/photo-1617897903246-719242758050?w=800&h=800&fit=crop'],
      tags: ['brightening'],
      ratings: 4.8,
      reviews: [],
      createdBy: null,
      createdAt: t,
      updatedAt: t,
    },
  ]
  const posters = [
    {
      _id: 'hp-1',
      image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=1200&h=675&fit=crop',
      linkedProductId: 'static-p1',
      title: 'Natural skincare',
      cta: 'Shop',
      active: true,
      order: 0,
    },
    {
      _id: 'hp-2',
      image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024e?w=1200&h=675&fit=crop',
      linkedProductId: 'static-p2',
      title: 'Herbal glow',
      cta: 'Explore',
      active: true,
      order: 1,
    },
  ]
  const user = {
    _id: 'u-demo-1',
    name: 'Sample Customer',
    email: 'customer@example.com',
    createdAt: t,
    updatedAt: t,
  }
  const orders = [
    {
      _id: 'ord_seed_1',
      user,
      products: [{ product: products[0], quantity: 2, price: 299 }],
      totalAmount: 598,
      shippingAddress: { street: '1 MG Road', city: 'Bengaluru', state: 'KA', zip: '560001', country: 'India' },
      paymentStatus: 'paid',
      orderStatus: 'Pending',
      paymentMethod: 'cod',
      createdAt: t,
      updatedAt: t,
    },
    {
      _id: 'ord_seed_2',
      user,
      products: [{ product: products[1], quantity: 1, price: 499 }],
      totalAmount: 499,
      shippingAddress: { street: '22 Park Street', city: 'Kolkata', state: 'WB', zip: '700016', country: 'India' },
      paymentStatus: 'paid',
      orderStatus: 'Delivered',
      paymentMethod: 'upi',
      createdAt: t,
      updatedAt: t,
    },
    {
      _id: 'ord_seed_3',
      user,
      products: [{ product: products[2], quantity: 1, price: 649 }],
      totalAmount: 649,
      shippingAddress: { street: '9 Brigade Road', city: 'Bengaluru', state: 'KA', zip: '560025', country: 'India' },
      paymentStatus: 'paid',
      orderStatus: 'Shipped',
      paymentMethod: 'cod',
      createdAt: t,
      updatedAt: t,
    },
  ]
  return { products, posters, orders }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const s = initialState()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
      return s
    }
    return JSON.parse(raw)
  } catch {
    const s = initialState()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
    return s
  }
}

function saveState(s) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
}

function splitPath(p) {
  const s = (p && p.startsWith('/')) ? p : `/${p || ''}`
  const i = s.indexOf('?')
  if (i === -1) return { pathname: s, qs: new URLSearchParams() }
  return { pathname: s.slice(0, i), qs: new URLSearchParams(s.slice(i + 1)) }
}

function paginateOrders(list, page, limit, statusFilter) {
  let filtered = list
  if (statusFilter) {
    filtered = list.filter((o) => String(o.orderStatus) === statusFilter)
  }
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const pg = Math.min(Math.max(1, page), totalPages)
  const start = (pg - 1) * limit
  const orders = filtered.slice(start, start + limit)
  return { orders, pagination: { page: pg, limit, total, totalPages } }
}

function handleProductsGet(pathname, qs) {
  const state = loadState()
  const limit = Number(qs.get('limit') || '12')
  const page = Number(qs.get('page') || '1')
  const total = state.products.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const pg = Math.min(Math.max(1, page), totalPages)
  const start = (pg - 1) * limit
  const products = state.products.slice(start, start + limit)
  return { products, pagination: { page: pg, limit, total, totalPages } }
}

function handleOrdersGet(pathname, qs) {
  const state = loadState()
  const page = Number(qs.get('page') || '1')
  const limit = Number(qs.get('limit') || '20')
  const status = qs.get('status') || ''
  return paginateOrders(state.orders, page, limit, status)
}

const api = {
  get(p) {
    const { pathname, qs } = splitPath(p)
    const state = loadState()

    if (pathname === '/admin/hero-posters') {
      return Promise.resolve({ posters: state.posters })
    }
    const heroOne = /^\/admin\/hero-posters\/([^/]+)$/.exec(pathname)
    if (heroOne) {
      const poster = state.posters.find((x) => x._id === heroOne[1])
      if (!poster) return Promise.reject(new Error('Not found'))
      return Promise.resolve(poster)
    }

    if (pathname === '/products') {
      return Promise.resolve(handleProductsGet(pathname, qs))
    }
    const productOne = /^\/products\/([^/]+)$/.exec(pathname)
    if (productOne) {
      if (productOne[1] === 'create') {
        return Promise.reject(new Error('Not found'))
      }
      const pr = state.products.find((x) => x._id === productOne[1])
      if (!pr) return Promise.reject(new Error('Not found'))
      return Promise.resolve(pr)
    }

    if (pathname === '/admin/orders') {
      return Promise.resolve(handleOrdersGet(pathname, qs))
    }

    return Promise.reject(new Error(`Static demo: unsupported GET ${pathname}`))
  },

  post(p, body) {
    const { pathname } = splitPath(p)
    const state = loadState()

    if (pathname === '/auth/login') {
      const email = String(body?.email || '').toLowerCase().trim()
      const password = String(body?.password || '')
      if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
        return Promise.resolve({
          token: 'static-admin-token',
          admin: {
            _id: 'admin-static',
            firstName: 'Demo',
            lastName: 'Admin',
            email: DEMO_EMAIL,
            status: 'active',
            createdAt: nowIso(),
            updatedAt: nowIso(),
          },
        })
      }
      return Promise.reject(new Error('Invalid email or password'))
    }

    if (pathname === '/products/create') {
      const id = `static-p${Date.now()}`
      const pr = {
        _id: id,
        title: body.title,
        description: body.description || '',
        brand: body.brand || 'Tvacha Herbal',
        category: body.category,
        price: Number(body.price) || 0,
        discountPrice: body.discountPrice != null ? Number(body.discountPrice) : null,
        stock: Number(body.stock) || 0,
        images: Array.isArray(body.images) ? body.images : [],
        tags: body.tags || [],
        ratings: 0,
        reviews: [],
        createdBy: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }
      state.products.push(pr)
      saveState(state)
      return Promise.resolve({ success: true, data: pr })
    }

    if (pathname === '/admin/hero-posters') {
      const id = `hp-${Date.now()}`
      const poster = {
        _id: id,
        image: body.image || '',
        linkedProductId: body.linkedProductId || null,
        title: body.title || '',
        cta: body.cta || '',
        active: body.active !== false,
        order: state.posters.length,
      }
      state.posters.push(poster)
      saveState(state)
      return Promise.resolve({ success: true, data: poster })
    }

    return Promise.reject(new Error(`Static demo: unsupported POST ${pathname}`))
  },

  put(p, body) {
    const { pathname } = splitPath(p)
    const state = loadState()

    const prodPut = /^\/products\/([^/]+)$/.exec(pathname)
    if (prodPut) {
      const i = state.products.findIndex((x) => x._id === prodPut[1])
      if (i === -1) return Promise.reject(new Error('Not found'))
      const cur = state.products[i]
      state.products[i] = {
        ...cur,
        ...body,
        _id: cur._id,
        updatedAt: nowIso(),
      }
      saveState(state)
      return Promise.resolve({ success: true, data: state.products[i] })
    }

    const heroPut = /^\/admin\/hero-posters\/([^/]+)$/.exec(pathname)
    if (heroPut) {
      const i = state.posters.findIndex((x) => x._id === heroPut[1])
      if (i === -1) return Promise.reject(new Error('Not found'))
      state.posters[i] = { ...state.posters[i], ...body, _id: state.posters[i]._id }
      saveState(state)
      return Promise.resolve({ success: true, data: state.posters[i] })
    }

    const ordStatus = /^\/admin\/orders\/([^/]+)\/status$/.exec(pathname)
    if (ordStatus) {
      const i = state.orders.findIndex((x) => x._id === ordStatus[1])
      if (i === -1) return Promise.reject(new Error('Not found'))
      state.orders[i] = {
        ...state.orders[i],
        orderStatus: body.orderStatus,
        updatedAt: nowIso(),
      }
      saveState(state)
      return Promise.resolve({ success: true, data: state.orders[i] })
    }

    return Promise.reject(new Error(`Static demo: unsupported PUT ${pathname}`))
  },

  delete(p) {
    const { pathname } = splitPath(p)
    const state = loadState()

    const prodDel = /^\/products\/([^/]+)$/.exec(pathname)
    if (prodDel) {
      state.products = state.products.filter((x) => x._id !== prodDel[1])
      saveState(state)
      return Promise.resolve({ success: true })
    }

    const heroDel = /^\/admin\/hero-posters\/([^/]+)$/.exec(pathname)
    if (heroDel) {
      state.posters = state.posters.filter((x) => x._id !== heroDel[1])
      saveState(state)
      return Promise.resolve({ success: true })
    }

    return Promise.reject(new Error(`Static demo: unsupported DELETE ${pathname}`))
  },
}

export async function uploadImage(formData) {
  const file = formData.get('image') || formData.get('file')
  if (!file || typeof file.arrayBuffer !== 'function') {
    return { url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=1200&h=675&fit=crop' }
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve({ url: reader.result })
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

export const getOrders = (page = 1, limit = 20) =>
  api.get(`/admin/orders?page=${page}&limit=${limit}`)
export const getHeroPosters = () => api.get('/admin/hero-posters')
export const getProducts = (limit = 100) => api.get(`/products?limit=${limit}`)

export default api
export { api }

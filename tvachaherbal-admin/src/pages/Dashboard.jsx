import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Package, ShoppingCart, Plus, ArrowRight, TrendingUp, Clock, CheckCircle, BarChart3 } from 'lucide-react'
import { api } from '../lib/api'

function formatCurrency(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n ?? 0)
}

export default function Dashboard() {
  const [testingBackend, setTestingBackend] = useState(false)

  const testBackend = () => {
    if (process.env.REACT_APP_STATIC_SITE === 'true') {
      toast.success('Static demo mode — there is no live backend; data is stored in this browser only.')
      return
    }
    setTestingBackend(true)
    fetch(`${process.env.REACT_APP_BACKEND_URL || 'http://192.168.29.205:4001'}/api/admin/orders?limit=1`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('tvacha-admin-token') || ''}` },
    })
      .then((r) => {
        if (r.ok) toast.success(`Backend OK (${r.status})`)
        else toast.error(`Backend returned ${r.status}`)
      })
      .catch((e) => toast.error('Backend: ' + (e.message || 'Network error')))
      .finally(() => setTestingBackend(false))
  }
  const { data: productsData } = useQuery({
    queryKey: ['admin-products-count'],
    queryFn: () => api.get('/products?limit=1').then((r) => r.data || r),
  })

  const { data: ordersData } = useQuery({
    queryKey: ['admin-orders-count'],
    queryFn: () => api.get('/admin/orders?limit=1').then((r) => r.data || r),
  })

  const { data: pendingData } = useQuery({
    queryKey: ['admin-orders-pending'],
    queryFn: () => api.get('/admin/orders?limit=1&status=Pending').then((r) => r.data || r),
  })

  const { data: deliveredData } = useQuery({
    queryKey: ['admin-orders-delivered'],
    queryFn: () => api.get('/admin/orders?limit=1&status=Delivered').then((r) => r.data || r),
  })

  const { data: recentOrdersData } = useQuery({
    queryKey: ['admin-orders-recent'],
    queryFn: () => api.get('/admin/orders?limit=50').then((r) => r.data || r),
  })

  const productCount = productsData?.pagination?.total ?? 0
  const orderCount = ordersData?.pagination?.total ?? 0
  const pendingCount = pendingData?.pagination?.total ?? 0
  const deliveredCount = deliveredData?.pagination?.total ?? 0
  const recentOrders = (recentOrdersData?.orders ?? []).sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  )
  const totalRevenue = recentOrders.reduce((sum, o) => sum + (o.totalAmount ?? 0), 0)
  const lastFiveOrders = recentOrders.slice(0, 5)

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
        <h1 style={{ margin: 0 }}>Dashboard</h1>
        <button
          type="button"
          onClick={testBackend}
          disabled={testingBackend}
          style={{
            padding: '0.5rem 1rem',
            fontSize: '0.875rem',
            border: '1px solid var(--admin-sage-border)',
            borderRadius: '0.5rem',
            background: 'var(--admin-sage-soft)',
            color: 'var(--admin-sage)',
            cursor: testingBackend ? 'wait' : 'pointer',
          }}
        >
          {testingBackend ? 'Testing…' : '🧪 Test Backend'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1.75rem' }}>
        <div className="admin-section-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--admin-sage-soft)', color: 'var(--admin-sage)' }}>
            <Package size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)' }}>Products</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--admin-text)' }}>{productCount}</p>
          </div>
        </div>
        <div className="admin-section-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(201, 162, 39, 0.15)', color: 'var(--admin-warning)' }}>
            <ShoppingCart size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)' }}>Orders</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--admin-text)' }}>{orderCount}</p>
          </div>
        </div>
        <div className="admin-section-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(45, 106, 79, 0.15)', color: 'var(--admin-success)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)' }}>Revenue (last 50 orders)</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--admin-text)' }}>{formatCurrency(totalRevenue)}</p>
          </div>
        </div>
        <div className="admin-section-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(201, 162, 39, 0.12)', color: 'var(--admin-warning)' }}>
            <Clock size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)' }}>Pending</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--admin-text)' }}>{pendingCount}</p>
          </div>
        </div>
        <div className="admin-section-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--admin-sage-soft)', color: 'var(--admin-sage)' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)' }}>Delivered</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--admin-text)' }}>{deliveredCount}</p>
          </div>
        </div>
      </div>

      <div className="admin-section-card" style={{ marginTop: '2rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <BarChart3 size={22} /> Analytics
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginBottom: '0.5rem' }}>Order status breakdown</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', background: 'rgba(201, 162, 39, 0.08)', borderRadius: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem' }}>Pending</span>
                <span style={{ fontWeight: 600, color: 'var(--admin-text)' }}>{pendingCount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', background: 'var(--admin-sage-soft)', borderRadius: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem' }}>Delivered</span>
                <span style={{ fontWeight: 600, color: 'var(--admin-text)' }}>{deliveredCount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', background: 'rgba(45, 90, 74, 0.06)', borderRadius: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem' }}>Other (Processing, Shipped)</span>
                <span style={{ fontWeight: 600, color: 'var(--admin-text)' }}>{orderCount - pendingCount - deliveredCount}</span>
              </div>
            </div>
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginBottom: '0.5rem' }}>Recent orders</p>
            {lastFiveOrders.length === 0 ? (
              <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)' }}>No orders yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {lastFiveOrders.map((o) => (
                  <Link
                    key={o._id}
                    to="/orders"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(45, 90, 74, 0.04)',
                      borderRadius: '0.5rem',
                      textDecoration: 'none',
                      color: 'var(--admin-text)',
                      fontSize: '0.875rem',
                    }}
                  >
                    <span>#{o._id?.slice(-8) || 'N/A'}</span>
                    <span style={{ fontWeight: 600 }}>{formatCurrency(o.totalAmount)}</span>
                  </Link>
                ))}
                <Link to="/orders" style={{ fontSize: '0.875rem', color: 'var(--admin-sage)', fontWeight: 500, marginTop: '0.25rem' }}>
                  View all orders →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-section-card" style={{ marginTop: '2rem' }}>
        <h2>Quick Actions</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem' }}>
          <Link to="/products/new" className="admin-btn-create">
            <Plus size={20} /> Add Product
          </Link>
          <Link to="/products" className="admin-btn-primary">
            View Products <ArrowRight size={18} />
          </Link>
          <Link to="/orders" className="admin-btn-primary">
            View Orders <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </>
  )
}

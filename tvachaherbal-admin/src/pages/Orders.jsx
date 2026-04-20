import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Package, FileDown } from 'lucide-react'
import { api } from '../lib/api'
import { exportToCSV, exportToPDF } from '../lib/exportUtils'

const STATUS_OPTIONS = ['Pending', 'Shipped', 'Delivered', 'Cancelled']

export default function Orders() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const queryClient = useQueryClient()

  const params = new URLSearchParams({ page: String(page), limit: '20' })
  if (statusFilter) params.set('status', statusFilter)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, statusFilter],
    queryFn: () => api.get(`/admin/orders?${params}`).then((r) => r.data || r),
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, orderStatus }) => api.put(`/admin/orders/${id}/status`, { orderStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-orders'])
      toast.success('Order status updated')
    },
    onError: (err) => toast.error(err.message),
  })

  const orders = data?.orders ?? []
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, total: 0 }

  const orderColumns = [
    { header: 'Order ID', dataKey: 'orderId' },
    { header: 'Customer', dataKey: 'customer' },
    { header: 'Email', dataKey: 'email' },
    { header: 'Date', dataKey: 'date' },
    { header: 'Total (₹)', dataKey: 'total' },
    { header: 'Status', dataKey: 'status' },
  ]

  const flattenOrdersForExport = (list) =>
    list.map((o) => {
      const p = o.products || []
      const items = p.map((it) => {
        const title = typeof it.product === 'object' ? it.product?.title ?? it.product?.name : 'Product'
        return `${title} × ${it.quantity}`
      }).join('; ')
      return {
        orderId: o._id?.slice(-8) ?? '',
        customer: o.user?.name ?? o.user?.email ?? '',
        email: o.user?.email ?? '',
        date: o.createdAt ? new Date(o.createdAt).toLocaleString() : '',
        total: o.totalAmount ?? 0,
        status: o.orderStatus ?? '',
        items,
      }
    })

  const handleExportCSV = () => {
    const rows = flattenOrdersForExport(orders).map((r) => ({
      ...r,
      items: r.items,
    }))
    exportToCSV(rows, `orders-${new Date().toISOString().slice(0, 10)}.csv`, ['orderId', 'customer', 'email', 'date', 'total', 'status', 'items'])
    toast.success('Orders exported as CSV')
  }

  const handleExportPDF = () => {
    const rows = flattenOrdersForExport(orders).map(({ items, ...r }) => r)
    exportToPDF(rows, `orders-${new Date().toISOString().slice(0, 10)}.pdf`, 'Tvacha Herbal — Orders', orderColumns)
    toast.success('Orders exported as PDF')
  }

  const getStatusStyle = (status) => {
    if (status === 'Delivered') return { background: 'var(--admin-sage-soft)', color: 'var(--admin-sage)' }
    if (status === 'Cancelled') return { background: 'rgba(185, 28, 28, 0.1)', color: 'var(--admin-error)' }
    return { background: 'rgba(201, 162, 39, 0.15)', color: 'var(--admin-warning)' }
  }

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
        <h1>Orders</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {orders.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={handleExportCSV}
                className="admin-btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
              >
                <FileDown size={18} /> Export CSV
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="admin-btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
              >
                <FileDown size={18} /> Export PDF
              </button>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)' }}>Filter:</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            className="admin-product-form__select"
            style={{ padding: '0.5rem 1rem', width: 'auto' }}
          >
            <option value="">All</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="admin-section-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ height: '6rem', background: 'rgba(45, 90, 74, 0.08)', borderRadius: '0.5rem' }} />
            ))}
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="admin-empty-state">
          <Package size={48} style={{ margin: '0 auto 1rem', color: 'var(--admin-sage-soft)' }} />
          <p className="admin-empty-state-msg">No orders yet.</p>
        </div>
      ) : (
        <div>
          {orders.map((order) => (
            <div key={order._id} className="admin-order-card">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <p style={{ fontWeight: 500, color: 'var(--admin-text)' }}>
                    Order #{order._id?.slice(-8) || 'N/A'}
                  </p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginTop: '0.25rem' }}>
                    {order.user?.name ?? order.user?.email ?? 'Customer'} • {order.user?.email}
                  </p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', marginTop: '0.125rem' }}>
                    {new Date(order.createdAt).toLocaleString()} • ₹{order.totalAmount?.toLocaleString()}
                  </p>
                  {order.shippingAddress && (
                    <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
                      {order.shippingAddress?.zip}, {order.shippingAddress?.country}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => {
                      const v = e.target.value
                      if (v) updateStatusMutation.mutate({ id: order._id, orderStatus: v })
                    }}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      ...getStatusStyle(order.orderStatus),
                    }}
                  >
                    {order.orderStatus}
                  </span>
                </div>
              </div>
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--admin-sage-border)' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--admin-text)', marginBottom: '0.5rem' }}>Items:</p>
                <ul style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', listStyle: 'none', padding: 0, margin: 0 }}>
                  {order.products?.map((item, i) => {
                    const p = item.product
                    const title = typeof p === 'object' ? p?.title ?? p?.name : 'Product'
                    return (
                      <li key={i} style={{ marginBottom: '0.25rem' }}>
                        {title} × {item.quantity} — ₹{item.price?.toLocaleString()}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          ))}

          {pagination.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '2rem' }}>
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="admin-product-form__btn--cancel"
                style={{ opacity: page <= 1 ? 0.5 : 1 }}
              >
                Previous
              </button>
              <span style={{ padding: '0 1rem', fontSize: '0.875rem' }}>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pagination.totalPages}
                className="admin-product-form__btn--cancel"
                style={{ opacity: page >= pagination.totalPages ? 0.5 : 1 }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </>
  )
}

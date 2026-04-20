import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, FileDown } from 'lucide-react'
import { api } from '../lib/api'
import { exportToCSV, exportToPDF } from '../lib/exportUtils'

export default function Products() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => api.get('/products?limit=100').then((r) => r.data || r),
  })

  const products = data?.products ?? []

  const productColumns = [
    { header: 'Title', dataKey: 'title' },
    { header: 'Brand', dataKey: 'brand' },
    { header: 'Category', dataKey: 'category' },
    { header: 'Price (₹)', dataKey: 'price' },
    { header: 'Discount (₹)', dataKey: 'discountPrice' },
    { header: 'Stock', dataKey: 'stock' },
  ]

  const handleExportCSV = () => {
    const rows = products.map((p) => ({
      title: p.title ?? p.name ?? '',
      brand: p.brand ?? '',
      category: p.category ?? '',
      price: p.price ?? '',
      discountPrice: p.discountPrice ?? '',
      stock: p.stock ?? '',
      description: (p.description ?? '').slice(0, 100),
    }))
    exportToCSV(rows, `products-${new Date().toISOString().slice(0, 10)}.csv`, ['title', 'brand', 'category', 'price', 'discountPrice', 'stock', 'description'])
    toast.success('Products exported as CSV')
  }

  const handleExportPDF = () => {
    const rows = products.map((p) => ({
      title: p.title ?? p.name ?? '',
      brand: p.brand ?? '',
      category: p.category ?? '',
      price: p.price ?? '',
      discountPrice: p.discountPrice ?? '',
      stock: p.stock ?? '',
    }))
    exportToPDF(rows, `products-${new Date().toISOString().slice(0, 10)}.pdf`, 'Tvacha Herbal — Products', productColumns)
    toast.success('Products exported as PDF')
  }

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-products'])
      toast.success('Product deleted')
    },
    onError: (err) => toast.error(err.message),
  })

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
        <h1>Products</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {products.length > 0 && (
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
          <Link to="/products/new" className="admin-btn-create">
            <Plus size={20} /> Add Product
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="admin-section-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} style={{ height: '4rem', background: 'rgba(45, 90, 74, 0.08)', borderRadius: '0.5rem' }} />
            ))}
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="admin-empty-state">
          <p className="admin-empty-state-msg">No products yet.</p>
          <Link to="/products/new" className="admin-btn-create">
            Add First Product
          </Link>
        </div>
      ) : (
        <div className="admin-table-card">
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <img
                        src={p.images?.[0] ?? p.image ?? '/placeholder-product.svg'}
                        alt=""
                        style={{ width: '3rem', height: '3rem', objectFit: 'cover', borderRadius: '0.5rem' }}
                      />
                    </td>
                    <td style={{ fontWeight: 500 }}>{p.title ?? p.name}</td>
                    <td>
                      ₹{(p.discountPrice ?? p.price)?.toLocaleString()}
                      {p.discountPrice && (
                        <span style={{ color: 'var(--admin-text-muted)', textDecoration: 'line-through', fontSize: '0.875rem', marginLeft: '0.25rem' }}>
                          ₹{p.price?.toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td style={{ color: 'var(--admin-text-muted)' }}>{p.category || '—'}</td>
                    <td>{p.stock ?? '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <Link
                        to={`/products/${p._id}`}
                        style={{ padding: '0.5rem', display: 'inline-flex', color: 'var(--admin-sage)' }}
                        aria-label="Edit"
                      >
                        <Pencil size={18} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Delete this product?')) deleteMutation.mutate(p._id)
                        }}
                        style={{ padding: '0.5rem', display: 'inline-flex', color: 'var(--admin-error)', background: 'none', border: 'none', cursor: 'pointer' }}
                        aria-label="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}

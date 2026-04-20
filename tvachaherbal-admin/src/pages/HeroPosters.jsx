import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Image, Plus, Pencil, Trash2 } from 'lucide-react'
import { api } from '../lib/api'

const MAX_POSTERS = 3

function unwrap(data) {
  if (Array.isArray(data)) return data
  return data?.posters ?? data?.data ?? []
}

export default function HeroPosters() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-hero-posters'],
    queryFn: () => api.get('/admin/hero-posters').then((r) => unwrap(r.data ?? r)),
  })

  const posters = Array.isArray(data) ? data : []

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/hero-posters/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-hero-posters'])
      toast.success('Poster removed')
    },
    onError: (err) => toast.error(err.message || 'Failed to delete'),
  })

  const canAdd = posters.length < MAX_POSTERS

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
        <h1>Hero Posters</h1>
        {canAdd && (
          <Link to="/hero-posters/new" className="admin-btn-create">
            <Plus size={20} /> Add Poster
          </Link>
        )}
      </div>

      <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
        Up to {MAX_POSTERS} Full HD (1920×1080) posters for the homepage carousel. Auto-rotates every 5 seconds. Link to a product to make the poster clickable.
      </p>

      {isLoading ? (
        <div className="admin-section-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ height: '8rem', background: 'rgba(45, 90, 74, 0.08)', borderRadius: '0.5rem' }} />
            ))}
          </div>
        </div>
      ) : posters.length === 0 ? (
        <div className="admin-empty-state">
          <Image size={48} style={{ opacity: 0.4, marginBottom: '1rem' }} />
          <p className="admin-empty-state-msg">No hero posters yet.</p>
          <Link to="/hero-posters/new" className="admin-btn-create">
            Add First Poster
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {posters.map((p, i) => (
            <div key={p._id} className="admin-section-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '1.5rem' }}>
              <div
                style={{
                  width: 'min(200px, 100%)',
                  aspectRatio: '16/9',
                  background: '#e8e8e8',
                  borderRadius: '0.5rem',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.title || 'Poster'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--admin-text-muted)' }}>
                    No image
                  </div>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600 }}>{p.title || `Poster ${i + 1}`}</span>
                  {p.active ? (
                    <span style={{ fontSize: '0.75rem', padding: '0.125rem 0.5rem', background: 'var(--admin-sage-soft)', color: 'var(--admin-sage)', borderRadius: '0.25rem' }}>
                      Active
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.75rem', padding: '0.125rem 0.5rem', background: 'rgba(0,0,0,0.08)', color: 'var(--admin-text-muted)', borderRadius: '0.25rem' }}>
                      Inactive
                    </span>
                  )}
                </div>
                {p.cta && <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-muted)', margin: '0.25rem 0' }}>{p.cta}</p>}
                {p.linkedProductId && (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--admin-sage)' }}>Linked to product</p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link
                  to={`/hero-posters/${p._id}`}
                  style={{ padding: '0.5rem', display: 'inline-flex', color: 'var(--admin-sage)' }}
                  aria-label="Edit"
                >
                  <Pencil size={18} />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Remove this poster from the carousel?')) deleteMutation.mutate(p._id)
                  }}
                  style={{ padding: '0.5rem', display: 'inline-flex', color: 'var(--admin-error)', background: 'none', border: 'none', cursor: 'pointer' }}
                  aria-label="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
          {canAdd && posters.length > 0 && (
            <Link to="/hero-posters/new" className="admin-btn-create" style={{ alignSelf: 'flex-start' }}>
              <Plus size={20} /> Add Another Poster
            </Link>
          )}
        </div>
      )}
    </>
  )
}

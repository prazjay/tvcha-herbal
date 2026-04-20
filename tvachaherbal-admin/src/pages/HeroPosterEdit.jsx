import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ArrowLeft, Upload, X } from 'lucide-react'
import { api, uploadImage } from '../lib/api'
import { validateHeroPosterFile, ACCEPT_EXT, MAX_SIZE_LABEL, RECOMMENDED_DIMENSIONS } from '../lib/heroPosterUpload'

const schema = z.object({
  linkedProductId: z.string().optional(),
  title: z.string().optional(),
  cta: z.string().optional(),
  active: z.boolean().optional(),
})

export default function HeroPosterEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isNew = id === 'new'
  const fileInputRef = useRef(null)

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  const [testingConnection, setTestingConnection] = useState(false)

  const { data: productsData } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => api.get('/products?limit=200').then((r) => r.data || r),
  })
  const products = productsData?.products ?? []

  const { data: poster, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-hero-poster', id],
    queryFn: () => api.get(`/admin/hero-posters/${id}`).then((r) => r?.data ?? r ?? {}),
    enabled: !isNew,
  })

  const { register, handleSubmit, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      linkedProductId: '',
      title: '',
      cta: '',
      active: true,
    },
  })

  useEffect(() => {
    if (poster && !isNew) {
      reset({
        linkedProductId: poster.linkedProductId ?? '',
        title: poster.title ?? '',
        cta: poster.cta ?? '',
        active: poster.active !== false,
      })
      if (poster.image) setPreviewUrl(poster.image)
    }
  }, [poster, isNew, reset])

  const createMutation = useMutation({
    mutationFn: (body) => api.post('/admin/hero-posters', body),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-hero-posters'])
      toast.success('Poster added')
      navigate('/hero-posters')
    },
    onError: (err) => toast.error(err.message || 'Failed to create'),
  })

  const updateMutation = useMutation({
    mutationFn: (body) => api.put(`/admin/hero-posters/${id}`, body),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-hero-posters'])
      queryClient.invalidateQueries(['admin-hero-poster', id])
      toast.success('Poster updated')
      navigate('/hero-posters')
    },
    onError: (err) => toast.error(err.message || 'Failed to update'),
  })

  const handleFileChange = (e) => {
    setUploadError(null)
    const file = e.target.files?.[0]
    if (!file) return
    const result = validateHeroPosterFile(file)
    if (!result.valid) {
      setUploadError(result.error)
      toast.error(result.error)
      return
    }
    setSelectedFile(file)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    setUploadError(null)
    const file = e.dataTransfer?.files?.[0]
    if (!file) return
    const result = validateHeroPosterFile(file)
    if (!result.valid) {
      setUploadError(result.error)
      toast.error(result.error)
      return
    }
    setSelectedFile(file)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => setDragOver(false)

  const clearImage = () => {
    if (previewUrl && selectedFile) URL.revokeObjectURL(previewUrl)
    setSelectedFile(null)
    setPreviewUrl(isNew ? null : (poster?.image ?? null))
    setUploadError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const onSubmit = async (data) => {
    let imageUrl = previewUrl && (previewUrl.startsWith('http') || previewUrl.startsWith('/')) ? previewUrl : null

    if (selectedFile) {
      try {
        const formData = new FormData()
        formData.append('image', selectedFile)
        const { url } = await uploadImage(formData)
        imageUrl = url
      } catch (err) {
        toast.error(err.message || 'Image upload failed')
        return
      }
    }

    if (isNew && !imageUrl) {
      toast.error('Please upload an image for the poster.')
      return
    }

    if (!isNew && !imageUrl && !poster?.image) {
      toast.error('Please upload an image or keep the existing one.')
      return
    }

    const body = {
      image: imageUrl || poster?.image || '',
      linkedProductId: data.linkedProductId?.trim() || null,
      title: data.title?.trim() || undefined,
      cta: data.cta?.trim() || undefined,
      active: data.active !== false,
    }

    if (isNew) {
      createMutation.mutate(body)
    } else {
      updateMutation.mutate(body)
    }
  }

  const mutating = createMutation.isPending || updateMutation.isPending
  const hasImage = !!previewUrl

  const testConnection = async () => {
    if (process.env.REACT_APP_STATIC_SITE === 'true') {
      toast.success('Static demo — no /health server; poster data is saved in this browser only.')
      return
    }
    setTestingConnection(true)
    try {
      const res = await fetch('/health', { method: 'GET' })
      if (res.ok) {
        toast.success('Backend connected — ' + (res.status === 200 ? 'OK' : res.status))
      } else {
        toast.error(`Backend returned ${res.status}. Check REACT_APP_BACKEND_URL and CORS.`)
      }
    } catch (err) {
      toast.error('Backend connection failed: ' + (err.message || 'Network error'))
    } finally {
      setTestingConnection(false)
    }
  }

  if (!isNew && isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Link to="/hero-posters" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--admin-sage)', marginBottom: '0.5rem' }}>
          <ArrowLeft size={20} /> Back to Hero Posters
        </Link>
        <div style={{ height: '2.5rem', background: 'rgba(45, 90, 74, 0.08)', borderRadius: '0.5rem', width: '33%' }} />
        <div style={{ height: '16rem', background: 'rgba(45, 90, 74, 0.08)', borderRadius: '0.5rem' }} />
        <div style={{ height: '2rem', background: 'rgba(45, 90, 74, 0.06)', borderRadius: '0.5rem', width: '60%' }} />
      </div>
    )
  }

  if (!isNew && isError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '36rem' }}>
        <Link to="/hero-posters" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--admin-sage)' }}>
          <ArrowLeft size={20} /> Back to Hero Posters
        </Link>
        <div style={{ padding: '1.5rem', background: 'rgba(200, 80, 80, 0.08)', borderRadius: '0.5rem', border: '1px solid rgba(200, 80, 80, 0.3)', color: 'var(--admin-error)' }}>
          <p style={{ margin: 0, fontWeight: 600 }}>Could not load poster</p>
          <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem' }}>{error?.message || 'Something went wrong.'}</p>
          <button
            type="button"
            onClick={() => refetch()}
            style={{ marginTop: '1rem', padding: '0.5rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--admin-sage)', background: 'var(--admin-sage-soft)', cursor: 'pointer' }}
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <Link
          to="/hero-posters"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--admin-sage)' }}
        >
          <ArrowLeft size={20} /> Back to Hero Posters
        </Link>
        <button
          type="button"
          onClick={testConnection}
          disabled={testingConnection}
          style={{
            marginLeft: 'auto',
            padding: '0.5rem 1rem',
            fontSize: '0.875rem',
            border: '1px solid var(--admin-sage-border)',
            borderRadius: '0.5rem',
            background: 'var(--admin-sage-soft)',
            color: 'var(--admin-sage)',
            cursor: testingConnection ? 'wait' : 'pointer',
          }}
        >
          {testingConnection ? 'Testing…' : '🧪 Test Backend Connection'}
        </button>
      </div>
      <h1>{isNew ? 'Add Hero Poster' : 'Edit Hero Poster'}</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ maxWidth: '36rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}
      >
        <div className="admin-product-form__field">
          <label className="admin-product-form__label">Poster image *</label>
          <p style={{ fontSize: '0.8125rem', color: 'var(--admin-text-muted)', marginBottom: '0.5rem' }}>
            JPG, PNG or WebP. Max {MAX_SIZE_LABEL}. Recommended {RECOMMENDED_DIMENSIONS}.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT_EXT}
            onChange={handleFileChange}
            className="admin-hero-poster-upload-input"
            aria-label="Choose poster image"
          />

          <div
            className={`admin-hero-poster-dropzone ${dragOver ? 'admin-hero-poster-dropzone--active' : ''} ${hasImage ? 'admin-hero-poster-dropzone--has-preview' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click() } }}
            aria-label="Drop image here or click to browse"
          >
            {hasImage ? (
              <div className="admin-hero-poster-preview-wrap">
                <img src={previewUrl} alt="Poster preview" className="admin-hero-poster-preview-img" />
                <button
                  type="button"
                  className="admin-hero-poster-preview-remove"
                  onClick={(e) => { e.stopPropagation(); clearImage() }}
                  aria-label="Remove image"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <>
                <Upload size={32} style={{ color: 'var(--admin-text-muted)', marginBottom: '0.5rem' }} />
                <span className="admin-hero-poster-dropzone-text">Drop image here or click to browse</span>
              </>
            )}
          </div>

          {uploadError && <p style={{ color: 'var(--admin-error)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{uploadError}</p>}
          {isNew && !hasImage && (
            <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Image is required for new posters.</p>
          )}
        </div>

        <div className="admin-product-form__field">
          <label className="admin-product-form__label" htmlFor="linkedProductId">Linked Product (optional)</label>
          <select
            id="linkedProductId"
            className="admin-product-form__input"
            {...register('linkedProductId')}
          >
            <option value="">— No link (promotional only) —</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>{p.title ?? p.name ?? p._id}</option>
            ))}
          </select>
          <p style={{ fontSize: '0.8125rem', color: 'var(--admin-text-muted)', marginTop: '0.25rem' }}>
            If set, clicking the poster on the homepage will navigate to this product.
          </p>
        </div>

        <div className="admin-product-form__field">
          <label className="admin-product-form__label" htmlFor="title">Title / Headline (optional)</label>
          <input
            id="title"
            className="admin-product-form__input"
            {...register('title')}
            placeholder="e.g. Summer Sale"
          />
        </div>

        <div className="admin-product-form__field">
          <label className="admin-product-form__label" htmlFor="cta">CTA Text (optional)</label>
          <input
            id="cta"
            className="admin-product-form__input"
            {...register('cta')}
            placeholder="e.g. Shop Now"
          />
        </div>

        <div className="admin-product-form__field" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
          <input
            id="active"
            type="checkbox"
            {...register('active')}
            style={{ width: '1.25rem', height: '1.25rem' }}
          />
          <label className="admin-product-form__label" htmlFor="active" style={{ marginBottom: 0 }}>Active (show in carousel)</label>
        </div>

        <div style={{ display: 'flex', gap: '1rem', paddingTop: '1rem' }}>
          <button type="submit" disabled={mutating} className="admin-product-form__btn--submit" style={{ minHeight: '2.75rem' }}>
            {mutating ? 'Saving...' : isNew ? 'Add Poster' : 'Update Poster'}
          </button>
          <Link to="/hero-posters" className="admin-product-form__btn--cancel" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
            Cancel
          </Link>
        </div>
      </form>
    </>
  )
}

import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

const schema = z.object({
  title: z.string().min(2, 'Title required'),
  description: z.string().optional(),
  brand: z.string().optional(),
  category: z.string().min(1, 'Category required'),
  price: z.coerce.number().min(0, 'Valid price'),
  discountPrice: z.union([z.coerce.number().min(0), z.literal('')]).optional(),
  stock: z.coerce.number().int().min(0, 'Stock required'),
  images: z.string().optional(),
})

const parseImages = (s) => {
  if (!s?.trim()) return []
  return s.split(',').map((u) => u.trim()).filter(Boolean)
}

export default function ProductEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isNew = id === 'new'

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.get(`/products/${id}`).then((r) => r.data || r),
    enabled: !isNew,
  })

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      brand: 'Tvacha',
      category: '',
      price: 0,
      discountPrice: '',
      stock: 0,
      images: '',
    },
  })

  useEffect(() => {
    if (product && !isNew) {
      reset({
        title: product.title ?? '',
        description: product.description ?? '',
        brand: product.brand ?? 'Tvacha',
        category: product.category ?? '',
        price: product.price ?? 0,
        discountPrice: product.discountPrice ?? '',
        stock: product.stock ?? 0,
        images: Array.isArray(product.images) ? product.images.join(', ') : '',
      })
    }
  }, [product, isNew, reset])

  const createMutation = useMutation({
    mutationFn: (body) => api.post('/products/create', body),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-products'])
      toast.success('Product created')
      navigate('/products')
    },
    onError: (err) => toast.error(err.message),
  })

  const updateMutation = useMutation({
    mutationFn: (body) => api.put(`/products/${id}`, body),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-products'])
      queryClient.invalidateQueries(['product', id])
      toast.success('Product updated')
      navigate('/products')
    },
    onError: (err) => toast.error(err.message),
  })

  const onSubmit = (data) => {
    const body = {
      title: data.title,
      description: data.description || undefined,
      brand: data.brand || undefined,
      category: data.category,
      price: Number(data.price),
      discountPrice: data.discountPrice !== '' ? Number(data.discountPrice) : undefined,
      stock: Number(data.stock),
      images: parseImages(data.images),
    }
    if (isNew) {
      createMutation.mutate(body)
    } else {
      updateMutation.mutate(body)
    }
  }

  if (!isNew && isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ height: '2.5rem', background: 'rgba(45, 90, 74, 0.08)', borderRadius: '0.5rem', width: '33%' }} />
        <div style={{ height: '16rem', background: 'rgba(45, 90, 74, 0.08)', borderRadius: '0.5rem' }} />
      </div>
    )
  }

  const mutating = createMutation.isPending || updateMutation.isPending

  return (
    <>
      <Link
        to="/products"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--admin-sage)', marginBottom: '1.5rem' }}
      >
        <ArrowLeft size={20} /> Back to Products
      </Link>
      <h1>{isNew ? 'Add Product' : 'Edit Product'}</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ maxWidth: '32rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}
      >
        <div className="admin-product-form__field">
          <label className="admin-product-form__label" htmlFor="title">Title *</label>
          <input
            id="title"
            className="admin-product-form__input"
            {...register('title')}
            placeholder="Organic Green Tea"
          />
          {errors.title && <p style={{ color: 'var(--admin-error)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.title.message}</p>}
        </div>
        <div className="admin-product-form__field">
          <label className="admin-product-form__label" htmlFor="description">Description</label>
          <textarea
            id="description"
            className="admin-product-form__textarea"
            {...register('description')}
            rows={4}
            placeholder="Product description..."
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="admin-product-form__field">
            <label className="admin-product-form__label" htmlFor="brand">Brand</label>
            <input
              id="brand"
              className="admin-product-form__input"
              {...register('brand')}
              placeholder="Tvacha"
            />
          </div>
          <div className="admin-product-form__field">
            <label className="admin-product-form__label" htmlFor="category">Category *</label>
            <input
              id="category"
              className="admin-product-form__input"
              {...register('category')}
              placeholder="Tea, Face, Body, etc."
            />
            {errors.category && <p style={{ color: 'var(--admin-error)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.category.message}</p>}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
          <div className="admin-product-form__field">
            <label className="admin-product-form__label" htmlFor="price">Price (₹) *</label>
            <input
              id="price"
              type="number"
              step="0.01"
              className="admin-product-form__input"
              {...register('price')}
            />
            {errors.price && <p style={{ color: 'var(--admin-error)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.price.message}</p>}
          </div>
          <div className="admin-product-form__field">
            <label className="admin-product-form__label" htmlFor="discountPrice">Discount Price (₹)</label>
            <input
              id="discountPrice"
              type="number"
              step="0.01"
              className="admin-product-form__input"
              {...register('discountPrice')}
              placeholder="Optional"
            />
          </div>
          <div className="admin-product-form__field">
            <label className="admin-product-form__label" htmlFor="stock">Stock *</label>
            <input
              id="stock"
              type="number"
              className="admin-product-form__input"
              {...register('stock')}
            />
            {errors.stock && <p style={{ color: 'var(--admin-error)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.stock.message}</p>}
          </div>
        </div>
        <div className="admin-product-form__field">
          <label className="admin-product-form__label" htmlFor="images">Image URLs (comma-separated)</label>
          <input
            id="images"
            className="admin-product-form__input"
            {...register('images')}
            placeholder="https://example.com/1.jpg, https://example.com/2.jpg"
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem', paddingTop: '1rem' }}>
          <button type="submit" disabled={mutating} className="admin-product-form__btn--submit" style={{ minHeight: '2.75rem' }}>
            {mutating ? 'Saving...' : isNew ? 'Create Product' : 'Update Product'}
          </button>
          <Link to="/products" className="admin-product-form__btn--cancel" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
            Cancel
          </Link>
        </div>
      </form>
    </>
  )
}

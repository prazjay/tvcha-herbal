import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { api } from '../lib/api'

const schema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'At least 6 characters'),
})

export default function Login() {
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (data) => {
    try {
      const res = await api.post('/auth/login', data)
      const payload = res?.data ?? res
      const token = payload?.token
      const admin = payload?.admin
      if (token) {
        localStorage.setItem('tvacha-admin-token', token)
        if (admin) {
          sessionStorage.setItem('auth_user', JSON.stringify({ ...admin, lastLoginAt: new Date().toISOString() }))
        }
        toast.success('Welcome back!')
        navigate('/')
      } else {
        throw new Error('No token received')
      }
    } catch (err) {
      toast.error(err.message || 'Login failed')
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Tvacha Herble Admin</h1>
        <p className="login-subtitle">Sign in to continue</p>
        {process.env.REACT_APP_STATIC_SITE === 'true' && (
          <p style={{ fontSize: '0.8125rem', color: 'var(--admin-text-muted)', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>
            College static demo — use <strong>admin@demo.local</strong> / <strong>demo1234</strong>
          </p>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="login-form">
          <div className="login-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              {...register('email')}
              placeholder="admin@demo.local"
            />
            {errors.email && <p style={{ color: 'var(--admin-error)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.email.message}</p>}
          </div>
          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              {...register('password')}
              placeholder="••••••••"
            />
            {errors.password && <p style={{ color: 'var(--admin-error)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.password.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="login-submit">
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  )
}

import { Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './components/AdminLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Analytics from './pages/Analytics'
import Products from './pages/Products'
import ProductEdit from './pages/ProductEdit'
import HeroPosters from './pages/HeroPosters'
import HeroPosterEdit from './pages/HeroPosterEdit'
import Orders from './pages/Orders'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('tvacha-admin-token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductEdit />} />
        <Route path="products/:id" element={<ProductEdit />} />
        <Route path="hero-posters" element={<HeroPosters />} />
        <Route path="hero-posters/new" element={<HeroPosterEdit />} />
        <Route path="hero-posters/:id" element={<HeroPosterEdit />} />
        <Route path="orders" element={<Orders />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

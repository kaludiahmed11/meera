import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { StoreProvider } from './context/StoreContext'
import { Preloader, AmbientGlow } from './components/MotionPrimitives'
import CartDrawer from './components/shop/CartDrawer'
import QuickViewModal from './components/shop/QuickViewModal'
import InquiryModal from './components/shop/InquiryModal'

// Storefront
import HomePage from './pages/shop/HomePage'
import ShopPage from './pages/shop/ShopPage'
import ProductPage from './pages/shop/ProductPage'
import WholesalePage from './pages/shop/WholesalePage'

// Admin
import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import ProductsAdmin from './pages/admin/ProductsAdmin'
import ProductForm from './pages/admin/ProductForm'
import OrdersAdmin from './pages/admin/OrdersAdmin'
import InquiriesAdmin from './pages/admin/InquiriesAdmin'
import CustomersAdmin from './pages/admin/CustomersAdmin'
import CouponsAdmin from './pages/admin/CouponsAdmin'
import CategoriesAdmin from './pages/admin/CategoriesAdmin'
import HeroAdmin from './pages/admin/HeroAdmin'
import ReelsAdmin from './pages/admin/ReelsAdmin'
import ActivityAdmin from './pages/admin/ActivityAdmin'
import SettingsAdmin from './pages/admin/SettingsAdmin'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian-950 flex items-center justify-center">
        <div className="font-serif text-3xl text-olive-300 animate-pulse tracking-[0.25em] uppercase">Meera</div>
      </div>
    )
  }
  return user ? children : <Navigate to="/admin/login" replace />
}

function AppShell() {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  return (
    <>
      {!isAdmin && <Preloader />}
      <AmbientGlow />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#182414',
            color: '#F4F7F1',
            border: '1px solid rgba(46, 79, 36, 0.35)',
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '13px',
          },
        }}
      />
      <Routes>
        {/* Storefront */}
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/wholesale" element={<WholesalePage />} />

        {/* Admin Command Center */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<ProductsAdmin />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/edit/:id" element={<ProductForm />} />
          <Route path="orders" element={<OrdersAdmin />} />
          <Route path="inquiries" element={<InquiriesAdmin />} />
          <Route path="customers" element={<CustomersAdmin />} />
          <Route path="coupons" element={<CouponsAdmin />} />
          <Route path="categories" element={<CategoriesAdmin />} />
          <Route path="hero" element={<HeroAdmin />} />
          <Route path="reels" element={<ReelsAdmin />} />
          <Route path="activity" element={<ActivityAdmin />} />
          <Route path="settings" element={<SettingsAdmin />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isAdmin && (
        <>
          <CartDrawer />
          <QuickViewModal />
          <InquiryModal />
        </>
      )}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </StoreProvider>
    </AuthProvider>
  )
}

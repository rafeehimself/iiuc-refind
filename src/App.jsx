import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { isConfigured } from './lib/supabase'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import Home from './pages/Home'
import Auth from './pages/Auth'
import Items from './pages/Items'
import ReportItem from './pages/ReportItem'
import ItemDetail from './pages/ItemDetail'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'

function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

// Logged out: landing page with no data. Logged in: the real home page.
function HomeRoute() {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Home /> : <Landing />
}

export default function App() {
  if (!isConfigured) {
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <div className="max-w-lg rounded-xl border border-line bg-card p-6">
          <h1 className="font-display text-2xl font-bold">Supabase is not connected yet</h1>
          <p className="mt-2 text-muted">
            Copy <code>.env.example</code> to <code>.env</code>, add your project URL and publishable
            key, then restart <code>npm run dev</code>.
          </p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomeRoute />} />
        <Route path="login" element={<Auth mode="login" />} />
        <Route path="register" element={<Auth mode="register" />} />

        <Route element={<ProtectedRoute />}>
          <Route path="search" element={<Items />} />
          <Route path="lost" element={<Items fixedType="lost" />} />
          <Route path="found" element={<Items fixedType="found" />} />
          <Route path="report/:type" element={<ReportItem />} />
          <Route path="items/:id" element={<ItemDetail />} />
          <Route path="dashboard" element={<Dashboard />} />
        </Route>

        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="admin" element={<Admin />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

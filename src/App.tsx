import { MotionConfig } from 'motion/react'
import { lazy, Suspense, useEffect, useRef } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { useSession } from './hooks/useSession'
import { isSupabaseConfigured, redirectError, returnedSignedIn } from './lib/supabase'
import Home from './pages/Home'
import { fullTitle, PAGE_TITLES, type PagePath } from './routes'

const Features = lazy(() => import('./pages/Features'))
const Business = lazy(() => import('./pages/Business'))
const Guide = lazy(() => import('./pages/Guide'))
const Questions = lazy(() => import('./pages/Questions'))
const Register = lazy(() => import('./pages/Register'))
const SignIn = lazy(() => import('./pages/SignIn'))
const Dashboard = lazy(() => import('./pages/Dashboard'))

const loading = <p role="status" className="shell py-20 text-lg text-muted">Loading…</p>

function SetupNotice() {
  return (
    <section className="shell max-w-2xl py-20">
      <h1 className="text-4xl font-bold">Connect Supabase</h1>
      <p className="mt-3 text-lg">
        Copy <code>.env.example</code> to <code>.env.local</code>, add your project URL and publishable key, then restart the dev server.
      </p>
    </section>
  )
}

/** Sets the title and returns to the top on each page change. */
function usePageChange() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/'
    if (path in PAGE_TITLES) document.title = fullTitle(path as PagePath)
    window.scrollTo(0, 0)
  }, [pathname])
}

export default function App() {
  const session = useSession()
  const user = session?.user
  const navigate = useNavigate()
  const handledReturn = useRef(false)
  usePageChange()

  // Google and email links come back to the homepage. Send the visitor on, once.
  useEffect(() => {
    if (handledReturn.current) return
    if (redirectError) {
      handledReturn.current = true
      void navigate('/sign-in', { replace: true, state: { error: redirectError } })
    } else if (returnedSignedIn && user) {
      handledReturn.current = true
      void navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  const waiting = !isSupabaseConfigured ? <SetupNotice /> : session === undefined ? loading : null

  return (
    <MotionConfig reducedMotion="user">
      <Header user={user} />
      <main id="main" className="flex-1">
        <Suspense fallback={loading}>
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/features" element={<Features user={user} />} />
            <Route path="/business" element={<Business user={user} />} />
            <Route path="/guide" element={<Guide user={user} />} />
            <Route path="/faq" element={<Questions user={user} />} />
            <Route element={waiting ?? (user ? <Navigate to="/dashboard" replace /> : <Outlet />)}>
              <Route path="/register" element={<Register />} />
              <Route path="/sign-in" element={<SignIn />} />
            </Route>
            <Route path="/dashboard" element={waiting ?? (user ? <Dashboard user={user} /> : <Navigate to="/sign-in" replace />)} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </MotionConfig>
  )
}

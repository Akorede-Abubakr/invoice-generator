import { MotionConfig } from 'motion/react'
import { lazy, Suspense, useEffect, useRef } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { RollCover } from './components/RollCover'
import { useSession } from './hooks/useSession'
import { expectsSession, isSupabaseConfigured, redirectError, returnedSignedIn } from './lib/supabase'
import Home from './pages/Home'
import { fullTitle, PAGE_TITLES, type PagePath } from './routes'

const Features = lazy(() => import('./pages/Features'))
const Business = lazy(() => import('./pages/Business'))
const Guide = lazy(() => import('./pages/Guide'))
const Questions = lazy(() => import('./pages/Questions'))
const Register = lazy(() => import('./pages/Register'))
const SignIn = lazy(() => import('./pages/SignIn'))
const Verify = lazy(() => import('./pages/Verify'))
const Dashboard = lazy(() => import('./pages/Dashboard'))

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
  const { pathname } = useLocation()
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

  // The dashboard has its own layout, without the public header and footer.
  // Signed-in visitors never see the public homepage: "/" takes them to their dashboard.
  const homeIsDashboard = Boolean(user) || (isSupabaseConfigured && session === undefined && expectsSession)
  const inDashboard = pathname.startsWith('/dashboard') || (pathname === '/' && homeIsDashboard)
  const loading = inDashboard ? <RollCover /> : <p role="status" className="shell py-20 text-lg text-muted">Loading…</p>
  const waiting = !isSupabaseConfigured ? <SetupNotice /> : session === undefined ? loading : null

  return (
    <MotionConfig reducedMotion="user">
      {!inDashboard && <Header user={user} />}
      <main id="main" className="flex-1">
        <Suspense fallback={loading}>
          <Routes>
            <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : homeIsDashboard ? <RollCover /> : <Home />} />
            <Route path="/features" element={<Features user={user} />} />
            <Route path="/business" element={<Business user={user} />} />
            <Route path="/guide" element={<Guide user={user} />} />
            <Route path="/verify" element={<Verify />} />
            <Route path="/faq" element={<Questions user={user} />} />
            <Route element={waiting ?? (user ? <Navigate to="/dashboard" replace /> : <Outlet />)}>
              <Route path="/register" element={<Register />} />
              <Route path="/sign-in" element={<SignIn />} />
            </Route>
            <Route path="/dashboard/*" element={waiting ?? (user ? <Dashboard user={user} /> : <Navigate to="/sign-in" replace />)} />
          </Routes>
        </Suspense>
      </main>
      {!inDashboard && <Footer />}
    </MotionConfig>
  )
}

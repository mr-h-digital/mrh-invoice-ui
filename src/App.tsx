import { useState } from 'react';
import { HashRouter as BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { AppShell } from './components/layout/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ClientZoneLandingPage } from './pages/ClientZoneLandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { NewInvoicePage } from './pages/NewInvoicePage';
import { EditInvoicePage } from './pages/EditInvoicePage';
import { InvoiceDetailPage } from './pages/InvoiceDetailPage';
import { ClientsPage } from './pages/ClientsPage';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { NewServiceRequestPage } from './pages/NewServiceRequestPage';
import { AdminRequestsPage } from './pages/AdminRequestsPage';
import { AdminRequestDetailPage } from './pages/AdminRequestDetailPage';
import { AdminQuotesPage } from './pages/AdminQuotesPage';
import { AdminQuoteDetailPage } from './pages/AdminQuoteDetailPage';
import { AdminNewQuotePage } from './pages/AdminNewQuotePage';
import { AdminJobsPage } from './pages/AdminJobsPage';
import { AdminJobDetailPage } from './pages/AdminJobDetailPage';
import { AdminNewJobPage } from './pages/AdminNewJobPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useAuthStore } from './store/authStore';

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="flex-1 flex flex-col"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const user = useAuthStore((s) => s.user);

  return (
    <>
      {/* Splash — always shown once on first load */}
      <SplashScreen onComplete={() => setSplashDone(true)} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: splashDone ? 1 : 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{ visibility: splashDone ? 'visible' : 'hidden' }}
      >
        {/* Not authenticated → Login */}
        <AnimatePresence mode="wait">
          {!user ? (
            <BrowserRouter>
              <motion.div
                key="login"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Routes>
                  <Route path="/" element={<ClientZoneLandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/admin" element={<LoginPage isAdmin />} />
                  <Route path="/signup" element={<SignUpPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </motion.div>
            </BrowserRouter>
          ) : (
            <motion.div
              key="app"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <BrowserRouter>
                <AppShell>
                  <AnimatePresence mode="wait">
                    <Routes>
                      {/* Default redirect based on role */}
                      <Route
                        path="/"
                        element={
                          <Navigate
                            to={user.role === 'CLIENT' ? '/client-portal' : '/dashboard'}
                            replace
                          />
                        }
                      />
                      {/* Redirect /admin to dashboard when already authenticated */}
                      <Route
                        path="/admin"
                        element={<Navigate to={user.role === 'CLIENT' ? '/client-portal' : '/dashboard'} replace />}
                      />

                      {/* Admin-only routes */}
                      {user.role === 'ADMIN' && (
                        <>
                          <Route path="/dashboard"              element={<AnimatedPage><DashboardPage /></AnimatedPage>} />
                          <Route path="/analytics"              element={<AnimatedPage><AnalyticsPage /></AnimatedPage>} />
                          <Route path="/settings"               element={<AnimatedPage><ProfileSettingsPage /></AnimatedPage>} />
                          <Route path="/invoices"               element={<AnimatedPage><InvoicesPage /></AnimatedPage>} />
                          <Route path="/invoices/new"           element={<AnimatedPage><NewInvoicePage /></AnimatedPage>} />
                          <Route path="/invoices/:id"           element={<AnimatedPage><InvoiceDetailPage /></AnimatedPage>} />
                          <Route path="/invoices/:id/edit"      element={<AnimatedPage><EditInvoicePage /></AnimatedPage>} />
                          <Route path="/clients"                element={<AnimatedPage><ClientsPage /></AnimatedPage>} />
                          <Route path="/admin/requests"         element={<AnimatedPage><AdminRequestsPage /></AnimatedPage>} />
                          <Route path="/admin/requests/:id"     element={<AnimatedPage><AdminRequestDetailPage /></AnimatedPage>} />
                          <Route path="/admin/quotes"           element={<AnimatedPage><AdminQuotesPage /></AnimatedPage>} />
                          <Route path="/admin/quotes/new"       element={<AnimatedPage><AdminNewQuotePage /></AnimatedPage>} />
                          <Route path="/admin/quotes/:id"       element={<AnimatedPage><AdminQuoteDetailPage /></AnimatedPage>} />
                          <Route path="/admin/jobs"             element={<AnimatedPage><AdminJobsPage /></AnimatedPage>} />
                          <Route path="/admin/jobs/new"         element={<AnimatedPage><AdminNewJobPage /></AnimatedPage>} />
                          <Route path="/admin/jobs/:id"         element={<AnimatedPage><AdminJobDetailPage /></AnimatedPage>} />
                        </>
                      )}

                      {/* Client-only routes */}
                      {user.role === 'CLIENT' && (
                        <>
                          <Route path="/client-portal" element={<AnimatedPage><ClientPortalPage /></AnimatedPage>} />
                          <Route path="/new-request" element={<AnimatedPage><NewServiceRequestPage /></AnimatedPage>} />
                        </>
                      )}

                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </AnimatePresence>
                </AppShell>

                <Toaster
                  position="bottom-right"
                  toastOptions={{
                    style: {
                      background: '#1E2128',
                      border: '1px solid #2E333D',
                      color: '#B8C4D4',
                    },
                  }}
                />
              </BrowserRouter>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

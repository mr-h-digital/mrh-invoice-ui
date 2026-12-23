import { useState } from 'react';
import { HashRouter as BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { AppShell } from './components/layout/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage, ResetPasswordPage } from './pages/PasswordRecoveryPage';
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
import { useAppearance } from './hooks/useAppearance';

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
  const { resolvedTheme } = useAppearance();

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
          {/* Treat unrecognised roles as unauthenticated */}
          {!user || (user.role !== 'ADMIN' && user.role !== 'CLIENT') ? (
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
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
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
                <div className="portal-theme" data-theme={resolvedTheme}>
                  <AppShell>
                    <AnimatePresence mode="wait">
                      <Routes>
                        {/* Role-based default redirect */}
                        <Route path="/" element={<Navigate to={user.role === 'CLIENT' ? '/client-portal' : '/dashboard'} replace />} />
                        <Route path="/admin" element={<Navigate to={user.role === 'CLIENT' ? '/client-portal' : '/dashboard'} replace />} />
                        {/* Redirect login/signup URLs after authentication */}
                        <Route path="/login" element={<Navigate to={user.role === 'CLIENT' ? '/client-portal' : '/dashboard'} replace />} />
                        <Route path="/signup" element={<Navigate to={user.role === 'CLIENT' ? '/client-portal' : '/dashboard'} replace />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />

                        {/* Admin routes — redirect clients away */}
                        <Route path="/dashboard" element={user.role === 'ADMIN' ? <AnimatedPage><DashboardPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/analytics" element={user.role === 'ADMIN' ? <AnimatedPage><AnalyticsPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/settings" element={user.role === 'ADMIN' ? <AnimatedPage><ProfileSettingsPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/invoices" element={user.role === 'ADMIN' ? <AnimatedPage><InvoicesPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/invoices/new" element={user.role === 'ADMIN' ? <AnimatedPage><NewInvoicePage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/invoices/:id" element={user.role === 'ADMIN' ? <AnimatedPage><InvoiceDetailPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/invoices/:id/edit" element={user.role === 'ADMIN' ? <AnimatedPage><EditInvoicePage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/clients" element={user.role === 'ADMIN' ? <AnimatedPage><ClientsPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/admin/requests" element={user.role === 'ADMIN' ? <AnimatedPage><AdminRequestsPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/admin/requests/:id" element={user.role === 'ADMIN' ? <AnimatedPage><AdminRequestDetailPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/admin/quotes" element={user.role === 'ADMIN' ? <AnimatedPage><AdminQuotesPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/admin/quotes/new" element={user.role === 'ADMIN' ? <AnimatedPage><AdminNewQuotePage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/admin/quotes/:id" element={user.role === 'ADMIN' ? <AnimatedPage><AdminQuoteDetailPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/admin/jobs" element={user.role === 'ADMIN' ? <AnimatedPage><AdminJobsPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/admin/jobs/new" element={user.role === 'ADMIN' ? <AnimatedPage><AdminNewJobPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />
                        <Route path="/admin/jobs/:id" element={user.role === 'ADMIN' ? <AnimatedPage><AdminJobDetailPage /></AnimatedPage> : <Navigate to="/client-portal" replace />} />

                        {/* Client routes — redirect admins away */}
                        <Route path="/client-portal" element={user.role === 'CLIENT' ? <AnimatedPage><ClientPortalPage /></AnimatedPage> : <Navigate to="/dashboard" replace />} />
                        <Route path="/new-request" element={user.role === 'CLIENT' ? <AnimatedPage><NewServiceRequestPage /></AnimatedPage> : <Navigate to="/dashboard" replace />} />
                        <Route path="/profile" element={<AnimatedPage><ProfileSettingsPage /></AnimatedPage>} />

                        <Route path="*" element={<NotFoundPage />} />
                      </Routes>
                    </AnimatePresence>
                  </AppShell>

                  <Toaster
                    position="bottom-right"
                    toastOptions={{
                      style: {
                        background: 'var(--app-surface-raised)',
                        border: '1px solid var(--app-border)',
                        color: 'var(--app-text-primary)',
                      },
                    }}
                  />
                </div>
              </BrowserRouter>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

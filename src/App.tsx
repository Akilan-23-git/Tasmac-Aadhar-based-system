/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Layout } from './components/Layout';
import { TerminalPage } from './pages/TerminalPage';
import { LookupPage } from './pages/LookupPage';
import { DashboardPage } from './pages/DashboardPage';
import { MapPage } from './pages/MapPage';
import { LogsPage } from './pages/LogsPage';
import { CalendarPage } from './pages/CalendarPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { LoginPage } from './pages/LoginPage';
import { CitizenLoginPage } from './pages/citizen/CitizenLoginPage';
import { CitizenHomePage } from './pages/citizen/CitizenHomePage';
import { CitizenHistoryPage } from './pages/citizen/CitizenHistoryPage';
import { CitizenLimitsPage } from './pages/citizen/CitizenLimitsPage';
import { CitizenExclusionPage } from './pages/citizen/CitizenExclusionPage';
import { CitizenHelpPage } from './pages/citizen/CitizenHelpPage';
import { CitizenVerifyPage } from './pages/citizen/CitizenVerifyPage';
import { CitizenLayout } from './components/CitizenLayout';
import { VerifyPage } from './pages/VerifyPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { UserRole } from './types';
import { SplashPage } from './pages/SplashPage';
import { AppProvider } from './context/AppContext';
import { safeStorage } from './utils/safeStorage';

function AnimatedRoutes() {
  const location = useLocation();
  const [onboardingSeen, setOnboardingSeen] = React.useState(() => 
    safeStorage.getItem('tnpds_onboarding_seen') === 'true'
  );

  // Keep state in sync with safeStorage changes if needed for this session
  React.useEffect(() => {
    const val = safeStorage.getItem('tnpds_onboarding_seen') === 'true';
    if (val !== onboardingSeen) setOnboardingSeen(val);
  }, [location]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location}>
        {/* Onboarding */}
        <Route path="/splash" element={<SplashPage />} />

        {/* Auth Routes */}
        <Route path="/login" element={
          <RouteTransition>
            <LoginPage />
          </RouteTransition>
        } />
        
        <Route path="/citizen" element={<CitizenLayout />}>
          <Route path="login" element={<CitizenLoginPage forceSplash={false} />} />
          <Route path="splash" element={<CitizenLoginPage forceSplash={true} />} />
          <Route path="home" element={<CitizenHomePage />} />
          <Route path="history" element={<CitizenHistoryPage />} />
          <Route path="limits" element={<CitizenLimitsPage />} />
          <Route path="exclusion" element={<CitizenExclusionPage />} />
          <Route path="help" element={<CitizenHelpPage />} />
          <Route path="verify/:txnId" element={<CitizenVerifyPage />} />
          <Route index element={<Navigate to="login" replace />} />
        </Route>

        <Route path="/verify/:txnId" element={<VerifyPage />} />

        {/* Staff Dashboard Routes */}
        <Route path="/" element={
          onboardingSeen ? (
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          ) : (
            <Navigate to="/splash" replace />
          )
        }>
          <Route index element={
            <ProtectedRoute roles={[UserRole.SHOP_STAFF, UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN]}>
              <TerminalPage />
            </ProtectedRoute>
          } />
          <Route path="lookup" element={
            <ProtectedRoute roles={[UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN]}>
              <LookupPage />
            </ProtectedRoute>
          } />
          <Route path="dashboard" element={
            <ProtectedRoute roles={[UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN]}>
              <DashboardPage />
            </ProtectedRoute>
          } />
          <Route path="logs" element={
            <ProtectedRoute roles={[UserRole.SHOP_SUPERVISOR, UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN]}>
              <LogsPage />
            </ProtectedRoute>
          } />
          <Route path="map" element={
            <ProtectedRoute roles={[UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN]}>
              <MapPage />
            </ProtectedRoute>
          } />
          <Route path="calendar" element={
            <ProtectedRoute roles={[UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN]}>
              <CalendarPage />
            </ProtectedRoute>
          } />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="audit" element={
            <ProtectedRoute roles={[UserRole.DISTRICT_OFFICER, UserRole.STATE_ADMIN]}>
              <AuditLogPage />
            </ProtectedRoute>
          } />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function RouteTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isFromSplashToLogin = location.pathname === '/login'; // Simplified check

  return (
    <motion.div
      initial={{ translateY: '100vh' }}
      animate={{ translateY: 0 }}
      exit={{ translateY: '-100vh' }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      className="min-h-screen w-full"
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AnimatedRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}

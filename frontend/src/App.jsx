import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import TenantDashboard from './pages/tenant/Dashboard';
import KioskDisplay from './pages/kiosk/KioskDisplay';
import ScanScreen from './pages/scan/ScanScreen';
import LandingBelgium from './pages/LandingBelgium';
import EmployeeLogin from './pages/employee/EmployeeLogin';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import ResetPassword from './pages/admin/ResetPassword';
import GdprConsentBanner from './components/GdprConsentBanner';
import AccountantPortal from './pages/accountant/AccountantPortal';
import AnalyticsTracker from './components/AnalyticsTracker';
import { LanguageProvider } from './utils/i18n.jsx';

const getIsSubdomain = () => {
  const hostname = window.location.hostname;
  const isIp = /^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$/.test(hostname);

  if (
    hostname === 'localhost' ||
    isIp ||
    hostname === 'qrtime.be' ||
    hostname === 'www.qrtime.be' ||
    hostname === 'scan.qrtime.be' ||
    hostname.endsWith('.up.railway.app') ||
    hostname.endsWith('.netlify.app') ||
    hostname.endsWith('.vercel.app') ||
    hostname.endsWith('.onrender.com')
  ) {
    return false;
  }
  return true;
};

const AdminRouter = () => {
  const isSubdomain = getIsSubdomain();
  let user = null;
  try {
    const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    user = userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    user = null;
  }
  const isSuper = user && (user.role === 'SUPERADMIN' || user.role === 'Super Admin');

  if (isSubdomain) {
    return <TenantDashboard />;
  }

  if (user && !isSuper) {
    const hostname = window.location.hostname;
    const isLocalHost =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.endsWith('.up.railway.app') ||
      hostname.endsWith('.netlify.app') ||
      hostname.endsWith('.vercel.app') ||
      hostname.endsWith('.onrender.com');
    if (isLocalHost) {
      return <TenantDashboard />;
    }
    const targetSub = user.tenant_subdomain || user.subdomain;
    if (targetSub) {
      window.location.href = `https://${targetSub}.qrtime.be${window.location.pathname}`;
      return null;
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  return <AdminDashboard />;
};

function App() {
  const isSubdomain = getIsSubdomain();

  return (
    <LanguageProvider>
      <Router>
        <AnalyticsTracker />
        <Routes>
          <Route path="/kiosk/:tenantId/:kioskId" element={<KioskDisplay />} />
          <Route path="/scan" element={<ScanScreen />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {isSubdomain && (
            <>
              <Route path="/login" element={<EmployeeLogin />} />
              <Route path="/" element={<EmployeeLogin />} />
              <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
            </>
          )}

          <Route path="/contabil" element={<AccountantPortal />} />
          <Route path="/portal-contabil" element={<AccountantPortal />} />
          <Route path="/parteneri-contabili" element={<AccountantPortal />} />
          <Route path="/comptables" element={<AccountantPortal />} />
          <Route path="/accountants" element={<AccountantPortal />} />
          <Route path="/boekhouders" element={<AccountantPortal />} />

          <Route path="/be" element={<LandingBelgium />} />

          {!isSubdomain && (
            <>
              <Route path="/" element={<LandingBelgium />} />
              <Route path="/login" element={<AdminLogin />} />
            </>
          )}

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/*" element={<AdminRouter />} />
          <Route path="/tenant/*" element={<TenantDashboard />} />

          <Route path="*" element={<Navigate to={isSubdomain ? '/login' : '/admin/login'} replace />} />
        </Routes>
        <GdprConsentBanner />
      </Router>
    </LanguageProvider>
  );
}

export default App;

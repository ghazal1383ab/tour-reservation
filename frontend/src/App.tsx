import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tours from './pages/Tours';
import TourDetails from './pages/TourDetails';
import Booking from './pages/Booking';
import Reservations from './pages/Reservations';
import ReservationDetails from './pages/ReservationDetails';
import SalesReport from './pages/reports/SalesReport';
import BestSelling from './pages/reports/BestSelling';
import ReservationsPerTour from './pages/reports/ReservationsPerTour';
import Revenue from './pages/reports/Revenue';
import NotFound from './pages/NotFound';
import { useAuth } from './lib/auth';

function UnauthorizedRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const handler = () => {
      if (!isAuthenticated) {
        navigate('/login', {
          replace: true,
          state: { from: `${location.pathname}${location.search}` },
        });
      }
    };
    window.addEventListener('auth:unauthorized', handler);
    return () => window.removeEventListener('auth:unauthorized', handler);
  }, [navigate, location.pathname, location.search, isAuthenticated]);

  return null;
}

export default function App() {
  return (
    <>
      <UnauthorizedRedirect />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tours" element={<Tours />} />
          <Route path="/tours/:tourId" element={<TourDetails />} />

          <Route
            path="/book/:tourId"
            element={
              <ProtectedRoute>
                <Booking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reservations"
            element={
              <ProtectedRoute>
                <Reservations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reservations/:reservationId"
            element={
              <ProtectedRoute>
                <ReservationDetails />
              </ProtectedRoute>
            }
          />

          <Route path="/reports" element={<SalesReport />} />
          <Route path="/reports/best-selling" element={<BestSelling />} />
          <Route path="/reports/reservations-per-tour" element={<ReservationsPerTour />} />
          <Route path="/reports/revenue" element={<Revenue />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
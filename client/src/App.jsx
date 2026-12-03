import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import { RequireAuth, RequireAdmin } from './components/PrivateRoute';
import Home from './pages/Home';
import ListingsPage from './pages/ListingsPage';
import ListingDetail from './pages/ListingDetail';
import ListingForm from './pages/ListingForm';
import Predict from './pages/Predict';
import Dashboard from './pages/Dashboard';
import Recommend from './pages/Recommend';
import MapPage from './pages/MapPage';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Register from './pages/Register';
import Bookings from './pages/Bookings';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/recommend" element={<Recommend />} />
            <Route path="/map" element={<MapPage />} />
            <Route
              path="/my-bookings"
              element={
                <RequireAuth>
                  <Bookings />
                </RequireAuth>
              }
            />

            <Route path="/predict" element={<Predict />} />
            <Route
              path="/dashboard"
              element={
                <RequireAuth>
                  <Dashboard />
                </RequireAuth>
              }
            />
            <Route
              path="/listings/new"
              element={
                <RequireAuth>
                  <ListingForm />
                </RequireAuth>
              }
            />
            <Route
              path="/listings/:id/edit"
              element={
                <RequireAuth>
                  <ListingForm />
                </RequireAuth>
              }
            />
            <Route path="/listings/:id" element={<ListingDetail />} />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <Admin />
                </RequireAdmin>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

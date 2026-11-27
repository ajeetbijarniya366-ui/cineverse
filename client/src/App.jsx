import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';
import { ProtectedRoute } from './components/RouteGuards.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { LibraryProvider } from './context/LibraryContext.jsx';

import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import Categories from './pages/Categories.jsx';
import MovieDetails from './pages/MovieDetails.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Watchlist from './pages/Watchlist.jsx';
import Favorites from './pages/Favorites.jsx';
import History from './pages/History.jsx';
import Profile from './pages/Profile.jsx';
import Watch from './pages/Watch.jsx';
import NotFound from './pages/NotFound.jsx';

import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminMovies from './pages/admin/AdminMovies.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminActivity from './pages/admin/AdminActivity.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';

const SiteLayout = () => (
  <>
    <main className="min-h-screen"><Outlet /></main>
    <Footer />
  </>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <LibraryProvider>
            <Navbar />
            <Routes>
              <Route path="/admin/*" element={<ProtectedRoute adminOnly />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="movies" element={<AdminMovies />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="activity" element={<AdminActivity />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Route>

              <Route element={<SiteLayout />}>
                <Route index element={<Home />} />
                <Route path="movies" element={<Catalog />} />
                <Route path="series" element={<Catalog seriesOnly />} />
                <Route path="categories" element={<Categories />} />
                <Route path="movie/:slug" element={<MovieDetails />} />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
                <Route path="forgot-password" element={<ForgotPassword />} />
                <Route path="reset-password" element={<ResetPassword />} />

                <Route element={<ProtectedRoute />}>
                  <Route path="dashboard" element={<DashboardLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="watchlist" element={<Watchlist />} />
                    <Route path="favorites" element={<Favorites />} />
                    <Route path="history" element={<History />} />
                  </Route>
                  <Route path="my-list" element={<Watchlist />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="watch/:slug" element={<Watch />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </LibraryProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
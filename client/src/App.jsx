import { BrowserRouter, Route, Routes, useParams } from "react-router-dom";
import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import MovieDetails from "./pages/public/MovieDetails";
import SeatSelection from "./pages/user/SeatSelection";
import Checkout from "./pages/user/Checkout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminOverview from "./pages/admin/AdminOverview";
import ManageScreens from "./pages/admin/ManageScreens";
import ManageMovies from "./pages/admin/ManageMovies";
import ManageShows from "./pages/admin/ManageShows";
import { useAuth } from "./context/AuthContext";

function MyBookingsPlaceholder() {
  return (
    <div className="p-8 text-center">
      <h1 className="text-2xl font-bold text-ink">My Bookings</h1>
      <p className="mt-2 text-mute-light">Your bookings will appear here.</p>
    </div>
  );
}

function SeatSelectionRoute() {
  const { id } = useParams();
  return <SeatSelection key={id} />;
}

function App() {
  const { loading } = useAuth();

  if (loading) return null;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movies/:id" element={<MovieDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/shows/:id/seats"
          element={
            <ProtectedRoute>
              <SeatSelectionRoute />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout/:showId"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookingsPlaceholder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="screens" element={<ManageScreens />} />
          <Route path="movies" element={<ManageMovies />} />
          <Route path="shows" element={<ManageShows />} />
        </Route>
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

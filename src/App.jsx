import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Packs from "./pages/Packs";
import PackDetail from "./pages/PackDetail";
import Ideas from "./pages/Ideas";
import SharePage from "./pages/SharePage";
import ProtectedRoute from "./components/ProtectedRoute";
import { isAuthenticated } from "./utils/helpers";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to={isAuthenticated() ? "/dashboard" : "/login"} replace />}
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/share/:kind/:slug" element={<SharePage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/packs"
          element={
            <ProtectedRoute>
              <Packs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/packs/:id"
          element={
            <ProtectedRoute>
              <PackDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ideas"
          element={
            <ProtectedRoute>
              <Ideas />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

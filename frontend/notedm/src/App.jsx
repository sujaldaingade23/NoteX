import { Navigate, Route, Routes } from "react-router-dom";
import { LoaderIcon } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import Homepage from "./pages/Homepage.jsx";
import Createpage from "./pages/Createpage.jsx";
import Detelpage from "./pages/Detelpage.jsx";
import AuthPage from "./pages/AuthPage.jsx";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderIcon className="animate-spin size-10 text-success" />
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/auth" replace />;
};

const App = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div
      data-theme="forest"
      className="min-h-screen relative overflow-y-clip h-full w-full"
    >
      <div className="absolute inset-0 -z-10 h-full w-full items-center px-5 py-24 [background:radial-gradient(125%_125%_at_50%_10%,#000_60%,#00FF9D40_100%)]" />
      <Routes>
        <Route
          path="/auth"
          element={isAuthenticated ? <Navigate to="/" replace /> : <AuthPage />}
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Homepage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create"
          element={
            <ProtectedRoute>
              <Createpage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/note/:id"
          element={
            <ProtectedRoute>
              <Detelpage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
};

export default App;
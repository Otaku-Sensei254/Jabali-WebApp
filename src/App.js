
// src/App.js
import React from "react";
import { createBrowserRouter, RouterProvider, Outlet, Navigate } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import Learning from "./pages/Learning";
import Navbar from "./Components/Navbar/Navbar";
import { useAuth } from "./Components/Context/AuthContext";
import Music from "./pages/Music";
import Profiles from "./pages/Profiles";
import Dashboard from "./pages/Dashboard";
import Footer from "./Components/Footer/Footer";
import AuthPage from "./Components/Auth/AuthPage";
import Games from "./pages/Games";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/auth" replace />;
};

// Layout Component for authenticated routes
const AuthenticatedLayout = () => {
  return (
    <>
      <Navbar />
      <main className="content">
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

// Router Configuration
const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/auth",
    element: <AuthPage />,
  },
  {
    path: "/app",
    element: (
      <ProtectedRoute>
        <AuthenticatedLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/app/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "learning",
        element: <Learning />,
      },
      {
        path: "music",
        element: <Music />,
      },
      {
        path: "profiles",
        element: <Profiles />,
      },
      {
        path: "games",
        element: <Games />,
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;

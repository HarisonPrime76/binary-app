import { createBrowserRouter, Navigate } from "react-router";
import Root from "./Root";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { PublicOnlyRoute } from "./components/PublicRoute";
import DefaultDashboard from "./pages/public/Dashboard";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import Dashboard from "./pages/private/Dashboard";
import Account from "./pages/private/Account";
import Wallet from "./pages/private/Wallet";
export const router = createBrowserRouter([
  {
    element: <Root />,
    children: [

      // Pages réservées aux visiteurs non connectés
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: "/", element: <DefaultDashboard /> },
          { path: "/login", element: <Login /> },
          { path: "/register", element: <Register /> }
        ],
      },

      // Pages privées (authentification obligatoire)
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/dashboard", element: <Dashboard /> },
          { path: "/wallet", element: <Wallet /> },
          { path: "/account", element: <Account /> },
        ],
      },

      // Redirection si l'URL n'existe pas
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

import { Routes, Route, Navigate } from "react-router-dom";


import Login from "./pages/login.jsx";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import ProtectedRoute from "./ProtectedRoute";
import Webhooks from "./pages/Webhooks";
import ApiDocs from "./pages/ApiDocs";



export default function App() {
  return (
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/transactions"
          element={
            <ProtectedRoute>
              <Transactions />
            </ProtectedRoute>
          }
        />

        <Route 
        path="/dashboard/webhooks" 
        element={<ProtectedRoute>
              <Webhooks />
            </ProtectedRoute>} 
        />


        <Route 
        path="/dashboard/docs" 
        element={<ProtectedRoute>
              <ApiDocs />
            </ProtectedRoute>} />

        {/* Default */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
  );
}

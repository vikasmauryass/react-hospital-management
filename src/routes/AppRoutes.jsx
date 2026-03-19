import { BrowserRouter, Route, Routes } from "react-router-dom";

import DashboardLayout from "../Layouts/DashboardLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import Doctors from "../pages/Doctors/doctors";
import Login from "../pages/Login";
import DashboardHome from "../pages/dashboard/DashboardHome";
import Permissions from "../pages/permissions/Permissions";
import Pharmacy from "../pages/pharmacy/pharmacy";
import Roles from "../pages/roles/Roles";
import Supplier from "../pages/supplier/Supplier";
import Users from "../pages/users/Users";

function AppRoutes() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <DashboardHome />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Users />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/roles"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Roles />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/permissions"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Permissions />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Pharmacy />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/supplier"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Supplier />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Doctors />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter >
  );
}

export default AppRoutes;
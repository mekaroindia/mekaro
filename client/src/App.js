import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { GoogleOAuthProvider } from '@react-oauth/google';

import CorporateHome from "./pages/CorporateHome";
import Home from "./pages/Home";
import ProductPage from "./pages/ProductPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import Profile from "./pages/Profile";
import Checkout from "./pages/Checkout";
import OrderDetails from "./pages/OrderDetails";
import MyOrders from "./pages/MyOrders";
// Force rebuild
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import FloatingRobot from "./components/FloatingRobot"; // Added
import ScrollToTopButton from "./components/ScrollToTopButton"; // Added
// import "./i18n"; // Import i18n config
import About from "./pages/About";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import ShippingPolicy from "./pages/ShippingPolicy"; // Added
import AdminPriorityOrders from "./pages/admin/AdminPriorityOrders";
import AdminProjectOrders from "./pages/admin/AdminProjectOrders";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminVideos from "./pages/admin/AdminVideos";
import AdminProjects from "./pages/admin/AdminProjects"; // Added
import AdminWorkshopEnquiries from "./pages/admin/AdminWorkshopEnquiries"; // Added
import AdminWorkshops from "./pages/admin/AdminWorkshops"; // Added
import Projects from "./pages/Projects";
import Workshops from "./pages/Workshops";
import TrackOrder from "./pages/TrackOrder";
import CompleteProfile from "./pages/CompleteProfile"; // Added
import OTPVerification from "./pages/OTPVerification";
import ForgotPasswordFlow from "./pages/ForgotPasswordFlow";
import AssistantChat from "./pages/AssistantChat"; // Added
import TutorsAndStaff from "./pages/TutorsAndStaff";
import StaffDetails from "./pages/StaffDetails";
import AdminStaff from "./pages/admin/AdminStaff";
import AdminProjectFiles from "./pages/admin/AdminProjectFiles";
import ProjectFiles from "./pages/ProjectFiles";


function App() {
  // Redefining ProtectedRoute locally as per instruction
  const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem("token");
    if (!token) return <Navigate to="/store/login" replace />;
    return children; // Added return children to complete the component logic
  };

  const renderAdminRoutes = (basePath = "/admin") => (
    <Route path={basePath} element={<AdminLayout />}>
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="overview" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="orders" element={<AdminOrders />} />
      <Route path="users" element={<AdminUsers />} />
      <Route path="staff" element={<AdminStaff />} />
      <Route path="products" element={<AdminProducts />} />
      <Route path="categories" element={<AdminCategories />} />
      <Route path="videos" element={<AdminVideos />} />
      <Route path="projects" element={<AdminProjects />} />
      <Route path="project-files" element={<AdminProjectFiles />} />
      <Route path="enquiries" element={<AdminWorkshopEnquiries />} />
      <Route path="workshops" element={<AdminWorkshops />} />
      <Route path="priority-orders" element={<AdminPriorityOrders />} />
      <Route path="project-orders" element={<AdminProjectOrders />} />
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Route>
  );

  return (
    <GoogleOAuthProvider clientId="733597529233-msuclt8qeide7tgimobj99p0tp397uqd.apps.googleusercontent.com">
      <Router>
        <ToastContainer position="top-center" autoClose={1800} />
        <Routes>
          {/* Corporate Homepage */}
          <Route path="/" element={<CorporateHome />} />

          {/* Store Experience (/store and nested routes) */}
          <Route path="/store" element={<Home />} />
          <Route path="/store/product/:id" element={<ProductPage />} />
          <Route path="/store/login" element={<Login />} />
          <Route path="/store/register" element={<Register />} />
          <Route path="/store/cart" element={<Cart />} />
          <Route path="/store/track-order" element={<TrackOrder />} />
          <Route path="/store/track-order/:orderId" element={<TrackOrder />} />
          <Route path="/store/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/store/order/:id" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
          <Route path="/store/my_orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/store/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/store/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/store/Profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/store/complete-profile" element={<CompleteProfile />} />
          <Route path="/store/verify-otp" element={<OTPVerification />} />
          <Route path="/store/forgot-password" element={<ForgotPasswordFlow />} />
          <Route path="/store/chat" element={<ProtectedRoute><AssistantChat /></ProtectedRoute>} />
          <Route path="/store/projects" element={<Projects />} />
          <Route path="/store/project-files" element={<ProjectFiles />} />
          <Route path="/store/workshops" element={<Workshops />} />
          <Route path="/store/about" element={<About />} />
          <Route path="/store/team" element={<TutorsAndStaff />} />
          <Route path="/store/staff/:id" element={<StaffDetails />} />
          <Route path="/store/contact" element={<Contact />} />
          <Route path="/store/terms" element={<Terms />} />
          <Route path="/store/privacy" element={<Privacy />} />
          <Route path="/store/shipping-policy" element={<ShippingPolicy />} />
          {renderAdminRoutes("/store/admin")}

          {/* Admin & Legacy Top-Level Deep-Link Compatibility */}
          {renderAdminRoutes("/admin")}
          <Route path="/projects" element={<Projects />} />
          <Route path="/project-files" element={<ProjectFiles />} />
          <Route path="/workshops" element={<Workshops />} />
          <Route path="/about" element={<About />} />
          <Route path="/team" element={<TutorsAndStaff />} />
          <Route path="/staff/:id" element={<StaffDetails />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/shipping-policy" element={<ShippingPolicy />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/track-order/:orderId" element={<TrackOrder />} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/order/:id" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
          <Route path="/my_orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/Profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/complete-profile" element={<CompleteProfile />} />
          <Route path="/verify-otp" element={<OTPVerification />} />
          <Route path="/forgot-password" element={<ForgotPasswordFlow />} />
          <Route path="/chat" element={<ProtectedRoute><AssistantChat /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ConditionalStoreAssistant />
        <ScrollToTopButton />
      </Router>
    </GoogleOAuthProvider>
  );
}

function ConditionalStoreAssistant() {
  const location = useLocation();
  if (location.pathname === "/") {
    return null;
  }
  return <FloatingRobot />;
}

export default App;
// Rebuild trigger

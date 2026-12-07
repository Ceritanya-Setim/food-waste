import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { Login } from "./pages/LoginPage";
import { Register } from "./pages/RegisterPage";
import { PickRole } from "./pages/PickRole";
import ConsumerDashboard from "./pages/customer/Dashboard/DashboardCustomer";
import ExploreConsumer from "./pages/customer/Explore/ExploreCustomer";
import ExploreMerchant from "./pages/Merchant/ExploreMerchant";
import ImpactConsumer from "./pages/customer/Impact/ImpactCustomer";
import CartFlow from "./components/customer/Cart/CartCustomer";
import ProfileConsumer from "./components/customer/Profile/ProfileCustomer";
import NavbarConsumer from "./components/customer/Navbar/NavbarCustomer";
import CustomerFooter from "./components/customer/CustomerFooter";
import { MerchantDashboard } from "./pages/Merchant/MerchantDashboard";

function ConsumerCartPage() {
  const [activePage, setActivePage] = useState("cart");
  return (
    <div className="customer-page min-h-screen bg-[#f5f8f1]">
      <NavbarConsumer activePage={activePage} setActivePage={setActivePage} cartCount={0} />
      <CartFlow />
      <CustomerFooter />
    </div>
  );
}

function ConsumerProfilePage() {
  const [activePage, setActivePage] = useState("profile");
  return (
    <div className="customer-page min-h-screen bg-[#f5f8f1]">
      <NavbarConsumer activePage={activePage} setActivePage={setActivePage} cartCount={0} />
      <ProfileConsumer />
      <CustomerFooter />
    </div>
  );
}

function RequireConsumer({ children }) {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (token && role === "consumer") return children;
  if (token && role === "merchant") return <Navigate to="/MerchantDashboard" replace />;
  return <Navigate to="/login" replace state={{ from: { pathname: location.pathname, search: location.search } }} />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/DashboardConsumer" replace />} />
        <Route path="/LoginPage" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/RegisterPage" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/PickRole" element={<PickRole />} />

        {/* Halaman Dashboard sesuai Role */}
        <Route path="/DashboardConsumer" element={<ConsumerDashboard />} />
        <Route path="/CartConsumer" element={<RequireConsumer><ConsumerCartPage /></RequireConsumer>} />
        <Route path="/ProfileConsumer" element={<RequireConsumer><ConsumerProfilePage /></RequireConsumer>} />
        <Route path="/ExploreMerchant" element={<ExploreMerchant />} />
        <Route path="/ExploreConsumer" element={<ExploreConsumer />} />
        <Route path="/ImpactConsumer" element={<ImpactConsumer />} />
        <Route path="/MerchantDashboard" element={<MerchantDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { LanguageProvider } from './context/LanguageContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import MarketplacePage from './pages/public/MarketplacePage';
import ProductDetailPage from './pages/public/ProductDetailPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import CropDoctorPage from './pages/public/CropDoctorPage';
import PriceForecastPage from './pages/public/PriceForecastPage';
import MandiRatesPage from './pages/public/MandiRatesPage';
import SoilHealthPage from './pages/public/SoilHealthPage';
import LogisticsPage from './pages/public/LogisticsPage';
import SchemesPage from './pages/public/SchemesPage';
import ProduceMarketplacePage from './pages/marketplace/ProduceMarketplacePage';
import ProduceDetailPage from './pages/marketplace/ProduceDetailPage';
import BulkLotsPage from './pages/marketplace/BulkLotsPage';
import KrishiSevakPage from './pages/public/KrishiSevakPage';

// Floating Multilingual Agro AI Assistant
import KrushiSahayakAI from './components/KrushiSahayakAI';

// Farmer Pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import AddProductPage from './pages/farmer/AddProductPage';
import MyProductsPage from './pages/farmer/MyProductsPage';
import FarmerBidsPage from './pages/farmer/FarmerBidsPage';
import FarmerOrdersPage from './pages/farmer/FarmerOrdersPage';
import FarmerEarningsPage from './pages/farmer/FarmerEarningsPage';
import FarmerProfilePage from './pages/farmer/FarmerProfilePage';
import FarmerComplaintsPage from './pages/farmer/FarmerComplaintsPage';
import MyProducePage from './pages/farmer/MyProducePage';
import ProduceListingPage from './pages/farmer/ProduceListingPage';
import FarmsPage from './pages/farmer/FarmsPage';
import FarmEditorPage from './pages/farmer/FarmEditorPage';
import FarmDetailsPage from './pages/farmer/FarmDetailsPage';

// Buyer Pages
import BuyerDashboard from './pages/buyer/BuyerDashboard';
import BuyerBidsPage from './pages/buyer/BuyerBidsPage';
import BuyerOrdersPage from './pages/buyer/BuyerOrdersPage';
import BuyerProfilePage from './pages/buyer/BuyerProfilePage';
import BuyerRequirementsPage from './pages/buyer/BuyerRequirementsPage';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerCartPage from './pages/customer/CustomerCartPage';
import CustomerCheckoutPage from './pages/customer/CustomerCheckoutPage';
import CustomerOrdersPage from './pages/customer/CustomerOrdersPage';
import CustomerProfilePage from './pages/customer/CustomerProfilePage';

// Admin Enterprise Pages (Section 28 Complete Map)
import AdminDashboard from './pages/admin/AdminDashboard';
import FarmerVerificationPage from './pages/admin/FarmerVerificationPage';
import BuyerVerificationPage from './pages/admin/BuyerVerificationPage';
import CustomerManagementPage from './pages/admin/CustomerManagementPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import ProductVerificationPage from './pages/admin/ProductVerificationPage';
import AuctionsMonitorPage from './pages/admin/AuctionsMonitorPage';
import BidsMonitorPage from './pages/admin/BidsMonitorPage';
import BuyerIntelligencePage from './pages/admin/BuyerIntelligencePage';
import BuyerDecisionAuditPage from './pages/admin/BuyerDecisionAuditPage';
import PriceIntelligencePage from './pages/admin/PriceIntelligencePage';
import DemandForecastPage from './pages/admin/DemandForecastPage';
import FraudMonitorPage from './pages/admin/FraudMonitorPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import PaymentManagementPage from './pages/admin/PaymentManagementPage';
import LogisticsManagementPage from './pages/admin/LogisticsManagementPage';
import DeliveryManagementPage from './pages/admin/DeliveryManagementPage';
import ComplaintsPage from './pages/admin/ComplaintsPage';
import ReviewManagementPage from './pages/admin/ReviewManagementPage';
import TraceabilityPage from './pages/admin/TraceabilityPage';
import NotificationManagementPage from './pages/admin/NotificationManagementPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';
import SystemHealthPage from './pages/admin/SystemHealthPage';

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes with Navbar and Footer */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/marketplace" element={<MarketplacePage />} />
                <Route path="/marketplace/produce" element={<ProduceMarketplacePage />} />
                <Route path="/produce/:id" element={<ProduceDetailPage />} />
                <Route path="/marketplace/bulk" element={<BulkLotsPage />} />
                <Route path="/marketplace/:id" element={<ProductDetailPage />} />
                <Route path="/crop-doctor" element={<CropDoctorPage />} />
                <Route path="/price-forecast" element={<PriceForecastPage />} />
                <Route path="/mandi-rates" element={<MandiRatesPage />} />
                <Route path="/soil-card" element={<SoilHealthPage />} />
                <Route path="/logistics" element={<LogisticsPage />} />
                <Route path="/schemes" element={<SchemesPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/assistant" element={<KrishiSevakPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              {/* Farmer Dashboard Routes */}
              <Route path="/farmer" element={<DashboardLayout allowedRoles={['FARMER', 'ADMIN']} />}>
                <Route path="dashboard" element={<FarmerDashboard />} />
                <Route path="add-product" element={<AddProductPage />} />
                <Route path="my-products" element={<MyProductsPage />} />
                <Route path="products/:id/bids" element={<FarmerBidsPage />} />
                <Route path="orders" element={<FarmerOrdersPage />} />
                <Route path="earnings" element={<FarmerEarningsPage />} />
                <Route path="complaints" element={<FarmerComplaintsPage />} />
                <Route path="profile" element={<FarmerProfilePage />} />
                <Route path="produce" element={<MyProducePage />} />
                <Route path="produce/new" element={<ProduceListingPage />} />
                <Route path="produce/:id/edit" element={<ProduceListingPage />} />
              </Route>

              <Route path="/farms" element={<DashboardLayout allowedRoles={['FARMER', 'ADMIN']} />}>
                <Route index element={<FarmsPage />} />
                <Route path="new" element={<FarmEditorPage />} />
                <Route path=":id" element={<FarmDetailsPage />} />
                <Route path=":id/edit" element={<FarmEditorPage />} />
              </Route>

              {/* Buyer Dashboard Routes (supports BUYER and TRADER) */}
              <Route path="/buyer" element={<DashboardLayout allowedRoles={['BUYER', 'TRADER', 'ADMIN']} />}>
                <Route path="dashboard" element={<BuyerDashboard />} />
                <Route path="bids" element={<BuyerBidsPage />} />
                <Route path="won-bids" element={<BuyerOrdersPage />} />
                <Route path="orders" element={<BuyerOrdersPage />} />
                <Route path="profile" element={<BuyerProfilePage />} />
                <Route path="requirements" element={<BuyerRequirementsPage />} />
              </Route>

              {/* Legacy Trader redirects to Buyer */}
              <Route path="/trader/*" element={<Navigate to="/buyer/dashboard" replace />} />

              {/* Customer Dashboard Routes */}
              <Route path="/customer" element={<DashboardLayout allowedRoles={['CUSTOMER', 'ADMIN']} />}>
                <Route path="dashboard" element={<CustomerDashboard />} />
                <Route path="cart" element={<CustomerCartPage />} />
                <Route path="checkout" element={<CustomerCheckoutPage />} />
                <Route path="orders" element={<CustomerOrdersPage />} />
                <Route path="profile" element={<CustomerProfilePage />} />
              </Route>

              {/* Admin Governance Enterprise Routes (Section 28) */}
              <Route path="/admin" element={<DashboardLayout allowedRoles={['ADMIN']} />}>
                <Route path="dashboard" element={<AdminDashboard />} />
                
                {/* User Management */}
                <Route path="farmers" element={<FarmerVerificationPage />} />
                <Route path="buyers" element={<BuyerVerificationPage />} />
                <Route path="customers" element={<CustomerManagementPage />} />
                <Route path="users" element={<UserManagementPage />} />

                {/* Marketplace */}
                <Route path="products" element={<ProductVerificationPage />} />
                <Route path="verifications" element={<ProductVerificationPage />} />
                <Route path="auctions" element={<AuctionsMonitorPage />} />
                <Route path="bids" element={<BidsMonitorPage />} />

                {/* Intelligence */}
                <Route path="buyer-intelligence" element={<BuyerIntelligencePage />} />
                <Route path="recommendations" element={<BuyerDecisionAuditPage />} />
                <Route path="price-intelligence" element={<PriceIntelligencePage />} />
                <Route path="demand-forecast" element={<DemandForecastPage />} />
                <Route path="risk-monitor" element={<FraudMonitorPage />} />
                <Route path="fraud-monitor" element={<FraudMonitorPage />} />

                {/* Operations */}
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="payments" element={<PaymentManagementPage />} />
                <Route path="logistics" element={<LogisticsManagementPage />} />
                <Route path="deliveries" element={<DeliveryManagementPage />} />

                {/* Trust & Support */}
                <Route path="complaints" element={<ComplaintsPage />} />
                <Route path="reviews" element={<ReviewManagementPage />} />
                <Route path="traceability" element={<TraceabilityPage />} />

                {/* System */}
                <Route path="notifications" element={<NotificationManagementPage />} />
                <Route path="audit-logs" element={<AuditLogsPage />} />
                <Route path="system-health" element={<SystemHealthPage />} />
                <Route path="analytics" element={<AdminDashboard />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            {/* Global Krushi Sahayak AI Assistant */}
            <KrushiSahayakAI />
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;

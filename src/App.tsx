import { useState } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Login from "./pages/Login";
import Layout from "./components/Layout";
import AdminDashboard from "./pages/Admin/Dashboard";
import AdminProducts from "./pages/Admin/Products";
import AdminAffiliates from "./pages/Admin/Affiliates";
import AdminWithdrawals from "./pages/Admin/Withdrawals";
import AffiliateDashboard from "./pages/Affiliate/Dashboard";
import AffiliateProducts from "./pages/Affiliate/Products";
import AffiliateLinks from "./pages/Affiliate/Links";
import AffiliateWithdrawals from "./pages/Affiliate/Withdrawals";

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderContent = () => {
    if (user.role === "admin") {
      switch (activeTab) {
        case "dashboard": return <AdminDashboard />;
        case "products": return <AdminProducts />;
        case "affiliates": return <AdminAffiliates />;
        case "withdrawals": return <AdminWithdrawals />;
        case "settings": return <div className="p-8 bg-white rounded-3xl border border-gray-100">Configurações em breve...</div>;
        default: return <AdminDashboard />;
      }
    } else {
      switch (activeTab) {
        case "dashboard": return <AffiliateDashboard />;
        case "available-products": return <AffiliateProducts />;
        case "my-links": return <AffiliateLinks />;
        case "withdrawals": return <AffiliateWithdrawals />;
        default: return <AffiliateDashboard />;
      }
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

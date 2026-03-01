import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  CreditCard, 
  LogOut, 
  ChevronRight,
  Menu,
  X,
  Link as LinkIcon,
  ShoppingBag,
  TrendingUp,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const adminMenu = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Produtos", icon: Package },
    { id: "affiliates", label: "Afiliados", icon: Users },
    { id: "withdrawals", label: "Saques", icon: CreditCard },
    { id: "settings", label: "Configurações", icon: Settings },
  ];

  const affiliateMenu = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "available-products", label: "Produtos", icon: ShoppingBag },
    { id: "my-links", label: "Meus Links", icon: LinkIcon },
    { id: "withdrawals", label: "Financeiro", icon: CreditCard },
  ];

  const menu = user?.role === "admin" ? adminMenu : affiliateMenu;

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans text-[#1A1A1A]">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-[#E9ECEF] flex flex-col sticky top-0 h-screen z-50"
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <span className="font-bold text-xl tracking-tight text-indigo-600">AffiliatePro</span>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {menu.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group",
                activeTab === item.id 
                  ? "bg-indigo-50 text-indigo-600 font-semibold" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-colors",
                activeTab === item.id ? "text-indigo-600" : "text-gray-400 group-hover:text-gray-900"
              )} />
              {isSidebarOpen && <span>{item.label}</span>}
              {activeTab === item.id && isSidebarOpen && (
                <motion.div layoutId="active-pill" className="ml-auto">
                  <ChevronRight size={16} />
                </motion.div>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#E9ECEF]">
          <div className={cn("flex items-center gap-3 p-3 rounded-xl", isSidebarOpen ? "bg-gray-50" : "")}>
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold shrink-0">
              {user?.name.charAt(0)}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate capitalize">{user?.role}</p>
              </div>
            )}
          </div>
          <button
            onClick={logout}
            className={cn(
              "w-full flex items-center gap-4 p-3 mt-2 rounded-xl text-red-500 hover:bg-red-50 transition-colors",
              !isSidebarOpen && "justify-center"
            )}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span>Sair</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-20 bg-white border-bottom border-[#E9ECEF] flex items-center justify-between px-8 sticky top-0 z-40">
          <h1 className="text-2xl font-bold capitalize">
            {menu.find(m => m.id === activeTab)?.label || "Dashboard"}
          </h1>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Saldo Disponível</p>
              <p className="text-xl font-bold text-emerald-600">
                R$ {user?.balance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
              </p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

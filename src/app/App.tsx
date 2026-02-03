import { useState } from 'react';
import { DataProvider } from '@/app/context/DataContext';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/app/components/ui/sonner';
import { Button } from '@/app/components/ui/button';
import { DashboardPage } from '@/app/components/DashboardPage';
import { PropertiesPage } from '@/app/components/PropertiesPage';
import { TenantsPage } from '@/app/components/TenantsPage';
import { PaymentsPage } from '@/app/components/PaymentsPage';
import { ElectricityPage } from '@/app/components/ElectricityPage';
import { ExpensesPage } from '@/app/components/ExpensesPage';
import { DocumentsPage } from '@/app/components/DocumentsPage';
import { SettingsPage } from '@/app/components/SettingsPage';
import { ReportsPage } from '@/app/components/ReportsPage';
import { LoginPage } from '@/app/components/LoginPage';
import { AuthProvider, useAuth } from '@/app/context/AuthProvider';
import {
  LayoutDashboard,
  Home,
  Users,
  IndianRupee,
  Zap,
  TrendingDown,
  FileText,
  Menu,
  X,
  Moon,
  Sun,
  LogOut,
  FolderOpen,
  Settings,
} from 'lucide-react';
import { useTheme } from 'next-themes';

type Page = 'dashboard' | 'properties' | 'tenants' | 'payments' | 'electricity' | 'expenses' | 'documents' | 'reports' | 'settings';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();

  const menuItems = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'properties' as Page, label: 'Properties', icon: Home },
    { id: 'tenants' as Page, label: 'Tenants', icon: Users },
    { id: 'payments' as Page, label: 'Payments', icon: IndianRupee },
    { id: 'electricity' as Page, label: 'Electricity', icon: Zap },
    { id: 'expenses' as Page, label: 'Expenses', icon: TrendingDown },
    { id: 'documents' as Page, label: 'Documents', icon: FolderOpen },
    { id: 'reports' as Page, label: 'Reports', icon: FileText },
    { id: 'settings' as Page, label: 'Settings', icon: Settings },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'properties':
        return <PropertiesPage />;
      case 'tenants':
        return <TenantsPage />;
      case 'payments':
        return <PaymentsPage />;
      case 'electricity':
        return <ElectricityPage />;
      case 'expenses':
        return <ExpensesPage />;
      case 'documents':
        return <DocumentsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <h1 className="text-lg font-bold">Rent Manager</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-card border-r transition-transform duration-300 z-40 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
      >
        <div className="p-6 border-b flex-none hidden lg:flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Rent Manager</h1>
            <p className="text-sm text-muted-foreground">Landlord Dashboard</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2 mt-16 lg:mt-0">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t flex-none bg-card">
          <Button
            variant="ghost"
            className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 mb-2"
            onClick={() => signOut()}
          >
            <LogOut className="h-5 w-5 mr-3" />
            Sign Out
          </Button>
          <div className="text-xs text-muted-foreground text-center">
            <p>© 2026 Rent Manager</p>
            <p className="mt-1">Version 1.0.0</p>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        <div className="p-6 pt-20 lg:pt-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <AuthProvider>
        <DataProvider>
          <AppContent />
          <Toaster />
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

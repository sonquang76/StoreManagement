import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/ToastContainer';
import { BottomNav } from './components/layout/BottomNav';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { DebtModal } from './components/modals/DebtModal';
import { CreateCatalogItemModal, QuickImportModal, ScrapModal } from './components/modals/InventoryModals';
import { LoginModal } from './components/modals/LoginModal';
import { OrderModal } from './components/modals/OrderModal';
import { OrderSlipModal } from './components/modals/OrderSlipModal';
import { AppProvider, useApp } from './context/AppContext';
import { CatalogPage } from './pages/CatalogPage';
import { CustomersDebtPage } from './pages/CustomersDebtPage';
import { OrdersPage } from './pages/OrdersPage';
import { PayrollPage, SettingsPage } from './pages/PayrollSettingsPage';
import { ProgressPage } from './pages/ProgressPage';
import { ReportsPage } from './pages/ReportsPage';
import { LandingPage } from './pages/auth/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AccountantDashboard } from './pages/dashboards/AccountantDashboard';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';
import { StaffDashboard } from './pages/dashboards/StaffDashboard';

function MainLayout() {
  const { isAuthenticated, isApiMode, authView, currentUser, activeTab, activeModal } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        {authView === 'login' ? (
          <LoginPage />
        ) : authView === 'register' ? (
          <RegisterPage />
        ) : (
          <LandingPage />
        )}
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    if (activeTab === 'dashboard') {
      if (currentUser.role === 'Admin') return <AdminDashboard />;
      if (currentUser.role === 'Staff') return <StaffDashboard />;
      return <AccountantDashboard />;
    }
    if (activeTab === 'orders') return <OrdersPage />;
    if (activeTab === 'progress') return <ProgressPage />;
    if (activeTab === 'catalog') return <CatalogPage />;
    if (activeTab === 'customers') return <CustomersDebtPage mode="customers" />;
    if (activeTab === 'debt') return <CustomersDebtPage mode="debt" />;
    if (activeTab === 'reports') return <ReportsPage />;
    if (activeTab === 'payroll') return <PayrollPage />;
    return <SettingsPage />;
  };

  const renderModal = () => {
    if (!activeModal) return null;
    switch (activeModal.type) {
      case 'login':
        return <LoginModal />;
      case 'new-order':
        return <OrderModal />;
      case 'order-slip':
        return <OrderSlipModal orderId={activeModal.orderId} />;
      case 'debt-payment':
        return <DebtModal initialCustId={activeModal.custId} />;
      case 'scrap':
        return <ScrapModal mode={activeModal.mode} />;
      case 'quick-import':
        return <QuickImportModal />;
      case 'create-catalog-item':
        return <CreateCatalogItemModal />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 min-h-screen pb-24 lg:pb-0">
        <TopHeader />
        <main className="flex-1 w-full max-w-[1680px] mx-auto px-5 sm:px-8 py-7">{renderPage()}</main>
        <footer className="w-full max-w-[1680px] mx-auto px-5 sm:px-8 py-5 border-t border-[#EDE6DD] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#99877A]">
          <div>
            {isApiMode
              ? 'API Live · Kho & Danh mục đồng bộ PostgreSQL (.NET 10)'
              : 'Cập nhật lúc 09:41 · Dữ liệu minh họa'}
          </div>
          <div>Xưởng 360 / Quản lý gọn, vận hành tốt</div>
        </footer>
      </div>

      <BottomNav />
      {renderModal()}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </ErrorBoundary>
  );
}

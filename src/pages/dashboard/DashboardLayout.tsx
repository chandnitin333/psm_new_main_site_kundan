import { useState, useMemo, useEffect, Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PageSkeleton from '../../components/common/PageSkeleton';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';
import PageTracker from '../../components/PageTracker';
import ScrollToTop from '../../components/ScrollToTop';
import GramSahayak from '../../components/assistant/GramSahayak';
import CitizenNotifBell from '../../components/CitizenNotifBell';
import { DASHBOARD_MENU_ITEMS, CITIZEN_MENU_ITEMS } from '../../constants/menuItems';
import { filterMenuItems, isCitizen, can } from '../../utils/permissions';
import { loadGpSettings } from '../../utils/gpSettings';
import { isInApp } from '../../utils/inApp';
import type { DashboardLayoutProps } from '../../interfaces/dashboard/DashboardLayout.types';

const DashboardLayout = ({ onLogout }: DashboardLayoutProps) => {
  const { pathname } = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // Android app: its own app bar + left drawer → no website header/sidebar (one menu only)
  const inApp = useMemo(() => isInApp(), []);

  // Citizens get only their own "माझी मालमत्ता" menu; everyone else gets the
  // regular dashboard menu filtered by their permissions.
  const menuItems = useMemo(
    () => (isCitizen() ? CITIZEN_MENU_ITEMS : filterMenuItems(DASHBOARD_MENU_ITEMS)),
    [],
  );

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // cache GP operational settings (receipt header/footer, late-fee) for sync use
  useEffect(() => { loadGpSettings(); }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900">
      <ScrollToTop />
      <PageTracker />
      {!inApp && (
        <Header
          isAuthenticated={true}
          menuItems={menuItems}
          onLogout={onLogout}
          onToggleSidebar={toggleSidebar}
        />
      )}

      <div className={`flex-1 print:pt-0 ${inApp ? '' : 'pt-16'}`}>

        {/* Sidebar */}
        {!inApp && (
          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            menuItems={menuItems}
          />
        )}

        {/* Main Content */}
        <main className={`transition-all duration-300 bg-white dark:bg-gray-900 print:!pr-0 ${isSidebarOpen ? 'lg:pr-64' : 'pr-0'}`}>
          <div className={`bg-white dark:bg-gray-900 print:max-w-none print:px-0 ${inApp ? 'psm-app-page w-full' : 'container mx-auto px-4'}`}>
            {/* page code loads on demand (code splitting) → skeleton meanwhile; smooth fade-in per page */}
            <Suspense fallback={<PageSkeleton />}>
              <div key={pathname} className="psm-page-enter">
                <Outlet />
              </div>
            </Suspense>
          </div>
        </main>
      </div>

      {/* AI-free guided assistant — floating; permission-gated (ग्राम सहायक) */}
      {can('gram_sahayak', 'view') && <GramSahayak />}

      {/* Citizen-only floating सूचना bell with unread count */}
      {isCitizen() && <CitizenNotifBell />}
    </div>
  );
};

export default DashboardLayout;

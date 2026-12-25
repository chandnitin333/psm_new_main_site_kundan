import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PageSkeleton from '../common/PageSkeleton';
import Header from './Header';
import Footer from './Footer';
import ScrollToTop from '../ScrollToTop';
import { PUBLIC_MENU_ITEMS } from '../../constants/menuItems';

const PublicLayout = () => {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900">
      <ScrollToTop />
      <Header isAuthenticated={false} menuItems={PUBLIC_MENU_ITEMS} />
      <main className="flex-1 pt-16 bg-white dark:bg-gray-900">
        <Suspense fallback={<div className="container mx-auto px-4"><PageSkeleton /></div>}>
          <div key={pathname} className="psm-page-enter">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;

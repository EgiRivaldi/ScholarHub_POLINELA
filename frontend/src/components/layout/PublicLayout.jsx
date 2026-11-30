import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CursorFollower from '@/components/public/CursorFollower';
import PublicSearchProvider from '@/context/PublicSearchContext';
import { resetWindowScrollInstant } from '@/lib/utils';

export default function PublicLayout() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    resetWindowScrollInstant();
  }, [pathname]);

  return (
    <PublicSearchProvider>
      <div className="flex min-h-screen flex-col relative overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#00478f] focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
        >
          Lewati ke konten utama
        </a>
        <CursorFollower />
        <Navbar />
        <main id="main-content" className="flex-1 pt-16 relative z-10">
          <Outlet />
        </main>
        <Footer />
      </div>
    </PublicSearchProvider>
  );
}

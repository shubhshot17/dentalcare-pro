import { Suspense } from 'react';
import { AnimatePresence } from 'motion/react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageTransition } from '../components/motion/PageTransition';

function PreviewLayout() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition key={location.pathname}>
        <Suspense fallback={<div className="route-loading" role="status">Loading preview…</div>}>
          <Outlet />
        </Suspense>
      </PageTransition>
    </AnimatePresence>
  );
}

export default PreviewLayout;

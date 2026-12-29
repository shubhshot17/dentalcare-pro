import { Suspense, useEffect, useRef } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageTransition } from '../motion/PageTransition';

function PageLoading() {
  return <div className="route-loading" role="status">Loading page…</div>;
}

export default function AnimatedOutlet() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    if (previousPath.current === location.pathname) {
      return;
    }

    previousPath.current = location.pathname;
    if (shouldReduceMotion) {
      window.scrollTo(0, 0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, shouldReduceMotion]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition key={location.pathname}>
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </PageTransition>
    </AnimatePresence>
  );
}

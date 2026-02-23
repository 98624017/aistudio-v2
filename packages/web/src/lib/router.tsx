import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import { MainLayout } from "../components/layout/MainLayout";
import { AuthGuard } from "../components/shared/AuthGuard";

/** Lazy-loaded page components for code splitting */
const HomePage = lazy(() =>
  import("../pages/HomePage").then((m) => ({ default: m.HomePage })),
);
const AIToolsPage = lazy(() =>
  import("../pages/AIToolsPage").then((m) => ({ default: m.AIToolsPage })),
);
const PricingPage = lazy(() =>
  import("../pages/PricingPage").then((m) => ({ default: m.PricingPage })),
);
const HistoryPage = lazy(() =>
  import("../pages/HistoryPage").then((m) => ({ default: m.HistoryPage })),
);
const CommunityPage = lazy(() =>
  import("../pages/CommunityPage").then((m) => ({ default: m.CommunityPage })),
);

function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route
            index
            element={
              <Suspense fallback={<PageLoader />}>
                <HomePage />
              </Suspense>
            }
          />
          <Route
            path="aitools"
            element={
              <Suspense fallback={<PageLoader />}>
                <AuthGuard>
                  <AIToolsPage />
                </AuthGuard>
              </Suspense>
            }
          />
          <Route
            path="pricing"
            element={
              <Suspense fallback={<PageLoader />}>
                <PricingPage />
              </Suspense>
            }
          />
          <Route
            path="history"
            element={
              <Suspense fallback={<PageLoader />}>
                <AuthGuard>
                  <HistoryPage />
                </AuthGuard>
              </Suspense>
            }
          />
          <Route
            path="community"
            element={
              <Suspense fallback={<PageLoader />}>
                <CommunityPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

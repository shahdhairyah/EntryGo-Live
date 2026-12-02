import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/layouts/AppLayout";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

const LandingPage = lazy(() =>
  import("@/pages/public/LandingPage").then((m) => ({ default: m.LandingPage }))
);
const LoginPage = lazy(() =>
  import("@/pages/public/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const AuthCallbackPage = lazy(() =>
  import("@/pages/public/AuthCallbackPage").then((m) => ({ default: m.AuthCallbackPage }))
);
const PrivacyPage = lazy(() =>
  import("@/pages/public/PrivacyPage").then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import("@/pages/public/TermsPage").then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import("@/pages/public/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);

const DashboardPage = lazy(() =>
  import("@/pages/organiser/DashboardPage").then((m) => ({ default: m.DashboardPage }))
);
const EventsListPage = lazy(() =>
  import("@/pages/organiser/EventsListPage").then((m) => ({ default: m.EventsListPage }))
);
const EventFormPage = lazy(() =>
  import("@/pages/organiser/EventFormPage").then((m) => ({ default: m.EventFormPage }))
);
const EventDetailPage = lazy(() =>
  import("@/pages/organiser/EventDetailPage").then((m) => ({ default: m.EventDetailPage }))
);
const SettingsPage = lazy(() =>
  import("@/pages/organiser/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);

const PassPage = lazy(() =>
  import("@/pages/attendee/PassPage").then((m) => ({ default: m.PassPage }))
);
const GatePage = lazy(() =>
  import("@/pages/gate/GatePage").then((m) => ({ default: m.GatePage }))
);

function withSuspense(node: React.ReactNode) {
  return (
    <Suspense
      fallback={
        <div className="py-8">
          <LoadingSkeleton className="h-64 w-full" />
        </div>
      }
    >
      {node}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: withSuspense(<LandingPage />) },
      { path: "/login", element: withSuspense(<LoginPage />) },
      { path: "/auth/callback", element: withSuspense(<AuthCallbackPage />) },
      { path: "/privacy", element: withSuspense(<PrivacyPage />) },
      { path: "/terms", element: withSuspense(<TermsPage />) },
      { path: "/p", element: withSuspense(<PassPage />) },
      { path: "/p/*", element: withSuspense(<PassPage />) },
      { path: "/gate", element: withSuspense(<GatePage />) },
      { path: "/gate/*", element: withSuspense(<GatePage />) },
      { path: "/admin/*", element: <Navigate to="/" replace /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/dashboard", element: withSuspense(<DashboardPage />) },
          { path: "/events", element: withSuspense(<EventsListPage />) },
          { path: "/events/new", element: withSuspense(<EventFormPage />) },
          { path: "/events/:eventId", element: withSuspense(<EventDetailPage />) },
          { path: "/events/:eventId/edit", element: withSuspense(<EventFormPage />) },
          { path: "/settings", element: withSuspense(<SettingsPage />) }
        ]
      },
      { path: "*", element: withSuspense(<NotFoundPage />) }
    ]
  }
]);

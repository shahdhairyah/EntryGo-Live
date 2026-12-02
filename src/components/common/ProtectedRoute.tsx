import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";

export function ProtectedRoute() {
  const { user, loading, configError } = useAuth();
  const location = useLocation();

  if (configError) {
    return <ErrorState title="Configuration Error" message={configError} />;
  }

  if (loading) {
    return (
      <div className="space-y-4 py-8">
        <LoadingSkeleton className="h-16 w-full" />
        <LoadingSkeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

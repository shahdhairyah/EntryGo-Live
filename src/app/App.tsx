import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { AppProviders } from "./providers";
import { router } from "./router";

export function App() {
  useEffect(() => {
    // Legacy hash compatibility: /#/e/EVENT_ID -> /events/EVENT_ID
    const hash = window.location.hash;
    const match = hash.match(/^#\/e\/([0-9a-f-]{36})(\/edit)?$/i);
    if (match) {
      const target = `/events/${match[1]}${match[2] || ""}`;
      void router.navigate(target, { replace: true });
    }
  }, []);

  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}

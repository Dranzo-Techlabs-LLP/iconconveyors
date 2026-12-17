import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "./index.css";
import App from "./App.tsx";

// The admin panel is a separate download, so visitors never pay for it.
// eslint-disable-next-line react-refresh/only-export-components
const Admin = lazy(() => import("./admin/Admin.tsx"));
const isAdmin = window.location.pathname.replace(/\/+$/, "") === "/admin";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>
);

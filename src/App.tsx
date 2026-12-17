import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import QuickContact from "./components/QuickContact";
import { ContentProvider } from "./data/ContentContext";
import { ProductsProvider } from "./data/ProductsContext";
import { useLocation } from "./lib/router";
import Catalogue from "./pages/Catalogue";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import ProductPage from "./pages/ProductPage";

function decoded(part: string) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part; // a mangled address is simply an unknown machine
  }
}

/** Links from outside such as /#contact: the browser looks for the section before React has drawn it. */
function useOpeningSection() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id || window.scrollY > 0) return;
    let moved = false;
    const stop = () => {
      moved = true;
    };
    const jump = () => {
      if (!moved) document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const events = ["wheel", "touchstart", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
    jump();
    void document.fonts.ready.then(jump); // text settles when the typeface arrives
    return () => events.forEach((e) => window.removeEventListener(e, stop));
  }, []);
}

function Page({ path }: { path: string }) {
  if (path === "/" || /^\/index\.\w+$/.test(path)) return <Home />;
  if (path === "/conveyors") return <Catalogue />;
  if (path === "/privacy") return <Privacy />;
  const machine = /^\/conveyors\/([^/]+)$/.exec(path);
  if (machine) return <ProductPage id={decoded(machine[1])} />;
  return <NotFound />;
}

export default function App() {
  const { path } = useLocation();
  useOpeningSection();
  return (
    <MotionConfig reducedMotion="user">
      <ContentProvider>
        <ProductsProvider>
          <div className="min-h-screen overflow-x-clip bg-white text-brand-900">
            <a
              href="#main"
              className="sr-only z-[70] rounded-md bg-white px-5 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            >
              Skip to content
            </a>
            <Navbar />
            <main id="main">
              <Page path={path} />
            </main>
            <Footer />
            <QuickContact />
          </div>
        </ProductsProvider>
      </ContentProvider>
    </MotionConfig>
  );
}

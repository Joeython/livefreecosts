import { useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import MapPage from "./components/MapPage";
import BillsPage from "./components/BillsPage";
import RecordsPage from "./components/RecordsPage";
import ProfilePage from "./components/ProfilePage";
import MethodologyPage from "./components/MethodologyPage";
import SourcesPage from "./components/SourcesPage";
import { useHashRoute } from "./lib/router";

export default function App() {
  const parts = useHashRoute();
  const [page, arg] = parts;

  // Scroll to a sub-section (e.g. #/methodology/corrections) or to the top on page change.
  useEffect(() => {
    if (arg && (page === "methodology" || page === "sources")) {
      const t = window.setTimeout(() => {
        document.getElementById(arg)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 30);
      return () => window.clearTimeout(t);
    }
    if (page !== "flag") window.scrollTo({ top: 0 });
  }, [page, arg]);

  let body;
  let active = "map";
  if (page === "bills") {
    body = <BillsPage />;
    active = "bills";
  } else if (page === "records" && arg) {
    body = <ProfilePage id={arg} />;
    active = "records";
  } else if (page === "records") {
    body = <RecordsPage />;
    active = "records";
  } else if (page === "methodology") {
    body = <MethodologyPage />;
    active = "methodology";
  } else if (page === "sources") {
    body = <SourcesPage />;
    active = "sources";
  } else {
    body = <MapPage selectedId={page === "flag" ? arg ?? null : null} />;
  }

  return (
    <div className="app">
      <Header active={active} />
      <main className="main">{body}</main>
      <Footer />
    </div>
  );
}

import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AmbientBackground from "../components/effects/AmbientBackground";

const MainLayout = () => {
  const { pathname } = useLocation();

  return (
    <div className="relative flex min-h-screen flex-col">
      <AmbientBackground />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:shadow dark:focus:bg-dark-800"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="relative z-10 flex-grow">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;

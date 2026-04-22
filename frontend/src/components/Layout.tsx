import React from "react";
import { useLocation } from "react-router-dom";
import Navigation from "./Navigation";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const hideNavigation = ["/login", "/signup"].includes(location.pathname);

  return (
    <div className="min-h-screen bg-background">
      {!hideNavigation && <Navigation />}
      <main className={hideNavigation ? "" : "pt-16"}>
        {children}
      </main>
    </div>
  );
};

export default Layout;
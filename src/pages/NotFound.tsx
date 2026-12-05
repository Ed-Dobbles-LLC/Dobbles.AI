import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#F1F4F8" }}>
      <div className="text-center" style={{ fontFamily: "'Montserrat', sans-serif" }}>
        <h1 className="text-4xl font-bold mb-4" style={{ color: "#334155" }}>404</h1>
        <p className="text-xl mb-4" style={{ color: "#596678" }}>
          Oops! Page not found
        </p>
        <a href="/" style={{ color: "#00704A", textDecoration: "underline" }}>
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;

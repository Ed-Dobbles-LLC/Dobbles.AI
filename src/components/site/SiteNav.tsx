import { Link } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";

interface NavLinkDef {
  label: string;
  to: string;
  external?: boolean;
}

const NAV_LINKS: NavLinkDef[] = [
  { label: "Operating System", to: "/operating-system" },
  { label: "Field Guides", to: "/field-guides" },
  { label: "Field Notes", to: "/field-notes" },
  { label: "Playbook", to: "/playbook" },
  { label: "LinkedIn", to: "https://www.linkedin.com/in/ed-dobbles/", external: true },
  { label: "Login", to: "/login" },
];

const linkBase: React.CSSProperties = {
  fontFamily: "Montserrat, sans-serif",
  fontWeight: 600,
  fontSize: "13px",
  letterSpacing: "0.01em",
  color: "rgba(255,255,255,0.80)",
  textDecoration: "none",
  transition: "color 150ms ease",
};

function NavItem({ link, onClick }: { link: NavLinkDef; onClick?: () => void }) {
  const commonProps = {
    className: "site-nav-link",
    style: linkBase,
    onClick,
  };

  if (link.external) {
    return (
      <a href={link.to} target="_blank" rel="noopener noreferrer" {...commonProps}>
        {link.label}
      </a>
    );
  }
  return (
    <Link to={link.to} {...commonProps}>
      {link.label}
    </Link>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState(false);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "#1C3563",
        borderBottom: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      <div
        style={{
          maxWidth: "1080px",
          margin: "0 auto",
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link
          to="/"
          style={{
            textDecoration: "none",
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 700,
            fontSize: "18px",
            letterSpacing: "0.02em",
          }}
          onClick={() => setOpen(false)}
        >
          <span style={{ color: "#FFFFFF" }}>Dobbles</span>
          <span style={{ color: "#50BB80" }}>.AI</span>
        </Link>

        <nav className="site-nav-desktop" style={{ gap: "28px", alignItems: "center" }}>
          {NAV_LINKS.map((link) => (
            <NavItem key={link.to} link={link} />
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="site-nav-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          style={{
            background: "transparent",
            border: "none",
            color: "#FFFFFF",
            padding: "10px",
            margin: "-10px",
            cursor: "pointer",
            alignItems: "center",
            justifyContent: "center",
            touchAction: "manipulation",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <span style={{ pointerEvents: "none", display: "inline-flex" }}>
            {open ? <X size={24} /> : <Menu size={24} />}
          </span>
        </button>
      </div>

      {open && (
        <div
          className="site-nav-mobile-panel"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.12)",
            background: "#1C3563",
          }}
        >
          <div
            style={{
              maxWidth: "1080px",
              margin: "0 auto",
              padding: "12px 24px 20px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            {NAV_LINKS.map((link) => (
              <div key={link.to} style={{ padding: "10px 0" }}>
                <NavItem link={link} onClick={() => setOpen(false)} />
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .site-nav-link:hover { color: #FFFFFF !important; }
        .site-nav-desktop { display: none; }
        .site-nav-toggle { display: inline-flex; }
        @media (min-width: 768px) {
          .site-nav-desktop { display: flex; }
          .site-nav-toggle { display: none; }
          .site-nav-mobile-panel { display: none; }
        }
      `}</style>
    </header>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LeafIcon, CartIcon } from "../../Icons";

const links = [
  { id: "dashboard", label: "Beranda", path: "/DashboardConsumer" },
  { id: "explore", label: "Jelajahi", path: "/ExploreConsumer" },
  { id: "impact", label: "Dampak", path: "/ImpactConsumer" },
];

export default function Navbar({ activePage, setActivePage, cartCount = 0 }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const goToPage = (page, path) => {
    setActivePage(page);
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="customer-nav">
      <div className="customer-nav-inner">
        <button type="button" onClick={() => goToPage("dashboard", "/DashboardConsumer")} className="flex shrink-0 items-center gap-3 text-left" aria-label="FoodSave - kembali ke beranda">
          <span className="customer-brand-mark"><LeafIcon /></span>
          <span>
            <span className="block text-lg font-extrabold leading-tight tracking-tight text-slate-900">FoodSave</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700">Save food, save tomorrow</span>
          </span>
        </button>
        <nav className="customer-nav-links hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {links.map((link) => (
            <button key={link.id} type="button" onClick={() => goToPage(link.id, link.path)} className={`customer-nav-link ${activePage === link.id ? "is-active" : ""}`} aria-current={activePage === link.id ? "page" : undefined}>
              {link.label}
            </button>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => goToPage("cart", "/CartConsumer")} className="customer-icon-button relative" aria-label={`Keranjang, ${cartCount} item`}>
            <CartIcon />
            {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-700 px-1 text-[10px] font-extrabold text-white">{cartCount}</span>}
          </button>
          <button type="button" onClick={() => goToPage("profile", "/ProfileConsumer")} className={`grid h-10 w-10 place-items-center rounded-full border text-xs font-extrabold transition ${activePage === "profile" ? "border-emerald-700 bg-emerald-700 text-white" : "border-emerald-100 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"}`} aria-label="Buka profil">DB</button>
          <button type="button" onClick={() => setMenuOpen((open) => !open)} className="customer-icon-button md:hidden" aria-expanded={menuOpen} aria-label="Toggle navigasi">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
        {menuOpen && (
          <nav className="customer-mobile-menu absolute left-0 right-0 top-full border-t border-emerald-50 bg-white px-4 py-3 shadow-lg md:hidden" aria-label="Navigasi mobile">
            {links.map((link) => <button key={link.id} type="button" onClick={() => goToPage(link.id, link.path)} className={`block w-full rounded-xl px-4 py-3 text-left text-sm font-bold ${activePage === link.id ? "bg-emerald-50 text-emerald-800" : "text-slate-600 hover:bg-slate-50"}`}>{link.label}</button>)}
          </nav>
        )}
      </div>
    </header>
  );
}

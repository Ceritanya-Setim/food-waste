import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LeafIcon, CartIcon } from "../../Icons";
import { getRole, getToken, imageURL } from "../../../services/api";
import { customerAPI } from "../../../services/customer-api";

const links = [
  { id: "dashboard", label: "Beranda", path: "/DashboardConsumer" },
  { id: "explore", label: "Jelajahi", path: "/ExploreConsumer" },
  { id: "impact", label: "Dampak", path: "/ImpactConsumer" },
];

export default function Navbar({ activePage, setActivePage, cartCount = 0 }) {
  const navigate = useNavigate();
  const isConsumer = Boolean(getToken()) && getRole() === "customer";
  const [profile, setProfile] = useState(null);
  const [failedImageURL, setFailedImageURL] = useState("");

  useEffect(() => {
    if (!isConsumer) return undefined;
    let cancelled = false;
    const handleProfileUpdate = (event) => {
      setProfile(event.detail);
    };

    customerAPI.getProfile()
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch((error) => {
        if (!cancelled) console.error("Gagal memuat profil untuk navbar:", error);
      });

    window.addEventListener("customer-profile-updated", handleProfileUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener("customer-profile-updated", handleProfileUpdate);
    };
  }, [isConsumer]);

  const goToPage = (page, path) => {
    setActivePage?.(page);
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
          {isConsumer ? (
            <>
              <button type="button" onClick={() => goToPage("cart", "/CartConsumer")} className="customer-icon-button relative" aria-label="Pesanan saya">
                <CartIcon />
                {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-700 px-1 text-[10px] font-extrabold text-white">{cartCount}</span>}
              </button>
              <button
                type="button"
                onClick={() => goToPage("profile", "/ProfileConsumer")}
                className={`grid h-10 w-10 place-items-center overflow-hidden rounded-full border text-xs font-extrabold transition ${activePage === "profile" ? "border-emerald-700 ring-2 ring-emerald-100" : "border-emerald-100 hover:border-emerald-400"}`}
                aria-label={`Buka profil${profile?.full_name ? ` ${profile.full_name}` : ""}`}
                title={profile?.full_name || "Profil"}
              >
                {profile?.profile_image_url && imageURL(profile.profile_image_url) !== failedImageURL ? (
                  <img
                    src={imageURL(profile.profile_image_url)}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={() => setFailedImageURL(imageURL(profile.profile_image_url))}
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center bg-emerald-50 text-emerald-900">
                    {(profile?.full_name || "U").trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
                  </span>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/login", { state: { from: { pathname: links.find((link) => link.id === activePage)?.path || "/DashboardConsumer" } } })}
              className="rounded-full bg-[#163d2b] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#26734d]"
            >
              Masuk
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

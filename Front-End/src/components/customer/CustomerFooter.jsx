import { LeafIcon } from "../Icons";

const groups = [
  { title: "Jelajahi", links: [{ label: "Beranda", href: "/DashboardConsumer" }, { label: "Semua Paket", href: "/ExploreConsumer" }, { label: "Dampak FoodSave", href: "/ImpactConsumer" }] },
  { title: "Akun", links: [{ label: "Pesanan Saya", href: "/CartConsumer" }, { label: "Profil Saya", href: "/ProfileConsumer" }] },
];

export default function CustomerFooter() {
  return (
    <footer className="customer-footer">
      <div className="customer-footer-inner">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <span className="customer-brand-mark"><LeafIcon /></span>
              <div>
                <p className="text-lg font-extrabold tracking-tight text-slate-900">FoodSave</p>
                <p className="text-xs font-medium text-slate-500">Good food. Better future.</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-500">Selamatkan makanan surplus, nikmati harga lebih baik, dan ambil langsung dari merchant pilihanmu.</p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            {groups.map((group) => (
              <div key={group.title}>
                <h3 className="mb-4 text-sm font-bold text-slate-900">{group.title}</h3>
                <ul className="space-y-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="text-sm text-slate-500 transition hover:text-emerald-700">{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 border-t border-slate-100 pt-5 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} FoodSave. Bersama mengurangi food waste.
        </div>
      </div>
    </footer>
  );
}

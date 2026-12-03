import { LeafIcon } from "../Icons";

const groups = [
  { title: "Jelajahi", links: ["Temukan Makanan", "Cara Kerja", "Dampak Lingkungan"] },
  { title: "Bantuan", links: ["Pusat Bantuan", "Hubungi Kami", "FAQ"] },
  { title: "Informasi", links: ["Syarat & Ketentuan", "Kebijakan Privasi"] },
];

export default function CustomerFooter() {
  return (
    <footer className="customer-footer">
      <div className="customer-footer-inner">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <span className="customer-brand-mark"><LeafIcon /></span>
              <div>
                <p className="text-lg font-extrabold tracking-tight text-slate-900">FoodSave</p>
                <p className="text-xs font-medium text-slate-500">Good food. Better future.</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-500">
              Selamatkan makanan berkualitas, nikmati harga lebih baik, dan ikut mengurangi limbah makanan.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {groups.map((group) => (
              <div key={group.title}>
                <h3 className="mb-4 text-sm font-bold text-slate-900">{group.title}</h3>
                <ul className="space-y-3">
                  {group.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-slate-500 transition hover:text-emerald-700">{link}</a>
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

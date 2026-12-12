import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCustomerDestination } from "../services/auth-routing";

// ── ICONS ──────────────────────────────────────────────
const LeafIcon = () => (
  <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
    <path d="M17 8C8 10 5.9 16.17 3.82 19.34L5.71 21l1-1C7.38 19.33 8 19 9 19c2 0 4-2 6-2s3.5 1 3.5 1L21 14c0-6-4-6-4-6z" />
  </svg>
);

const EyeIcon = ({ open }) =>
  open ? (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

// ── COMPONENT ──────────────────────────────────────────
export const Register = ({ onContinue, initialRegistration }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(() => ({
    name: initialRegistration?.full_name || "",
    phone: initialRegistration?.phone_number || "",
    email: initialRegistration?.email || "",
    password: initialRegistration?.password || "",
    confirmPassword: initialRegistration?.password || "",
    agree: false,
  }));
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (error) setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (form.password !== form.confirmPassword) {
      setError("Password dan konfirmasi password tidak sama.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password minimal harus terdiri dari 6 karakter.");
      return;
    }
    if (typeof onContinue !== "function") {
      setError("Alur registrasi belum siap. Silakan muat ulang halaman.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      onContinue({
        full_name: form.name.trim(),
        phone_number: form.phone.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      navigate("/PickRole", { state: { from: getCustomerDestination(location.state?.from) } });
    } catch (err) {
      setError(err.message || "Data registrasi gagal disiapkan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#26734d] focus:bg-white focus:ring-2 focus:ring-[#26734d]/20 transition";

  const inputWithIconClass =
    "w-full pl-4 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#26734d] focus:bg-white focus:ring-2 focus:ring-[#26734d]/20 transition";

  return (
    <div className="flex min-h-screen font-sans bg-white">
      {/* ── LEFT PANEL ── */}
      <div className="hidden md:flex w-1/2 relative overflow-hidden flex-shrink-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#75a982] via-[#26734d] to-[#163d2b]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/50" />
        <div className="relative z-10 flex flex-col justify-end h-full p-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 bg-white/15 rounded-xl flex items-center justify-center">
              <LeafIcon />
            </div>
            <span className="text-white text-xl font-bold">FoodSave</span>
          </div>
          <h2 className="text-white text-4xl font-extrabold leading-tight tracking-tight mb-4">
            Mulai kurangi<br />sampah makanan<br />hari ini.
          </h2>
          <p className="text-white/70 text-sm leading-relaxed max-w-sm">
            Bergabunglah dengan komunitas yang menghemat biaya makan sekaligus membantu mengurangi food waste.
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-8 md:px-16 py-10 md:py-12">
        <div className="w-full max-w-md mx-auto">
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#163d2b]">
              <LeafIcon />
            </div>
            <span className="text-lg font-extrabold text-[#163d2b]">FoodSave</span>
          </div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#26734d]">Mulai perjalananmu</p>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
            Daftar Akun Baru
          </h1>
          <p className="text-slate-500 text-sm mb-7 leading-relaxed">
            Bergabung dengan FoodSave untuk mengurangi food waste
          </p>

          {error && (
            <div role="alert" className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Lengkap</label>
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Masukkan nama lengkap Anda"
                value={form.name}
                onChange={handleChange}
                maxLength={120}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Nomor HP</label>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="08xxxxxxxxxx"
                value={form.phone}
                onChange={handleChange}
                maxLength={30}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Alamat email aktif"
                value={form.email}
                onChange={handleChange}
                autoCapitalize="none"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Password                 <span className="text-slate-400 font-normal">(minimal 6 karakter)</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPass ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  placeholder="Buat password kuat"
                  value={form.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                  className={inputWithIconClass}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((value) => !value)}
                  aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute right-3.5 text-slate-400 hover:text-slate-600 transition"
                >
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Konfirmasi Password</label>
              <div className="relative flex items-center">
                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  autoComplete="new-password"
                  placeholder="Ulangi password Anda"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  className={inputWithIconClass}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((value) => !value)}
                  aria-label={showConfirm ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"}
                  className="absolute right-3.5 text-slate-400 hover:text-slate-600 transition"
                >
                  <EyeIcon open={showConfirm} />
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="agree"
                name="agree"
                checked={form.agree}
                onChange={handleChange}
                required
                className="mt-0.5 w-4 h-4 accent-[#26734d] cursor-pointer flex-shrink-0"
              />
              <label htmlFor="agree" className="text-sm text-slate-500 leading-relaxed cursor-pointer">
                Saya menyetujui syarat dan ketentuan yang berlaku.
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#163d2b] hover:bg-[#26734d] disabled:opacity-60 text-white font-bold rounded-xl transition hover:-translate-y-0.5 active:translate-y-0"
            >
              {loading ? "Memproses..." : "Daftar"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Sudah punya akun?{" "}
            <button onClick={() => navigate("/login", { state: { from: getCustomerDestination(location.state?.from) } })} className="text-[#26734d] font-bold hover:underline">
              Masuk di sini
            </button>
          </p>
        </div>

        <div className="mx-auto mt-8 w-full max-w-md border-t border-slate-100 pt-5 text-center">
          <p className="text-xs text-slate-400">Dengan mendaftar, kamu dapat memilih tipe akun pada langkah berikutnya.</p>
        </div>
      </div>
    </div>
  );
};

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { customerAPI } from "../../../services/customer-api";

export default function ProfileConsumer() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ full_name: "", phone_number: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    customerAPI.getProfile()
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        setForm({ full_name: data.full_name || "", phone_number: data.phone_number || "" });
      })
      .catch((err) => { if (!cancelled) setError(err.message || "Profil gagal dimuat."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const updated = await customerAPI.updateProfile(form);
      setProfile(updated);
      setForm({ full_name: updated.full_name || "", phone_number: updated.phone_number || "" });
      setNotice("Profil berhasil diperbarui.");
    } catch (err) {
      setError(err.message || "Profil gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login", { replace: true });
  };

  return (
    <main className="min-h-[70vh] bg-[#f5f8f1] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="customer-welcome-panel">
          <span className="customer-welcome-pill mb-4">Your FoodSave account</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#163d2b]">Profil Saya</h1>
          <p className="mt-2 text-sm text-slate-600">Kelola informasi akun yang digunakan untuk pesanan pickup.</p>
        </header>

        {loading && <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Memuat profil...</div>}
        {error && <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

        {!loading && profile && (
          <>
            <form onSubmit={handleSave} className="space-y-6 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#eaf3e8] text-xl font-extrabold text-[#163d2b]">
                  {(profile.full_name || "U").trim().charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-extrabold text-[#163d2b]">{profile.full_name || "Pengguna FoodSave"}</h2>
                  <p className="truncate text-sm text-slate-500">{profile.email}</p>
                  <p className="mt-1 text-xs text-slate-400">Bergabung sejak {profile.registered_since || "—"}</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">Nama lengkap</span>
                  <input value={form.full_name} onChange={(event) => setForm((prev) => ({ ...prev, full_name: event.target.value }))} required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">Nomor telepon</span>
                  <input type="tel" value={form.phone_number} onChange={(event) => setForm((prev) => ({ ...prev, phone_number: event.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" placeholder="08xxxxxxxxxx" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-sm font-semibold text-slate-700">Email</span>
                  <input value={profile.email || ""} readOnly className="mt-2 w-full cursor-not-allowed rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-500" />
                  <span className="mt-1 block text-xs text-slate-400">Email belum dapat diubah melalui endpoint profil saat ini.</span>
                </label>
              </div>

              {notice && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
              {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

              <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                <button type="button" onClick={() => setForm({ full_name: profile.full_name || "", phone_number: profile.phone_number || "" })} className="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Batalkan perubahan</button>
                <button type="submit" disabled={saving} className="rounded-full bg-[#163d2b] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#26734d] disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Menyimpan..." : "Simpan perubahan"}</button>
              </div>
            </form>

            <section className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-[#163d2b]">Keluar dari FoodSave</h2>
                <p className="mt-1 text-sm text-slate-500">Akhiri sesi akun pada perangkat ini.</p>
              </div>
              <button type="button" onClick={handleLogout} className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-50">Keluar</button>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

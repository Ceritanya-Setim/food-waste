import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { customerAPI } from "../../../services/customer-api";
import { clearAuth, imageURL } from "../../../services/api";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date);
};
const formatNumber = (value) => new Intl.NumberFormat("id-ID").format(Number(value) || 0);
const formatPrice = (value) => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
}).format(Number(value) || 0);

export default function ProfileConsumer() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [accountSummary, setAccountSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [form, setForm] = useState({ full_name: "", phone_number: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      customerAPI.getProfile(),
      customerAPI.getOrderHistory("all"),
      customerAPI.getImpact(),
    ]).then(([profileResult, historyResult, impactResult]) => {
      if (cancelled) return;
      if (profileResult.status === "rejected") {
        setError(profileResult.reason?.message || "Profil gagal dimuat.");
        return;
      }

      const data = profileResult.value;
      setProfile(data);
      setForm({ full_name: data.full_name || "", phone_number: data.phone_number || "" });
      if (historyResult.status === "fulfilled" && impactResult.status === "fulfilled") {
        setAccountSummary({ history: historyResult.value.summary, impact: impactResult.value });
      } else {
        setSummaryError("Ringkasan pesanan dan dampak belum dapat dimuat. Informasi profil tetap bisa dikelola.");
      }
    }).catch((err) => {
      if (!cancelled) setError(err.message || "Data akun gagal dimuat.");
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const updated = await customerAPI.updateProfile(form, imageFile);
      setProfile(updated);
      setForm({ full_name: updated.full_name || "", phone_number: updated.phone_number || "" });
      setImageFile(null);
      window.dispatchEvent(new CustomEvent("customer-profile-updated", { detail: updated }));
      setNotice("Profil berhasil diperbarui.");
    } catch (err) {
      setError(err.message || "Profil gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/login", {
      replace: true,
      state: { notice: "Kamu sudah keluar dari akun FoodSave." },
    });
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== "HAPUS" || deleteBusy) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      const result = await customerAPI.deleteProfile();
      clearAuth();
      navigate("/login", {
        replace: true,
        state: {
          notice: result?.profile_image_cleanup_pending
            ? "Akun telah dihapus dan data profil dianonimkan. Histori transaksi tetap tersimpan, tetapi foto profil belum berhasil dibersihkan."
            : "Akun telah dihapus dan data profil dianonimkan. Histori transaksi tetap tersimpan.",
        },
      });
    } catch (err) {
      setDeleteError(err.message || "Akun belum berhasil dihapus.");
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!["jpg", "jpeg", "png", "webp"].includes(extension) || file.size > 5 * 1024 * 1024) {
      setImageFile(null);
      setError("Gunakan foto JPG, PNG, atau WEBP dengan ukuran maksimal 5 MB.");
      event.target.value = "";
      return;
    }
    setError("");
    setImageFile(file);
  };

  return (
    <main className="min-h-[70vh] bg-[#f5f8f1] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="customer-welcome-panel">
          <span className="customer-welcome-pill mb-4">Akun FoodSave</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#163d2b]">Profil Saya</h1>
          <p className="mt-2 text-sm text-slate-600">Kelola informasi akun yang digunakan untuk pesanan pickup.</p>
        </header>

        {loading && <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Memuat profil...</div>}
        {error && !profile && <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

        {!loading && profile && (
          <>
            <section aria-label="Ringkasan akun" className="grid gap-3 sm:grid-cols-3">
              {[
                { label: "Total pesanan", value: accountSummary ? formatNumber(accountSummary.history.total_orders) : "—", detail: "Pesanan di akunmu" },
                { label: "Sudah pickup", value: accountSummary ? formatNumber(accountSummary.impact.completed_orders) : "—", detail: "Dikonfirmasi merchant" },
                { label: "Penghematan tercatat", value: accountSummary ? formatPrice(accountSummary.impact.money_saved) : "—", detail: "Dari pesanan yang diambil" },
              ].map((item) => (
                <article key={item.label} className="rounded-2xl border border-[#dce8d8] bg-white p-5 shadow-sm">
                  <p className="text-sm font-semibold text-slate-500">{item.label}</p>
                  <p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-[#163d2b]">{item.value}</p>
                  <p className="mt-1 text-xs text-slate-400">{item.detail}</p>
                </article>
              ))}
            </section>
            {summaryError && <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{summaryError}</p>}

            <form onSubmit={handleSave} className="space-y-6 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
                {profile.profile_image_url ? (
                  <img src={imageURL(profile.profile_image_url)} alt={`Foto profil ${profile.full_name || "pengguna"}`} className="h-16 w-16 shrink-0 rounded-full object-cover ring-4 ring-[#eaf3e8]" />
                ) : (
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#eaf3e8] text-xl font-extrabold text-[#163d2b] ring-4 ring-[#f5f8f1]">
                    {(profile.full_name || "U").trim().charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-extrabold text-[#163d2b]">{profile.full_name || "Pengguna FoodSave"}</h2>
                  <p className="truncate text-sm text-slate-500">{profile.email}</p>
                  <p className="mt-1 text-xs text-slate-400">Bergabung sejak {formatDate(profile.registered_since)}</p>
                  <label className="mt-2 inline-flex cursor-pointer text-xs font-bold text-[#26734d] hover:underline">
                    Ganti foto profil
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="sr-only" />
                  </label>
                  {imageFile && <p className="mt-1 truncate text-xs text-slate-500">Foto baru: {imageFile.name}</p>}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f5f8f1] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tipe akun</p>
                  <p className="mt-1 font-bold text-[#163d2b]">{profile.role === "customer" ? "Pembeli" : profile.role || "Pembeli"}</p>
                </div>
                <div className="rounded-xl bg-[#f5f8f1] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Profil terakhir diperbarui</p>
                  <p className="mt-1 font-bold text-[#163d2b]">{formatDate(profile.last_updated)}</p>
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
                <button type="button" onClick={() => { setForm({ full_name: profile.full_name || "", phone_number: profile.phone_number || "" }); setImageFile(null); }} className="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Batalkan perubahan</button>
                <button type="submit" disabled={saving} className="rounded-full bg-[#163d2b] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#26734d] disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Menyimpan..." : "Simpan perubahan"}</button>
              </div>
            </form>

            <section className="flex flex-col gap-4 rounded-2xl border border-red-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-red-800">Hapus akun</h2>
                <p className="mt-1 text-sm text-slate-500">Data profil akan dianonimkan, sementara histori pesanan dan transaksi tetap disimpan.</p>
              </div>
              <button type="button" onClick={() => { setDeleteOpen(true); setDeleteError(""); setDeleteConfirmation(""); }} className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-50">Hapus akun</button>
            </section>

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
      {deleteOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4">
          <section role="alertdialog" aria-modal="true" aria-labelledby="delete-account-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 id="delete-account-title" className="text-xl font-extrabold text-red-800">Hapus akun FoodSave?</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Informasi profil akan diganti dengan data anonim dan kamu akan keluar. Histori pesanan tetap disimpan untuk keperluan transaksi. Pesanan yang masih berjalan harus diselesaikan atau dibatalkan terlebih dahulu.</p>
            {deleteError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{deleteError}</p>}
            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Ketik HAPUS untuk melanjutkan
              <input value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100" />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" disabled={deleteBusy} onClick={() => setDeleteOpen(false)} className="rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 disabled:opacity-50">Batal</button>
              <button type="button" disabled={deleteConfirmation !== "HAPUS" || deleteBusy} onClick={handleDeleteAccount} className="rounded-full bg-red-700 px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{deleteBusy ? "Menghapus..." : "Hapus akun"}</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

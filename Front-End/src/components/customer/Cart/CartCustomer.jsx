import { useEffect, useState } from "react";
import { customerAPI } from "../../../services/customer-api";

const formatPrice = (value) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Tanggal tidak tersedia";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Tanggal tidak tersedia" : new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" }).format(date);
};

const statusLabels = {
  completed: "Selesai",
  paid: "Menunggu pickup",
  pending: "Menunggu pembayaran",
  cancelled: "Dibatalkan",
  expired: "Kedaluwarsa",
};

export default function CartFlow() {
  const [status, setStatus] = useState("all");
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    customerAPI.getOrderHistory(status)
      .then((data) => { if (!cancelled) setHistory(data); })
      .catch((err) => { if (!cancelled) setError(err.message || "Riwayat pesanan gagal dimuat."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [status]);

  const summary = history?.summary || {};

  return (
    <main className="min-h-[70vh] bg-[#f5f8f1] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="customer-welcome-panel">
          <span className="customer-welcome-pill mb-4">Pickup order center</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#163d2b]">Pesanan Saya</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Pantau pesanan dan siapkan kode pickup saat mengambil paket langsung di merchant.</p>
        </header>

        {history && (
          <section className="grid grid-cols-3 gap-3">
            {[
              ["Total pesanan", summary.total_orders],
              ["Selesai", summary.completed_orders],
              ["Total belanja", formatPrice(summary.total_spending)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-2xl border border-slate-100 bg-white p-3 sm:p-5">
                <p className="text-[11px] font-semibold text-slate-500 sm:text-sm">{label}</p>
                <p className="mt-2 break-words text-lg font-extrabold text-[#163d2b] sm:text-2xl">{value ?? "—"}</p>
              </div>
            ))}
          </section>
        )}

        <div className="flex flex-wrap gap-2">
          {[["all", "Semua"], ["completed", "Selesai"], ["cancelled", "Dibatalkan"]].map(([value, label]) => (
            <button key={value} type="button" onClick={() => setStatus(value)} aria-pressed={status === value} className={`rounded-full px-4 py-2 text-sm font-bold transition ${status === value ? "bg-[#163d2b] text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-700"}`}>
              {label}
            </button>
          ))}
        </div>

        {loading && <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500">Memuat pesanan...</div>}
        {error && <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5 text-sm text-amber-800">{error}</div>}
        {!loading && !error && history?.orders?.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <h2 className="font-bold text-[#163d2b]">Belum ada pesanan</h2>
            <p className="mt-2 text-sm text-slate-500">Pesanan yang berhasil dibuat akan muncul di halaman ini.</p>
          </div>
        )}
        {!loading && !error && history?.orders?.length > 0 && (
          <section className="space-y-3">
            {history.orders.map((order) => (
              <article key={order.order_id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Merchant pickup</p>
                    <h2 className="mt-1 text-lg font-extrabold text-[#163d2b]">{order.business_name}</h2>
                    <p className="mt-1 text-xs text-slate-500">{formatDate(order.order_date)}</p>
                  </div>
                  <span className="rounded-full bg-[#eaf3e8] px-3 py-1 text-xs font-bold text-[#26734d]">{statusLabels[order.status] || order.status}</span>
                </div>
                <div className="mt-4 flex flex-col gap-3 rounded-xl bg-[#f5f8f1] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Kode pickup</p>
                    <p className="mt-1 font-mono text-xl font-extrabold tracking-wider text-[#163d2b]">{order.pickup_code}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-xs text-slate-500">Total pesanan</p>
                    <p className="mt-1 text-lg font-extrabold text-[#163d2b]">{formatPrice(order.total_price)}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-500">Tunjukkan kode pickup kepada merchant saat mengambil pesanan. Pastikan jadwal dan lokasi pengambilan sudah dikonfirmasi melalui informasi pesanan.</p>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

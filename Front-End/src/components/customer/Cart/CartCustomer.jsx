import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { customerAPI } from "../../../services/customer-api";

const formatPrice = (value) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
const formatDate = (value) => {
  if (!value) return "Tanggal tidak tersedia";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Tanggal tidak tersedia" : new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" }).format(date);
};
const statusLabels = {
  pending_payment: "Menunggu pembayaran",
  paid: "Pembayaran diterima",
  ready_for_pickup: "Siap diambil",
  picked_up: "Sudah diambil",
  completed: "Status lama",
  pending: "Menunggu konfirmasi",
  cancelled: "Dibatalkan",
  expired: "Kedaluwarsa",
  refund_pending: "Menunggu pengembalian dana",
  refunded: "Dana dikembalikan",
};

function OrderDetail({ order, onClose, onRefresh }) {
  const [detail, setDetail] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reviewItem, setReviewItem] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await customerAPI.getOrderDetail(order.order_id);
      setDetail(data);
      if (data.status === "pending_payment") {
        try { setPayment(await customerAPI.getPayment(order.order_id)); } catch { setPayment(null); }
      }
    } catch (err) {
      setError(err.message || "Detail pesanan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [order.order_id]);

  useEffect(() => { void load(); }, [load]);

  const cancelOrder = async () => {
    if (!window.confirm("Batalkan pesanan ini? Stok akan dilepas dan pembayaran yang masih pending akan dibatalkan.")) return;
    setBusy(true);
    setError("");
    try {
      await customerAPI.cancelOrder(order.order_id);
      setNotice("Pesanan berhasil dibatalkan.");
      await load();
      onRefresh();
    } catch (err) {
      setError(err.message || "Pesanan belum dapat dibatalkan.");
    } finally {
      setBusy(false);
    }
  };

  const continuePayment = async () => {
    setBusy(true);
    setError("");
    try {
      const current = payment?.status === "pending" && payment?.redirect_url ? payment : await customerAPI.createPayment(order.order_id);
      if (!current.redirect_url) throw new Error("Tautan pembayaran belum tersedia. Coba beberapa saat lagi.");
      window.location.assign(current.redirect_url);
    } catch (err) {
      setError(err.message || "Pembayaran gagal dibuka.");
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!reviewItem) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await customerAPI.createReview(order.order_id, reviewItem.order_item_id, { rating, comment });
      setNotice("Ulasan berhasil dikirim. Terima kasih sudah berbagi pengalaman!");
      setReviewItem(null);
      setRating(5);
      setComment("");
      await load();
      onRefresh();
    } catch (err) {
      setError(err.message || "Ulasan belum berhasil dikirim.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl" role="dialog" aria-modal="true" aria-labelledby="order-detail-title">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Order detail</p>
            <h2 id="order-detail-title" className="mt-1 text-2xl font-extrabold text-[#163d2b]">Detail pesanan</h2>
            <p className="mt-1 break-all text-xs text-slate-500">{order.order_id}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" disabled={loading} onClick={() => void load()} className="rounded-full border border-emerald-800 px-3 py-2 text-sm font-semibold text-emerald-900 disabled:opacity-50">{loading ? "Memuat..." : "Perbarui status"}</button>
            <button type="button" onClick={onClose} className="rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600">Tutup</button>
          </div>
        </div>

        {loading && <p className="py-8 text-sm text-slate-500">Memuat detail pesanan...</p>}
        {error && <p role="alert" className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
        {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}

        {!loading && detail && <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f5f8f1] p-4">
            <div>
              <p className="text-xs text-slate-500">Status pesanan</p>
              <p className="mt-1 font-extrabold text-[#163d2b]">{statusLabels[detail.status] || detail.status}</p>
            </div>
            <p className="text-lg font-extrabold text-[#163d2b]">{formatPrice(detail.total_price)}</p>
          </div>

          {detail.status === "pending_payment" && <>
            <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-900">Selesaikan pembayaran sebelum batas waktu</p>
              <p className="mt-1 text-sm text-amber-800">{formatDate(detail.payment_deadline)}</p>
              {payment?.status && <p className="mt-1 text-xs text-amber-800">Status pembayaran: {payment.status}</p>}
              <button type="button" disabled={busy} onClick={continuePayment} className="mt-3 rounded-full bg-[#163d2b] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "Membuka pembayaran..." : "Lanjutkan pembayaran"}</button>
              <button type="button" disabled={busy} onClick={cancelOrder} className="ml-2 mt-3 rounded-full border border-red-200 px-5 py-2.5 text-sm font-bold text-red-700 disabled:opacity-50">Batalkan pesanan</button>
            </div>
          </>}

          <section className="mt-5">
            <h3 className="font-extrabold text-[#163d2b]">Paket dalam pesanan</h3>
            <div className="mt-3 space-y-3">
              {detail.items?.map((item) => <article key={item.order_item_id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-[#163d2b]">{item.package_name}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.package_category || "Kategori tidak tersedia"} · {item.quantity} paket</p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-[#163d2b]">{formatPrice(item.subtotal)}</p>
                </div>
                {detail.status === "picked_up" && <button type="button" onClick={() => setReviewItem(item)} className="mt-3 rounded-full border border-emerald-700 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50">Tulis ulasan</button>}
              </article>)}
            </div>
          </section>

          <section className="mt-5 rounded-2xl border border-slate-100 p-4">
            <h3 className="font-extrabold text-[#163d2b]">Informasi pickup</h3>
            <p className="mt-2 text-sm font-semibold text-slate-700">{detail.business_name}</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">{[detail.pickup_address, detail.pickup_city, detail.pickup_province, detail.pickup_postal_code].filter(Boolean).join(", ")}</p>
            <p className="mt-2 text-xs text-slate-500">Jadwal pickup: {formatDate(detail.pickup_time)}{detail.pickup_deadline ? ` – ${formatDate(detail.pickup_deadline)}` : ""}</p>
            {["ready_for_pickup", "picked_up"].includes(detail.status) && <>
              <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Kode pickup</p>
              <p className="mt-1 font-mono text-2xl font-extrabold tracking-widest text-[#163d2b]">{detail.pickup_code}</p>
            </>}
          </section>
          {detail.status === "ready_for_pickup" && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-900">Tunjukkan kode ini kepada merchant saat mengambil pesanan. Status akan berubah setelah pickup dikonfirmasi melalui sistem.</p>}
          {detail.status === "paid" && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Pembayaran diterima. Tunggu status berubah menjadi siap diambil sebelum datang ke merchant.</p>}
          {detail.status === "picked_up" && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">Pickup telah dikonfirmasi{detail.picked_up_at ? ` pada ${formatDate(detail.picked_up_at)}` : ""}. Kamu dapat memberikan ulasan untuk paket di atas.</p>}
        </>}

        {reviewItem && <form onSubmit={submitReview} className="mt-5 space-y-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
          <div>
            <h3 className="font-extrabold text-emerald-950">Ulasan: {reviewItem.package_name}</h3>
            <p className="mt-1 text-xs text-emerald-900">Ulasan hanya dapat dikirim setelah pickup dikonfirmasi.</p>
          </div>
          <label className="block text-sm font-semibold text-emerald-950">Rating
            <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="mt-1 block w-full rounded-xl border border-emerald-200 bg-white px-3 py-2">
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-emerald-950">Komentar (opsional)
            <textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={3} maxLength={1000} className="mt-1 block w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm" placeholder="Bagikan pengalamanmu..." />
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="rounded-full bg-[#163d2b] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "Mengirim..." : "Kirim ulasan"}</button>
            <button type="button" onClick={() => setReviewItem(null)} className="rounded-full border border-emerald-200 px-5 py-2.5 text-sm font-bold text-emerald-900">Batal</button>
          </div>
        </form>}
      </section>
    </div>
  );
}

export default function CartFlow() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("all");
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await customerAPI.getOrderHistory(status);
      setHistory(data);
    } catch (err) {
      setError(err.message || "Riwayat pesanan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { void loadHistory(); }, [loadHistory]);

  const summary = history?.summary || {};

  return (
    <main className="min-h-[70vh] bg-[#f5f8f1] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="customer-welcome-panel">
          <span className="customer-welcome-pill mb-4">Pickup order center</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#163d2b]">Pesanan Saya</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Pantau pembayaran, detail paket, dan kode pickup dari seluruh pesananmu.</p>
        </header>

        {history && <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[["Total pesanan", summary.total_orders], ["Sudah diambil", summary.completed_orders], ["Total belanja", formatPrice(summary.total_spending)]].map(([label, value]) =>
            <div key={label} className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 sm:p-5">
              <p className="text-xs font-semibold text-slate-500 sm:text-sm">{label}</p>
              <p className="mt-2 break-words text-xl font-extrabold text-[#163d2b]">{value ?? "—"}</p>
            </div>
          )}
        </section>}

        <div className="flex flex-wrap gap-2">
          {[["all", "Semua"], ["pending_payment", "Menunggu bayar"], ["ready_for_pickup", "Siap diambil"], ["picked_up", "Sudah diambil"], ["cancelled", "Dibatalkan"], ["expired", "Kedaluwarsa"]].map(([value, label]) =>
            <button key={value} type="button" onClick={() => setStatus(value)} aria-pressed={status === value} className={`rounded-full px-4 py-2 text-sm font-bold transition ${status === value ? "bg-[#163d2b] text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-700"}`}>{label}</button>
          )}
        </div>

        {loading && <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500">Memuat pesanan...</div>}
        {error && <div role="alert" className="rounded-2xl border border-amber-100 bg-amber-50 p-5 text-sm text-amber-800">{error}</div>}
        {!loading && !error && history?.orders?.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-bold text-[#163d2b]">Belum ada pesanan</h2>
          <p className="mt-2 text-sm text-slate-500">Pesanan yang tercatat pada akunmu akan muncul di halaman ini.</p>
          <button type="button" onClick={() => navigate("/ExploreConsumer")} className="mt-5 rounded-full bg-[#163d2b] px-5 py-3 text-sm font-bold text-white hover:bg-[#26734d]">Jelajahi paket</button>
        </div>}
        {!loading && !error && history?.orders?.length > 0 && <section className="space-y-3">
          {history.orders.map((order) => <article key={order.order_id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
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
                <p className="mt-1 font-mono text-xl font-extrabold tracking-wider text-[#163d2b]">{["ready_for_pickup", "picked_up"].includes(order.status) ? order.pickup_code || "Belum tersedia" : "Tersedia saat pesanan siap diambil"}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-slate-500">Total pesanan</p>
                <p className="mt-1 text-lg font-extrabold text-[#163d2b]">{formatPrice(order.total_price)}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs leading-5 text-slate-500">ID: {order.order_id}</p>
              <button type="button" onClick={() => setSelectedOrder(order)} className="rounded-full border border-[#163d2b] px-5 py-2.5 text-sm font-bold text-[#163d2b] transition hover:bg-[#163d2b] hover:text-white">Detail pesanan</button>
            </div>
          </article>)}
        </section>}
      </div>
      {selectedOrder && <OrderDetail order={selectedOrder} onClose={() => setSelectedOrder(null)} onRefresh={loadHistory} />}
    </main>
  );
}

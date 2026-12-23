import { useState } from "react";
import { merchantAPI } from "../../services/api";

const formatPrice = (value) => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
}).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Jadwal belum tersedia";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Jadwal belum tersedia"
    : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
};

export default function MerchantPickupQueue({ orders = [], onUpdated }) {
  const [pickupCodes, setPickupCodes] = useState({});
  const [busyOrderId, setBusyOrderId] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");

  const readyOrders = orders.filter((order) => order.status === "ready_for_pickup");
  const pickedUpOrders = orders.filter((order) => order.status === "picked_up");

  const confirmPickup = async (event, order) => {
    event.preventDefault();
    if (busyOrderId) return;

    const pickupCode = pickupCodes[order.id]?.trim();
    if (!pickupCode) {
      setErrors((current) => ({ ...current, [order.id]: "Masukkan kode yang diberikan pelanggan." }));
      return;
    }

    setBusyOrderId(order.id);
    setNotice("");
    setErrors((current) => ({ ...current, [order.id]: "" }));
    try {
      await merchantAPI.confirmPickup(order.id, pickupCode);
      setPickupCodes((current) => ({ ...current, [order.id]: "" }));
      setNotice(`Pickup untuk pesanan ${order.id.slice(0, 8)} berhasil dikonfirmasi.`);
      await onUpdated?.();
    } catch (error) {
      setErrors((current) => ({
        ...current,
        [order.id]: error.message || "Pickup belum berhasil dikonfirmasi.",
      }));
    } finally {
      setBusyOrderId("");
    }
  };

  return (
    <section className="mb-8 rounded-xl border border-emerald-100 bg-white p-5 shadow-sm" aria-labelledby="merchant-pickup-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="merchant-pickup-title" className="text-xl font-bold text-slate-900">Pesanan pickup</h2>
          <p className="mt-1 text-sm text-slate-500">Konfirmasi pesanan setelah pelanggan menunjukkan kode pickup.</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">
          {readyOrders.length} siap diambil
        </span>
      </div>

      {notice && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}

      {readyOrders.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">
          Belum ada pesanan yang siap diambil.
        </p>
      ) : (
        <div className="space-y-3">
          {readyOrders.map((order) => (
            <article key={order.id} className="rounded-xl border border-slate-100 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">{order.name || "Pelanggan FoodSave"}</p>
                  <p className="mt-1 text-xs text-slate-500">Pesanan #{order.id}</p>
                  <p className="mt-1 text-sm text-slate-600">Jadwal pickup: {formatDate(order.pickup_time)}</p>
                </div>
                <p className="font-bold text-emerald-800">{formatPrice(order.total_price)}</p>
              </div>
              <form onSubmit={(event) => void confirmPickup(event, order)} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor={`pickup-code-${order.id}`}>Kode pickup pesanan {order.id}</label>
                <input
                  id={`pickup-code-${order.id}`}
                  value={pickupCodes[order.id] || ""}
                  onChange={(event) => {
                    setPickupCodes((current) => ({ ...current, [order.id]: event.target.value }));
                    setErrors((current) => ({ ...current, [order.id]: "" }));
                  }}
                  placeholder="Masukkan kode pickup pelanggan"
                  autoComplete="off"
                  maxLength={100}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm uppercase outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="submit"
                  disabled={Boolean(busyOrderId)}
                  className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busyOrderId === order.id ? "Memverifikasi..." : "Konfirmasi pickup"}
                </button>
              </form>
              {errors[order.id] && <p role="alert" className="mt-2 text-sm text-red-700">{errors[order.id]}</p>}
            </article>
          ))}
        </div>
      )}

      {pickedUpOrders.length > 0 && (
        <details className="mt-4 rounded-lg border border-slate-100 p-4">
          <summary className="cursor-pointer text-sm font-bold text-slate-700">
            Pickup terkonfirmasi ({pickedUpOrders.length})
          </summary>
          <ul className="mt-3 space-y-2">
            {pickedUpOrders.slice(0, 5).map((order) => (
              <li key={order.id} className="flex flex-wrap justify-between gap-2 text-sm text-slate-600">
                <span>{order.name || "Pelanggan FoodSave"} · #{order.id.slice(0, 8)}</span>
                <span>{formatDate(order.picked_up_at)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

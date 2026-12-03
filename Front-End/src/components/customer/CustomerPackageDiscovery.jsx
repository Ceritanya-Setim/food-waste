import { useEffect, useMemo, useState } from "react";
import { customerAPI } from "../../services/customer-api";

const FILTERS = ["Semua", "Promo", "Terdekat", "Terbaru"];

const formatPrice = (value) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value || 0);

const formatTime = (value) => {
  if (!value) return "Belum tersedia";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Belum tersedia";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
};

const isCurrentlyAvailable = (item) => {
  const now = Date.now();
  const pickupEnd = item.pickup_end_time ? new Date(item.pickup_end_time).getTime() : null;
  const expiry = item.expiry_time ? new Date(item.expiry_time).getTime() : null;
  return item.status === "active" && (!pickupEnd || pickupEnd > now) && (!expiry || expiry > now);
};

function PackageDetail({ item, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    customerAPI.getPackageDetail(item.id)
      .then((data) => { if (!cancelled) setDetail(data); })
      .catch((err) => { if (!cancelled) setError(err.message || "Detail paket gagal dimuat."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [item.id]);

  const value = detail || item;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl" role="dialog" aria-modal="true" aria-labelledby="package-detail-title">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Surprise package</p>
            <h2 id="package-detail-title" className="mt-1 text-2xl font-extrabold text-[#163d2b]">{value.title || item.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{value.business_name || item.business_name}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Tutup</button>
        </div>

        {loading && <p className="py-8 text-sm text-slate-500">Memuat detail paket...</p>}
        {error && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#f5f8f1] p-4">
            <p className="text-xs text-slate-500">Harga FoodSave</p>
            <p className="mt-1 text-lg font-extrabold text-[#163d2b]">{formatPrice(value.discount_price)}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 p-4">
            <p className="text-xs text-slate-500">Harga normal</p>
            <p className="mt-1 text-lg font-bold text-slate-500 line-through">{formatPrice(value.original_price)}</p>
          </div>
          {detail && (
            <div className="rounded-2xl border border-slate-100 p-4">
              <p className="text-xs text-slate-500">Sisa paket</p>
              <p className="mt-1 text-lg font-bold text-[#163d2b]">{detail.quantity_remaining} paket</p>
            </div>
          )}
          <div className="rounded-2xl border border-slate-100 p-4">
            <p className="text-xs text-slate-500">Batas pickup</p>
            <p className="mt-1 text-sm font-bold text-[#163d2b]">{formatTime(item.pickup_end_time)}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 p-4">
            <p className="text-xs text-slate-500">Kategori paket</p>
            <p className="mt-1 text-sm font-bold text-[#163d2b]">Belum dicantumkan</p>
          </div>
          <div className="rounded-xl border border-slate-100 p-4">
            <p className="text-xs text-slate-500">Jenis usaha merchant</p>
            <p className="mt-1 text-sm font-bold text-[#163d2b]">{item.category || "Belum tersedia"}</p>
          </div>
          <div className="rounded-xl border border-slate-100 p-4 sm:col-span-2">
            <p className="text-xs text-slate-500">Area merchant</p>
            <p className="mt-1 text-sm font-bold text-[#163d2b]">{item.city || "Belum tersedia"}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">Alamat pickup lengkap belum disediakan oleh endpoint Customer saat ini.</p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#163d2b]">Keterangan merchant</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">{item.description || "Merchant belum menambahkan keterangan paket."}</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
            <h3 className="text-sm font-bold text-emerald-900">Sebelum membeli</h3>
            <p className="mt-1 text-sm leading-6 text-emerald-900/80">Ini adalah surprise package dari surplus harian. Kategori dan keterangan memberi gambaran umum, tetapi menu atau kombinasi isi aktual dapat berbeda dan tidak dapat dipilih.</p>
          </div>
          <p className="text-xs leading-5 text-slate-500">FoodSave belum menampilkan estimasi porsi maupun informasi alergen terverifikasi untuk paket ini. Jika kamu memiliki alergi atau pantangan makanan, konfirmasikan langsung kepada merchant sebelum membeli.</p>
          <p className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-900">Pemesanan dan pembayaran melalui aplikasi belum tersedia. Halaman ini saat ini digunakan untuk melihat informasi paket; belum ada reservasi atau konfirmasi pickup yang dibuat.</p>
          {detail?.average_rating > 0 && <p className="text-sm text-slate-600">Rating merchant/paket: <strong>{Number(detail.average_rating).toFixed(1)} / 5</strong> ({detail.total_reviewer || 0} ulasan)</p>}
        </div>
      </section>
    </div>
  );
}

export default function CustomerPackageDiscovery({ limit, showFilters = true }) {
  const [packages, setPackages] = useState([]);
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [coordinates, setCoordinates] = useState(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedKeyword(keyword.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    if (activeFilter !== "Terdekat") return;
    if (!navigator.geolocation) {
      setLocationMessage("Browser tidak mendukung akses lokasi. Paket ditampilkan tanpa pengurutan jarak.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({ lat: coords.latitude, lon: coords.longitude });
        setLocationMessage("");
      },
      () => setLocationMessage("Izin lokasi tidak diberikan. Paket ditampilkan tanpa pengurutan jarak."),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, [activeFilter]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    const params = { keyword: debouncedKeyword };
    if (activeFilter === "Terbaru") params.filter = "newest";
    if (activeFilter === "Terdekat" && coordinates) {
      params.filter = "closest";
      params.lat = coordinates.lat;
      params.lon = coordinates.lon;
    }

    customerAPI.getPackages(params)
      .then((data) => {
        if (!cancelled) setPackages(Array.isArray(data) ? data.filter(isCurrentlyAvailable) : []);
      })
      .catch((err) => { if (!cancelled) setError(err.message || "Paket gagal dimuat."); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [debouncedKeyword, activeFilter, coordinates]);

  const visiblePackages = useMemo(() => {
    let result = packages;
    if (activeFilter === "Promo") {
      result = result.filter((item) => Number(item.discount_price) < Number(item.original_price));
    }
    return typeof limit === "number" ? result.slice(0, limit) : result;
  }, [packages, activeFilter, limit]);

  return (
    <section>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#163d2b]">Paket surplus tersedia</h2>
          <p className="mt-1 text-sm text-slate-500">Pilih paket kejutan dari merchant di sekitarmu.</p>
        </div>
        <label className="w-full sm:max-w-sm">
          <span className="sr-only">Cari paket atau keterangan</span>
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Cari nama paket atau keterangan..." className="w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
        </label>
      </div>

      {showFilters && (
        <div className="mb-5 flex flex-wrap gap-2" aria-label="Filter paket">
          {FILTERS.map((filter) => (
            <button key={filter} type="button" onClick={() => setActiveFilter(filter)} aria-pressed={activeFilter === filter} className={`rounded-full px-4 py-2 text-sm font-bold transition ${activeFilter === filter ? "bg-[#163d2b] text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-700 hover:text-emerald-800"}`}>
              {filter}
            </button>
          ))}
        </div>
      )}

      {locationMessage && activeFilter === "Terdekat" && <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{locationMessage}</p>}
      {loading && <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500">Memuat paket surplus...</div>}
      {error && <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-700">{error}</div>}
      {!loading && !error && visiblePackages.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h3 className="font-bold text-[#163d2b]">Belum ada paket yang cocok</h3>
          <p className="mt-2 text-sm text-slate-500">Coba ubah kata kunci atau filter. Paket yang pickup-nya sudah berakhir tidak ditampilkan.</p>
        </div>
      )}

      {!loading && !error && visiblePackages.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visiblePackages.map((item) => {
            const discount = item.original_price > 0 ? Math.round((1 - item.discount_price / item.original_price) * 100) : 0;
            return (
              <article key={item.id} className="flex min-h-full flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[#eaf3e8] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#26734d]">Surprise package</span>
                  {discount > 0 && <span className="text-sm font-extrabold text-emerald-700">Hemat {discount}%</span>}
                </div>
                <h3 className="text-lg font-extrabold text-[#163d2b]">{item.title}</h3>
                <p className="mt-1 text-sm font-semibold text-slate-600">{item.business_name || "Merchant FoodSave"}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">{item.description || "Keterangan paket belum ditambahkan oleh merchant."}</p>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Jenis usaha</span><span className="text-right font-semibold text-slate-700">{item.category || "Belum dicantumkan"}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Area</span><span className="text-right font-semibold text-slate-700">{item.city || "Belum tersedia"}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Batas pickup</span><span className="text-right font-semibold text-slate-700">{formatTime(item.pickup_end_time)}</span></div>
                </div>
                <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                  <div>
                    <p className="text-lg font-extrabold text-[#163d2b]">{formatPrice(item.discount_price)}</p>
                    {item.original_price > item.discount_price && <p className="text-xs text-slate-400 line-through">{formatPrice(item.original_price)}</p>}
                  </div>
                  <button type="button" onClick={() => setSelectedPackage(item)} className="rounded-full bg-[#163d2b] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#26734d]">Detail paket</button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedPackage && <PackageDetail item={selectedPackage} onClose={() => setSelectedPackage(null)} />}
    </section>
  );
}

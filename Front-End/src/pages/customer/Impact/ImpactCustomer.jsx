import { useEffect, useState } from "react";
import NavbarConsumer from "../../../components/customer/Navbar/NavbarCustomer";
import CustomerFooter from "../../../components/customer/CustomerFooter";
import { customerAPI } from "../../../services/customer-api";

const number = (value) => new Intl.NumberFormat("id-ID").format(Number(value) || 0);
const rupiah = (value) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);

export default function ImpactPage() {
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    customerAPI.getImpact()
      .then((data) => { if (!cancelled) setImpact(data); })
      .catch((err) => { if (!cancelled) setError(err.message || "Data dampak belum dapat dimuat."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const stats = [
    { label: "Paket dalam pesanan tercatat", value: impact ? number(impact.foods_saved) : "—", detail: "Jumlah item pada pesanan yang tercatat berstatus picked_up" },
    { label: "Pesanan tercatat", value: impact ? number(impact.completed_orders) : "—", detail: "Jumlah pesanan dengan pickup yang sudah dikonfirmasi" },
    { label: "Estimasi penghematan tercatat", value: impact ? rupiah(impact.money_saved) : "—", detail: "Selisih harga normal dan harga surplus pada transaksi tercatat" },
  ];

  return (
    <div className="customer-page min-h-screen bg-[#f5f8f1]">
      <NavbarConsumer activePage="impact" cartCount={0} />
      <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10">
        <header className="customer-welcome-panel mb-8">
          <span className="customer-welcome-pill mb-4">Small actions, shared impact</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#163d2b] sm:text-4xl">Dampak FoodSave</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">Lihat ringkasan transaksi paket surplus yang tercatat di FoodSave.</p>
        </header>

        {loading && <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500">Memuat data dampak...</div>}
        {error && <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5 text-sm text-amber-800">{error}</div>}

        {!loading && !error && impact && (
          <>
            <section className="grid gap-4 md:grid-cols-3">
              {stats.map((stat) => (
                <article key={stat.label} className="rounded-3xl border border-[#dce8d8] bg-white p-6 shadow-sm">
                  <p className="text-sm font-semibold text-slate-500">{stat.label}</p>
                  <p className="mt-4 break-words text-3xl font-extrabold tracking-tight text-[#163d2b] sm:text-4xl">{stat.value}</p>
                  <p className="mt-3 text-xs leading-5 text-slate-500">{stat.detail}</p>
                </article>
              ))}
            </section>
            <section className="mt-6 rounded-3xl bg-[#163d2b] p-6 text-white sm:p-8">
              <h2 className="text-xl font-extrabold">Transparansi perhitungan</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">Angka di atas berasal dari transaksi yang tercatat di sistem. Saat ini backend belum menyimpan konfirmasi pickup secara terpisah, sehingga angka ini belum dapat dianggap sebagai bukti bahwa semua paket sudah diambil. FoodSave juga belum menampilkan konversi ke emisi, air, atau energi karena faktor perhitungannya belum tersedia.</p>
            </section>
          </>
        )}
      </main>
      <CustomerFooter />
    </div>
  );
}

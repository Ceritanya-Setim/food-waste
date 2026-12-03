import { useNavigate } from "react-router-dom";
import NavbarConsumer from "../../../components/customer/Navbar/NavbarCustomer";
import CustomerFooter from "../../../components/customer/CustomerFooter";
import CustomerPackageDiscovery from "../../../components/customer/CustomerPackageDiscovery";

export default function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="customer-page min-h-screen bg-[#f5f8f1]">
      <NavbarConsumer activePage="dashboard" cartCount={0} />
      <main className="mx-auto max-w-[1120px] px-4 py-7 sm:px-6 sm:py-10">
        <section className="relative mb-8 overflow-hidden rounded-[2rem] bg-[#163d2b] px-6 py-8 text-white sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[36px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-28 right-24 h-64 w-64 rounded-full border-[28px] border-[#75a982]/15" />
          <div className="relative max-w-2xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#ddf2c8]">Surplus food, second chance</span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-5xl">Temukan kejutan baik di sekitar kamu.</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">Ambil paket surplus dari merchant lokal dengan harga lebih hemat. Kamu tahu kategori dan keterangannya, sementara kombinasi isi paket tetap menjadi kejutan.</p>
            <button type="button" onClick={() => navigate("/ExploreConsumer")} className="mt-6 rounded-full bg-[#ddf2c8] px-6 py-3 text-sm font-extrabold text-[#163d2b] transition hover:bg-white">Jelajahi semua paket</button>
          </div>
        </section>

        <section className="mb-8 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#dce8d8] bg-white p-4">
            <p className="text-sm font-bold text-[#163d2b]">Surprise, not mystery</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">Kategori dan keterangan paket membantu kamu menentukan pilihan.</p>
          </div>
          <div className="rounded-2xl border border-[#dce8d8] bg-white p-4">
            <p className="text-sm font-bold text-[#163d2b]">Pickup langsung</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">Pesanan diambil langsung di lokasi merchant sesuai jadwal.</p>
          </div>
          <div className="rounded-2xl border border-[#dce8d8] bg-white p-4">
            <p className="text-sm font-bold text-[#163d2b]">Lebih hemat, lebih berarti</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">Bantu manfaatkan surplus makanan yang masih tersedia.</p>
          </div>
        </section>

        <CustomerPackageDiscovery limit={3} showFilters={false} />

        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => navigate("/ExploreConsumer")} className="rounded-full border border-[#163d2b] px-6 py-3 text-sm font-bold text-[#163d2b] transition hover:bg-[#163d2b] hover:text-white">Lihat semua paket</button>
        </div>
      </main>
      <CustomerFooter />
    </div>
  );
}

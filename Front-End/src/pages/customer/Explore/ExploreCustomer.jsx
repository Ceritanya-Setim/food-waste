import NavbarConsumer from "../../../components/customer/Navbar/NavbarCustomer";
import CustomerFooter from "../../../components/customer/CustomerFooter";
import CustomerPackageDiscovery from "../../../components/customer/CustomerPackageDiscovery";

export default function ExplorePage() {
  return (
    <div className="customer-page min-h-screen bg-[#f5f8f1]">
      <NavbarConsumer activePage="explore" cartCount={0} />
      <main className="mx-auto max-w-[1120px] px-4 py-7 sm:px-6 sm:py-10">
        <header className="mb-8 max-w-3xl">
          <span className="customer-welcome-pill mb-4">Discover surplus nearby</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#163d2b] sm:text-4xl">Jelajahi paket kejutan</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">Temukan paket surplus yang masih tersedia. Setiap paket menampilkan merchant, keterangan, harga, dan batas pickup agar kamu bisa memilih dengan lebih yakin.</p>
        </header>

        <CustomerPackageDiscovery />
      </main>
      <CustomerFooter />
    </div>
  );
}

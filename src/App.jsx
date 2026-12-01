import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost/api-imei';

const PACKAGES = [
  {
    id: '1 Bulan FAST',
    name: '1 Bulan FAST',
    badge: 'Best for Testing',
    discountTag: 'Hemat Rp 20rb',
    subtitle: 'Solusi darurat & testing jaringan perangkat',
    originalPrice: 105000,
    price: 85000,
    discount: 20000,
    shortPrice: 'Rp 85rb',
    shortDesc: 'Testing & Darurat',
    features: ['Proses Kilat 1x24 Jam', 'All Operator Indonesia', 'Support iOS & Android', 'Garansi 30 Hari Penuh'],
  },
  {
    id: '3 Bulan FAST',
    name: '3 Bulan FAST',
    badge: 'Recommended',
    popular: true,
    discountTag: 'Hemat Rp 30rb',
    subtitle: 'Pilihan ideal untuk pemakaian reguler & bisnis',
    originalPrice: 195000,
    price: 165000,
    discount: 30000,
    shortPrice: 'Rp 165rb',
    shortDesc: 'Paling Populer',
    features: ['Prioritas Antrean Server', 'Garansi 90 Hari Re-lock', 'All Operator (Telkomsel/XL/ISAT)', 'Bebas Ganti SIM Card'],
  },
  {
    id: 'Permanen iPhone',
    name: 'Permanen iPhone',
    badge: 'Official Apple',
    featuredBlue: true,
    discountTag: 'Lifetime',
    subtitle: 'iPhone XR s/d 16 Pro Max All Storage',
    originalPrice: 1600000,
    price: 1600000,
    discount: 0,
    shortPrice: 'Rp 1.6jt',
    shortDesc: 'All Series • Bebas Reset',
    features: ['Bebas Reset Pabrik', 'Bebas Update iOS Selamanya', 'Terdaftar Database Resmi', 'Garansi Sinyal 100% Permanen'],
  },
  {
    id: 'Permanen Android',
    name: 'Permanen Android',
    badge: 'Android Flagship',
    discountTag: 'Lifetime',
    subtitle: 'Samsung, Pixel, Xiaomi, ROG, Sony',
    originalPrice: 1800000,
    price: 1800000,
    discount: 0,
    shortPrice: 'Rp 1.8jt',
    shortDesc: 'All Brand Flagship',
    features: ['Bebas Reset & Custom ROM', 'Semua Tipe Brand Android', 'Dual SIM & eSIM Support', 'Garansi Seumur Hidup Perangkat'],
  },
];

const YureLogo = () => (
  <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center shadow-md shrink-0">
    <svg viewBox="0 0 64 64" className="w-6 h-6" fill="none">
      <path d="M18 18L32 35V49" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M46 18L32 35" stroke="#FDD400" strokeWidth="7" strokeLinecap="round" />
      <path d="M47 11C52 13 55 18 55 24" stroke="#FDD400" strokeWidth="4" strokeLinecap="round" />
    </svg>
  </div>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ nama: '', email: '', password: '' });
  const [viewMode, setViewMode] = useState('public');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastSync, setLastSync] = useState('');

  const [isSignalActive, setIsSignalActive] = useState(true);
  const [quickImei, setQuickImei] = useState('');
  const [quickCheckResult, setQuickCheckResult] = useState(null);

  const [imei, setImei] = useState('');
  const [brand, setBrand] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [selectedPkgId, setSelectedPkgId] = useState('3 Bulan FAST');
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [toastMsg, setToastMsg] = useState('');

  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminNewOrder, setAdminNewOrder] = useState({
    customer_name: '',
    whatsapp: '',
    device_brand: '',
    service_type: 'Permanen iPhone',
    imei_number: '',
  });

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('imei_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser(parsed);
      if (parsed.role === 'admin') setViewMode('admin');
      fetchOrders(parsed);
    } else {
      fetchOrders(null);
    }
  }, []);

  const fetchOrders = async (currentUser) => {
    setLoading(true);
    try {
      const url =
        currentUser && currentUser.role !== 'admin'
          ? `${API_URL}/orders.php?user_id=${currentUser.id}`
          : `${API_URL}/orders.php`;
      const res = await fetch(url);
      const result = await res.json();
      if (result.status === 'success') setOrders(result.data);
      setLastSync(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB');
    } catch (err) {
      console.error('API Error:', err);
    }
    setLoading(false);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const action = isRegister ? 'register' : 'login';
    try {
      const res = await fetch(`${API_URL}/auth.php?action=${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm),
      });
      const result = await res.json();
      if (result.status === 'success') {
        if (isRegister) {
          triggerToast('Pendaftaran berhasil! Silakan login.');
          setIsRegister(false);
        } else {
          setUser(result.user);
          localStorage.setItem('imei_user', JSON.stringify(result.user));
          setShowAuthModal(false);
          setViewMode(result.user.role === 'admin' ? 'admin' : 'public');
          fetchOrders(result.user);
          triggerToast(`Selamat datang, ${result.user.nama}!`);
        }
      } else {
        alert(result.message);
      }
    } catch (err) {
      alert('Pastikan Apache & MySQL di XAMPP aktif!');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('imei_user');
    setViewMode('public');
    fetchOrders(null);
    triggerToast('Berhasil keluar.');
  };

  const handleQuickCheck = () => {
    const clean = quickImei.replace(/\D/g, '');
    if (clean.length !== 15) {
      setQuickCheckResult({ valid: false, text: 'IMEI wajib 15 digit angka (*#06#)' });
      return;
    }
    setQuickCheckResult({ valid: true, text: 'IMEI Valid! Siap aktivasi All-Operator.' });
    setImei(clean);
  };

  const activePackage = PACKAGES.find((p) => p.id === selectedPkgId) || PACKAGES[1];

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (imei.length !== 15) {
      alert('Nomor IMEI wajib tepat 15 digit angka!');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/orders.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user ? user.id : 2,
          imei_number: imei,
          device_brand: whatsapp ? `${brand} (WA: ${whatsapp})` : brand,
          service_type: activePackage.name,
        }),
      });
      const result = await res.json();
      if (result.status === 'success') {
        const code = result.order_code || 'YUR-' + Math.floor(1000 + Math.random() * 9000);
        triggerToast(`Order ${code} tersimpan!`);
        fetchOrders(user);
        const msg = `Halo Admin Yure Store Digital!%0A%0ASaya ingin bayar Unblock IMEI:%0A- No Order: ${code}%0A- IMEI: ${imei}%0A- Perangkat: ${encodeURIComponent(brand)}%0A- Paket: ${encodeURIComponent(activePackage.name)}%0A- Total: Rp ${activePackage.price.toLocaleString('id-ID')}%0A- WA: ${encodeURIComponent(whatsapp)}`;
        window.open(`https://wa.me/628817639114?text=${msg}`, '_blank');
        setImei('');
        setBrand('');
        setWhatsapp('');
      }
    } catch (err) {
      alert('Gagal menyimpan order ke database.');
    }
    setSubmitting(false);
  };

  const handleAdminCreateOrder = async (e) => {
    e.preventDefault();
    if (adminNewOrder.imei_number.length !== 15) {
      alert('IMEI wajib 15 digit angka!');
      return;
    }
    const res = await fetch(`${API_URL}/orders.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user ? user.id : 1,
        imei_number: adminNewOrder.imei_number,
        device_brand: `${adminNewOrder.device_brand} - ${adminNewOrder.customer_name} (${adminNewOrder.whatsapp})`,
        service_type: adminNewOrder.service_type,
      }),
    });
    const result = await res.json();
    if (result.status === 'success') {
      setShowAdminModal(false);
      setAdminNewOrder({ customer_name: '', whatsapp: '', device_brand: '', service_type: 'Permanen iPhone', imei_number: '' });
      fetchOrders(user);
      triggerToast(`Tiket ${result.order_code} ditambahkan!`);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    await fetch(`${API_URL}/orders.php`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: newStatus }),
    });
    fetchOrders(user);
    triggerToast(`Status diubah ke ${newStatus}`);
  };

  const handleDeleteOrder = async (id) => {
    if (!confirm('Hapus tiket order ini?')) return;
    await fetch(`${API_URL}/orders.php?id=${id}`, { method: 'DELETE' });
    fetchOrders(user);
    triggerToast('Order dihapus.');
  };

  const copyIMEI = (text) => {
    navigator.clipboard.writeText(text);
    triggerToast(`IMEI ${text} disalin!`);
  };

  const exportToCSV = () => {
    const rows = [
      ['Order ID', 'Customer', 'Perangkat', 'IMEI', 'Paket', 'Harga', 'Status'],
      ...orders.map((o) => [o.order_code, o.customer_name || 'Guest', o.device_brand, `"${o.imei_number}"`, o.service_type, o.price, o.status]),
    ];
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI('data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n')));
    link.setAttribute('download', 'YURE_STORE_IMEI.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredOrders = orders.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      (item.imei_number && item.imei_number.includes(q)) ||
      (item.order_code && item.order_code.toLowerCase().includes(q)) ||
      (item.device_brand && item.device_brand.toLowerCase().includes(q));
    const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const unlockedCount = orders.filter((o) => o.status === 'Unlocked').length;
  const processingCount = orders.filter((o) => o.status === 'Processing' || o.status === 'Pending').length;
  const totalRevenue = orders.filter((o) => o.status === 'Unlocked').reduce((sum, o) => sum + Number(o.price || 0), 0);

  // ==================== VIEW 1: ADMIN PORTAL ====================
  if (viewMode === 'admin' && user?.role === 'admin') {
    return (
      <div className="min-h-screen bg-surface text-on-surface">
        <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-surface-container-lowest shadow-md z-40 flex-col p-4 justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2 pt-2">
              <YureLogo />
              <div>
                <div className="text-sm font-extrabold">YURE STORE</div>
                <div className="text-[10px] text-primary font-extrabold uppercase">Admin Terminal</div>
              </div>
            </div>
            <div className="bg-surface-container-low p-2.5 rounded-xl flex items-center justify-between text-[11px] font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span> CEIR Gate: ONLINE
              </span>
              <span className="text-primary">v4.2</span>
            </div>
            <nav className="flex flex-col gap-1 text-xs font-bold">
              <button onClick={() => setStatusFilter('ALL')} className="flex items-center gap-2.5 px-3.5 py-2.5 bg-primary-container text-white rounded-xl text-left">
                <span className="material-symbols-outlined text-[18px]">space_dashboard</span> Overview Portal
              </button>
              <button onClick={() => setStatusFilter('Processing')} className="flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-surface-container rounded-xl text-left">
                <span className="material-symbols-outlined text-[18px]">devices</span> Queue Antrean CEIR
              </button>
              <button onClick={() => setShowAdminModal(true)} className="flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-surface-container rounded-xl text-left">
                <span className="material-symbols-outlined text-[18px]">add_task</span> Input Pengajuan Baru
              </button>
              <button onClick={() => setViewMode('public')} className="flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-surface-container rounded-xl text-left text-primary mt-2 border-t border-surface-container pt-3">
                <span className="material-symbols-outlined text-[18px]">arrow_back</span> Lihat Web Publik
              </button>
            </nav>
          </div>
          <div className="bg-surface-container-low p-3 rounded-xl text-xs">
            <div className="text-[10px] font-extrabold uppercase text-on-surface-variant">Call Center Teknisi</div>
            <a href="https://wa.me/628817639114" target="_blank" rel="noreferrer" className="text-primary font-extrabold flex items-center gap-1 mt-1">
              <span className="material-symbols-outlined text-[16px]">support_agent</span> 0881 7639 114
            </a>
          </div>
        </aside>

        <div className="lg:pl-64">
          <header className="sticky top-0 h-16 bg-surface-container-lowest/90 backdrop-blur-md shadow-sm z-30 flex items-center justify-between px-4 sm:px-6">
            <div className="font-extrabold text-sm">Sistem Administrasi Server IMEI</div>
            <div className="flex items-center gap-2">
              <button onClick={() => setViewMode('public')} className="lg:hidden text-xs font-bold bg-surface-container px-3 py-1.5 rounded-lg text-primary">
                Web Publik
              </button>
              <button onClick={handleLogout} className="bg-error-container text-error px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">logout</span> Keluar
              </button>
            </div>
          </header>

          <main className="p-4 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold">Pusat Antrean Server & Pengelolaan IMEI</h1>
                <p className="text-xs text-on-surface-variant">Sinkronisasi real-time database MySQL `db_imei_store` (Sync: {lastSync})</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => fetchOrders(user)} className="px-3.5 py-2.5 rounded-xl bg-surface-container text-primary text-xs font-bold flex items-center gap-1">
                  <span className={`material-symbols-outlined text-[18px] ${loading ? 'animate-spin' : ''}`}>sync</span> Refresh
                </button>
                <button onClick={() => setShowAdminModal(true)} className="px-4 py-2.5 rounded-xl bg-secondary-container text-on-secondary-fixed text-xs font-extrabold shadow-sm flex items-center gap-1">
                  <span className="material-symbols-outlined text-[18px]">add_circle</span> Input Order Baru
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm">
                <div className="text-[11px] font-bold text-on-surface-variant uppercase">Total Masuk</div>
                <div className="text-2xl font-extrabold mt-1">{orders.length} <span className="text-xs font-normal">Unit</span></div>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm">
                <div className="text-[11px] font-bold text-on-surface-variant uppercase">Diproses / Pending</div>
                <div className="text-2xl font-extrabold text-secondary mt-1">{processingCount} <span className="text-xs font-normal">Antrean</span></div>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm">
                <div className="text-[11px] font-bold text-on-surface-variant uppercase">Sinyal On (Sukses)</div>
                <div className="text-2xl font-extrabold text-primary mt-1">{unlockedCount} <span className="text-xs font-normal">Unit</span></div>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm">
                <div className="text-[11px] font-bold text-on-surface-variant uppercase">Omzet Selesai</div>
                <div className="text-xl font-extrabold mt-1">Rp {totalRevenue.toLocaleString('id-ID')}</div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
              <input
                type="text"
                placeholder="Cari Order ID, Perangkat, atau 15-digit IMEI..."
                className="flex-1 h-10 px-4 rounded-xl bg-surface-container-low text-xs outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="flex gap-2">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 px-3 rounded-xl bg-surface-container-low text-xs font-bold">
                  <option value="ALL">Semua Status</option>
                  <option value="Pending">🔵 Pending</option>
                  <option value="Processing">🟡 Processing</option>
                  <option value="Unlocked">🟢 Unlocked</option>
                  <option value="Rejected">🔴 Rejected</option>
                </select>
                <button onClick={exportToCSV} className="h-10 px-3.5 rounded-xl bg-surface-container text-xs font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">download</span> CSV
                </button>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container text-[11px] uppercase">
                    <th className="py-3 px-4 font-extrabold">Order ID</th>
                    <th className="py-3 px-4 font-extrabold">Pelanggan</th>
                    <th className="py-3 px-4 font-extrabold">Perangkat</th>
                    <th className="py-3 px-4 font-extrabold">IMEI (15 Digit)</th>
                    <th className="py-3 px-4 font-extrabold">Paket & Tarif</th>
                    <th className="py-3 px-4 font-extrabold">Status</th>
                    <th className="py-3 px-4 font-extrabold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-surface-container">
                  {filteredOrders.map((item) => (
                    <tr key={item.id} className="hover:bg-surface-container-low/60">
                      <td className="py-3 px-4 font-bold text-primary">{item.order_code}</td>
                      <td className="py-3 px-4 font-semibold">{item.customer_name || 'Customer'}</td>
                      <td className="py-3 px-4">{item.device_brand}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-mono font-bold">
                          <span>{item.imei_number}</span>
                          <button onClick={() => copyIMEI(item.imei_number)} className="text-primary">
                            <span className="material-symbols-outlined text-[15px]">content_copy</span>
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-primary">{item.service_type}</div>
                        <div className="font-extrabold">Rp {Number(item.price).toLocaleString('id-ID')}</div>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={item.status}
                          onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                          className="text-xs font-bold rounded-full px-3 py-1 bg-surface-container cursor-pointer"
                        >
                          <option value="Pending">🔵 Pending</option>
                          <option value="Processing">🟡 Processing</option>
                          <option value="Unlocked">🟢 Unlocked</option>
                          <option value="Rejected">🔴 Rejected</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button onClick={() => handleDeleteOrder(item.id)} className="p-1.5 rounded-lg bg-error-container text-error">
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        </div>

        {showAdminModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-base">Input Order Baru</h3>
                <button onClick={() => setShowAdminModal(false)} className="text-xs font-bold">✕</button>
              </div>
              <form onSubmit={handleAdminCreateOrder} className="space-y-3 text-xs">
                <input type="text" required placeholder="Nama Pelanggan" className="w-full h-10 px-3 rounded-xl bg-surface-container-low" value={adminNewOrder.customer_name} onChange={(e) => setAdminNewOrder({ ...adminNewOrder, customer_name: e.target.value })} />
                <input type="text" required placeholder="Nomor WhatsApp" className="w-full h-10 px-3 rounded-xl bg-surface-container-low" value={adminNewOrder.whatsapp} onChange={(e) => setAdminNewOrder({ ...adminNewOrder, whatsapp: e.target.value })} />
                <input type="text" required placeholder="Tipe HP (Contoh: iPhone 15 Pro)" className="w-full h-10 px-3 rounded-xl bg-surface-container-low" value={adminNewOrder.device_brand} onChange={(e) => setAdminNewOrder({ ...adminNewOrder, device_brand: e.target.value })} />
                <select className="w-full h-10 px-3 rounded-xl bg-surface-container-low font-bold" value={adminNewOrder.service_type} onChange={(e) => setAdminNewOrder({ ...adminNewOrder, service_type: e.target.value })}>
                  {PACKAGES.map((p) => (
                    <option key={p.id} value={p.name}>{p.name} ({p.shortPrice})</option>
                  ))}
                </select>
                <input type="text" maxLength="15" required placeholder="15-Digit IMEI" className="w-full h-10 px-3 rounded-xl bg-surface-container-low font-mono" value={adminNewOrder.imei_number} onChange={(e) => setAdminNewOrder({ ...adminNewOrder, imei_number: e.target.value.replace(/\D/g, '') })} />
                <button type="submit" className="w-full py-3 rounded-xl bg-primary text-white font-bold">Simpan ke Database</button>
              </form>
            </div>
          </div>
        )}

        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 bg-on-surface text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg">
            {toastMsg}
          </div>
        )}
      </div>
    );
  }

  // ==================== VIEW 2: CUSTOMER PORTAL ====================
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface-container-lowest/90 backdrop-blur-xl shadow-sm">
        <div className="bg-primary text-on-primary py-1.5 px-4 text-center text-[11px] font-bold flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span>
          <span>Layanan Resmi Registrasi IMEI | Fast Track Aktif 1-24 Jam Seluruh Operator</span>
        </div>
        <div className="h-18 max-w-[1200px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <YureLogo />
            <div>
              <div className="text-sm font-extrabold flex items-center gap-1">
                <span>YURE STORE · DIGITAL</span>
                <span className="material-symbols-outlined text-primary text-[16px]">verified</span>
              </div>
              <div className="text-[10px] text-on-surface-variant font-bold uppercase">IMEI & Cellular Restoration</div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2 text-xs font-bold">
            <a href="#beranda" className="px-3 py-1.5 bg-primary-container text-white rounded-lg">Beranda</a>
            <a href="#pricelist" className="px-3 py-1.5 hover:bg-surface-container rounded-lg">Pricelist</a>
            <a href="#order-workspace" className="px-3 py-1.5 hover:bg-surface-container rounded-lg">Form & Tracking</a>
            <a href="#cara-order" className="px-3 py-1.5 hover:bg-surface-container rounded-lg">Cara Order</a>
            <a href="#faq" className="px-3 py-1.5 hover:bg-surface-container rounded-lg">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <a href="https://wa.me/628817639114" target="_blank" rel="noreferrer" className="hidden sm:flex items-center gap-1 bg-secondary-container text-on-secondary-container px-3 py-2 rounded-full text-xs font-extrabold">
              <span className="material-symbols-outlined text-[16px]">chat</span> 0881 7639 114
            </a>
            {user ? (
              <div className="flex items-center gap-1.5">
                {user.role === 'admin' && (
                  <button onClick={() => setViewMode('admin')} className="bg-primary text-white px-3 py-2 rounded-full text-xs font-bold">
                    Admin Panel
                  </button>
                )}
                <button onClick={handleLogout} className="bg-surface-container px-3 py-2 rounded-full text-xs font-bold">
                  Keluar ({user.nama.split(' ')[0]})
                </button>
              </div>
            ) : (
              <button onClick={() => setShowAuthModal(true)} className="bg-primary text-white px-4 py-2 rounded-full text-xs font-bold">
                Masuk / Daftar
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="pt-24">
        {/* HERO SECTION */}
        <section id="beranda" className="bg-primary-container text-white rounded-b-[2.5rem] shadow-xl pb-16 pt-8">
          <div className="max-w-[1200px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 bg-secondary-container text-on-secondary-container px-4 py-1.5 rounded-full text-xs font-extrabold">
                ⚡ Ponsel Anda Hilang Sinyal?
              </span>
              <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
                UNLOCK IMEI <span className="text-secondary-container">SOLUSINYA!</span>
              </h1>
              <p className="text-sm sm:text-base text-on-primary-container max-w-xl">
                Melayani <strong className="text-white">Semarang - Brebes & seluruh Indonesia</strong> via sistem online. Bebas update iOS, bebas reset ponsel, support all operator.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a href="#order-workspace" className="bg-secondary-container text-on-secondary-container font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg">
                  Buka Blokir Sinyal Sekarang
                </a>
                <a href="https://wa.me/628817639114" target="_blank" rel="noreferrer" className="bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm px-5 py-3.5 rounded-xl">
                  Konsultasi WA Kilat
                </a>
              </div>
            </div>

            {/* Simulasi Phone Mockup */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-sm bg-white text-on-surface rounded-3xl p-5 shadow-2xl space-y-4">
                <div className="bg-surface-container-low rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-extrabold uppercase text-on-surface-variant">Status Jaringan</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${isSignalActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                      {isSignalActive ? 'NORMAL / ACTIVE' : 'SINYAL TERBLOKIR'}
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                      <div className={`text-sm font-extrabold ${isSignalActive ? 'text-on-surface' : 'text-error'}`}>
                        {isSignalActive ? 'TELKOMSEL 5G' : 'Tidak Ada Layanan'}
                      </div>
                      <div className="text-[11px] text-on-surface-variant">All Operator Ready</div>
                    </div>
                    <button onClick={() => setIsSignalActive(!isSignalActive)} className="text-[11px] font-bold text-primary underline">
                      {isSignalActive ? 'Tes Drop' : 'Pulihkan'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold">Cek Status IMEI Instan (*#06#)</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength="15"
                      placeholder="Ketik 15 digit IMEI..."
                      className="w-full bg-surface-container-low font-mono text-xs px-3 py-2.5 rounded-xl outline-none"
                      value={quickImei}
                      onChange={(e) => setQuickImei(e.target.value.replace(/\D/g, ''))}
                    />
                    <button onClick={handleQuickCheck} className="bg-primary text-white px-4 rounded-xl text-xs font-bold">
                      Cek
                    </button>
                  </div>
                  {quickCheckResult && (
                    <div className={`text-[11px] p-2 rounded-lg font-bold ${quickCheckResult.valid ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-error'}`}>
                      {quickCheckResult.text}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRICELIST SECTION */}
        <section id="pricelist" className="py-16 max-w-[1200px] mx-auto px-4 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-extrabold uppercase bg-primary-fixed text-primary px-3 py-1 rounded-full">Pricelist Resmi</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Pilihan Paket Unblock Sinyal IMEI</h2>
          </div>

          <div className="bg-secondary-container text-on-secondary-container p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="font-extrabold text-xs sm:text-sm">🔥 PROMO TERBATAS: 5 ORDER PERTAMA HARI INI DAPAT DISKON SPESIAL!</div>
            <span className="bg-on-secondary-fixed text-secondary-container px-3 py-1 rounded-lg font-mono text-xs font-extrabold">SISA KUOTA: 2 SLOT</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PACKAGES.map((pkg) => (
              <div key={pkg.id} className={`rounded-2xl p-6 flex flex-col justify-between ${pkg.featuredBlue ? 'bg-primary text-white shadow-xl' : 'bg-white shadow-md'}`}>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${pkg.featuredBlue ? 'bg-white/20' : 'bg-surface-container'}`}>
                      {pkg.badge}
                    </span>
                    <span className="bg-secondary-container text-on-secondary-container text-[10px] font-extrabold px-2 py-0.5 rounded">
                      {pkg.discountTag}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold">{pkg.name}</h3>
                  <div>
                    {pkg.discount > 0 && <div className="text-xs line-through opacity-60">Rp {pkg.originalPrice.toLocaleString('id-ID')}</div>}
                    <div className={`text-2xl font-extrabold ${pkg.featuredBlue ? 'text-secondary-container' : 'text-primary'}`}>
                      Rp {pkg.price.toLocaleString('id-ID')}
                    </div>
                  </div>
                  <ul className="space-y-1.5 text-xs pt-2 border-t border-current/10">
                    {pkg.features.map((f, idx) => (
                      <li key={idx}>✓ {f}</li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setSelectedPkgId(pkg.id);
                    document.getElementById('order-workspace')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`mt-6 w-full py-2.5 rounded-xl text-xs font-extrabold ${pkg.featuredBlue ? 'bg-white text-primary' : 'bg-primary text-white'}`}
                >
                  Pilih Paket Ini
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* FORM ORDER & LIVE TRACKING */}
        <section id="order-workspace" className="py-16 bg-surface-container-low">
          <div className="max-w-[1200px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl shadow-lg space-y-5">
              <h2 className="text-xl font-extrabold">Ajukan Unblock IMEI Sekarang</h2>
              <form onSubmit={handleCreateOrder} className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Nomor IMEI 15-Digit (*#06#)</span>
                    <span className="font-mono">{imei.length}/15</span>
                  </div>
                  <input type="text" maxLength="15" required placeholder="356891102948123" className="w-full bg-surface-container-low font-mono font-bold px-4 py-3 rounded-xl outline-none" value={imei} onChange={(e) => setImei(e.target.value.replace(/\D/g, ''))} />
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">Brand & Tipe Perangkat</label>
                  <input type="text" required placeholder="Contoh: iPhone 15 Pro Max / Samsung S24 Ultra" className="w-full bg-surface-container-low text-sm px-4 py-3 rounded-xl outline-none" value={brand} onChange={(e) => setBrand(e.target.value)} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PACKAGES.map((pkg) => (
                    <button
                      type="button"
                      key={pkg.id}
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`p-3 rounded-xl border-2 text-left flex justify-between items-center ${selectedPkgId === pkg.id ? 'border-primary bg-primary-fixed/40' : 'border-transparent bg-surface-container-low'}`}
                    >
                      <div>
                        <div className="text-xs font-extrabold">{pkg.name}</div>
                        <div className="text-[10px] text-on-surface-variant">{pkg.shortDesc}</div>
                      </div>
                      <span className="text-xs font-extrabold text-primary">{pkg.shortPrice}</span>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">Nomor WhatsApp Aktif</label>
                  <input type="tel" required placeholder="0812xxxxxxxx" className="w-full bg-surface-container-low text-sm px-4 py-3 rounded-xl outline-none" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
                </div>

                <div className="bg-surface-container p-4 rounded-2xl flex justify-between items-center">
                  <span className="text-xs font-bold">Total Pembayaran ({activePackage.name}):</span>
                  <span className="text-xl font-extrabold text-primary">Rp {activePackage.price.toLocaleString('id-ID')}</span>
                </div>

                <button type="submit" disabled={submitting} className="w-full py-4 bg-secondary-container text-on-secondary-container font-extrabold text-sm rounded-2xl shadow-md">
                  {submitting ? 'Memproses...' : 'Buat Order & Lanjut Konfirmasi WA'}
                </button>
              </form>
            </div>

            {/* Riwayat Status Real-Time */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl shadow-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-base">Status Pengajuan Real-Time</h3>
                <button onClick={() => fetchOrders(user)} className="text-xs font-bold text-primary">Refresh</button>
              </div>
              <input type="text" placeholder="Cari Order ID atau IMEI..." className="w-full bg-surface-container-low text-xs px-3.5 py-2.5 rounded-xl outline-none" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              <div className="space-y-3 max-h-[450px] overflow-y-auto">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-8 text-xs text-on-surface-variant">Belum ada data order.</div>
                ) : (
                  filteredOrders.map((item) => (
                    <div key={item.id} className="bg-surface-container-low p-3.5 rounded-2xl space-y-1.5 border-l-4 border-primary">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-xs font-extrabold text-primary">{item.order_code}</span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white">{item.status}</span>
                      </div>
                      <div className="text-xs font-extrabold">{item.device_brand}</div>
                      <div className="font-mono text-xs">IMEI: {item.imei_number}</div>
                      <div className="text-[11px] text-on-surface-variant">
                        {item.service_type} • Rp {Number(item.price).toLocaleString('id-ID')}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        {/* CARA ORDER & FAQ */}
        <section id="cara-order" className="py-16 max-w-[1200px] mx-auto px-4 space-y-8">
          <h2 className="text-2xl font-extrabold text-center">Cara Order Unblock IMEI</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { no: '01', t: 'Hubungi WA / Isi Form', d: 'Isi form pemesanan di atas atau chat WA 0881 7639 114.' },
              { no: '02', t: 'Ketik *#06#', d: 'Buka menu telepon dan ketik *#06# untuk cek 15 digit IMEI.' },
              { no: '03', t: 'Kirim IMEI & Bayar', d: 'Lakukan pembayaran via QRIS / Transfer Bank resmi.' },
              { no: '04', t: 'Tunggu & Sinyal ON!', d: 'Proses 1–24 jam, restart HP dan sinyal langsung muncul.' },
            ].map((s) => (
              <div key={s.no} className="bg-white p-5 rounded-2xl shadow-sm space-y-2">
                <div className="w-10 h-10 rounded-xl bg-secondary-container font-extrabold flex items-center justify-center">{s.no}</div>
                <div className="font-extrabold text-sm">{s.t}</div>
                <p className="text-xs text-on-surface-variant">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="faq" className="py-12 bg-surface-container-low">
          <div className="max-w-3xl mx-auto px-4 space-y-4">
            <h2 className="text-2xl font-extrabold text-center">Pertanyaan Sering Diajukan (FAQ)</h2>
            {[
              { q: 'Apakah aman dan tidak merusak mesin?', a: '100% Aman. Registrasi database tanpa bongkar unit, bebas update iOS dan bebas reset pabrik.' },
              { q: 'Berapa lama prosesnya?', a: 'Detikan hingga maksimal 1x24 jam. Setelah status Unlocked, cukup Mode Pesawat 10 detik atau restart HP.' },
              { q: 'iPhone dan Android bisa?', a: 'Bisa semua merek iPhone maupun Android dan support seluruh operator Indonesia.' },
            ].map((f, i) => (
              <details key={i} open={i === 0} className="bg-white p-4 rounded-2xl shadow-sm">
                <summary className="font-extrabold text-xs sm:text-sm cursor-pointer">{f.q}</summary>
                <p className="text-xs text-on-surface-variant mt-2 pt-2 border-t border-surface-container">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-surface-container py-8 px-4">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2.5">
            <YureLogo />
            <div>
              <div className="text-sm font-extrabold text-primary">YURE STORE · DIGITAL</div>
              <div className="text-xs text-on-surface-variant">Semarang - Brebes & Seluruh Indonesia</div>
            </div>
          </div>
          <div className="flex gap-3 text-xs font-extrabold">
            <a href="https://instagram.com/unblockimei.yure" target="_blank" rel="noreferrer" className="bg-surface-container px-4 py-2 rounded-xl">
              IG @unblockimei.yure
            </a>
            <a href="https://wa.me/628817639114" target="_blank" rel="noreferrer" className="bg-secondary-container px-4 py-2 rounded-xl">
              WA 0881 7639 114
            </a>
          </div>
        </div>
      </footer>

      {/* MODAL LOGIN / REGISTER */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 relative">
            <button onClick={() => setShowAuthModal(false)} className="absolute right-4 top-4 text-xs font-bold">✕</button>
            <div className="flex items-center gap-2.5">
              <YureLogo />
              <h3 className="font-extrabold text-base">{isRegister ? 'Daftar Akun Baru' : 'Masuk ke Portal'}</h3>
            </div>
            <form onSubmit={handleAuth} className="space-y-3 text-xs">
              {isRegister && (
                <input type="text" required placeholder="Nama Lengkap" className="w-full h-10 px-3.5 rounded-xl bg-surface-container-low" value={authForm.nama} onChange={(e) => setAuthForm({ ...authForm, nama: e.target.value })} />
              )}
              <input type="email" required placeholder="Email" className="w-full h-10 px-3.5 rounded-xl bg-surface-container-low" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
              <input type="password" required placeholder="Password" className="w-full h-10 px-3.5 rounded-xl bg-surface-container-low" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
              <button type="submit" className="w-full py-3 rounded-xl bg-primary text-white font-extrabold">
                {isRegister ? 'Daftar Sekarang' : 'Masuk'}
              </button>
            </form>
            <div className="text-center text-xs">
              <button onClick={() => setIsRegister(!isRegister)} className="text-primary font-bold underline">
                {isRegister ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar'}
              </button>
            </div>
            <div className="bg-surface-container-low p-2.5 rounded-xl text-[10px] text-on-surface-variant">
              Demo Login (Pass: 123456):<br />
              • Customer: <b>budi@gmail.com</b><br />
              • Admin: <b>admin@imeistore.com</b>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-on-surface text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
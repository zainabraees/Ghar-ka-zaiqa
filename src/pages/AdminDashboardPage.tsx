import { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, LogOut, MapPin, ShieldAlert, ShieldCheck, Trash2, Utensils } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr } from '../i18n/translations.ts';
import type {
  ChefReview,
  City,
  CustomFoodRequest,
  FoodCulture,
  HomeChef,
  MarketplaceConfig,
  MarketplaceOrder,
  MenuCategory,
  OrderStatus,
  SupportTicket,
  UserAccount,
} from '../types/marketplace.ts';
import { apiFetch } from '../utils/api.ts';

interface AdminOverviewResponse {
  chefs: HomeChef[];
  users: UserAccount[];
  orders: MarketplaceOrder[];
  reviews: ChefReview[];
  customRequests: CustomFoodRequest[];
  supportTickets: SupportTicket[];
  cities: City[];
  cultures: FoodCulture[];
  menuCategories: MenuCategory[];
  config: MarketplaceConfig;
  metrics: {
    totalSalesPkr: number;
    totalCommissionPkr: number;
    pendingChefsCount: number;
    approvedChefsCount: number;
    totalOrdersCount: number;
  };
}

export function AdminDashboardPage() {
  const { user, setAuthModalOpen, refreshData, logout, showToast } = useMarketplace();
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [tab, setTab] = useState<'chefs' | 'locations' | 'cultures' | 'orders' | 'users' | 'support'>('chefs');

  // City & Neighborhood forms
  const [newCityEn, setNewCityEn] = useState('');
  const [newCityUr, setNewCityUr] = useState('');
  const [newCityProv, setNewCityProv] = useState('Balochistan');
  const [targetCityId, setTargetCityId] = useState('quetta');
  const [newAreaEn, setNewAreaEn] = useState('');
  const [newAreaUr, setNewAreaUr] = useState('');
  const [editingArea, setEditingArea] = useState<{ cityId: string; id: string; nameEn: string; nameUr: string } | null>(null);

  // Culture & Category forms
  const [newCultureEn, setNewCultureEn] = useState('');
  const [newCultureUr, setNewCultureUr] = useState('');
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatUr, setNewCatUr] = useState('');

  // Config form
  const [commissionRate, setCommissionRate] = useState(10);

  const loadOverview = useCallback(async () => {
    try {
      const res = await apiFetch<AdminOverviewResponse>('/api/admin/overview');
      setData(res);
      setCommissionRate(res.config.commissionRatePercent);
    } catch {
      // handled by role gate below
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadOverview();
    }
  }, [loadOverview, user?.role]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-orange-600 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-stone-900">Administrator Access Required</h1>
        <p className="text-sm text-stone-600">Sign in with an Administrator account to manage chefs, cities, locations, cultures, and sales reports.</p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
        >
          Sign In as Admin
        </button>
      </div>
    );
  }

  if (!data) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-stone-500">Loading Admin Overview...</div>;
  }

  const syncAll = async () => {
    await Promise.all([loadOverview(), refreshData()]);
  };

  const moderateChef = async (chefId: string, patch: Partial<HomeChef>) => {
    await apiFetch(`/api/admin/chefs/${chefId}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    await syncAll();
    showToast('Chef moderation updated');
  };

  const deleteChef = async (chefId: string) => {
    await apiFetch(`/api/admin/chefs/${chefId}`, { method: 'DELETE' });
    await syncAll();
    showToast('Chef profile removed');
  };

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityEn.trim()) return;
    await apiFetch('/api/admin/cities', {
      method: 'POST',
      body: JSON.stringify({ nameEn: newCityEn, nameUr: newCityUr, province: newCityProv }),
    });
    setNewCityEn('');
    setNewCityUr('');
    await syncAll();
    showToast('City added');
  };

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaEn.trim()) return;
    await apiFetch(`/api/admin/cities/${targetCityId}/neighborhoods`, {
      method: 'POST',
      body: JSON.stringify({ nameEn: newAreaEn, nameUr: newAreaUr }),
    });
    setNewAreaEn('');
    setNewAreaUr('');
    await syncAll();
    showToast('Neighborhood added');
  };

  const handleSaveAreaEdit = async () => {
    if (!editingArea) return;
    await apiFetch(`/api/admin/cities/${editingArea.cityId}/neighborhoods/${editingArea.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ nameEn: editingArea.nameEn, nameUr: editingArea.nameUr }),
    });
    setEditingArea(null);
    await syncAll();
    showToast('Neighborhood updated');
  };

  const handleDeleteArea = async (cityId: string, nId: string) => {
    await apiFetch(`/api/admin/cities/${cityId}/neighborhoods/${nId}`, { method: 'DELETE' });
    await syncAll();
    showToast('Neighborhood removed');
  };

  const selectedCityObj = data.cities.find((c) => c.id === targetCityId) || data.cities[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-xs font-semibold text-emerald-800">Marketplace Operations Console</p>
          <h1 className="font-display text-3xl font-bold text-stone-900 mt-1">Admin Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-700 border border-stone-300 rounded-lg self-start cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Sales (PKR)', value: formatPkr(data.metrics.totalSalesPkr) },
          { label: 'Commission Earned', value: formatPkr(data.metrics.totalCommissionPkr) },
          { label: 'Total Orders', value: String(data.metrics.totalOrdersCount) },
          { label: 'Approved Chefs', value: String(data.metrics.approvedChefsCount) },
          { label: 'Pending Approvals', value: String(data.metrics.pendingChefsCount) },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-stone-50 border border-stone-200 rounded-xl p-4">
            <p className="text-xs text-stone-500">{kpi.label}</p>
            <p className="text-xl font-bold text-stone-900 mt-1 tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {[
          { id: 'chefs', label: `Chefs & Approvals (${data.chefs.length})` },
          { id: 'locations', label: `Cities & Neighborhoods (${data.cities.length})` },
          { id: 'cultures', label: 'Cultures & Menu Categories' },
          { id: 'orders', label: `Orders & Commission (${data.orders.length})` },
          { id: 'users', label: `Users & Reviews (${data.users.length})` },
          { id: 'support', label: `Support & Custom Requests (${data.supportTickets.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === item.id ? 'bg-emerald-700 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB: Chefs & Approvals */}
      {tab === 'chefs' && (
        <div className="space-y-4">
          {data.chefs.map((chef) => (
            <div key={chef.id} className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-stone-900 text-base">{chef.fullName}</span>
                  <span className="font-semibold uppercase text-orange-700">· {chef.status}</span>
                  {chef.isSampleData && <span className="text-stone-400">· Sample Data</span>}
                </div>
                <p className="text-xs text-stone-600">
                  {chef.cityId.toUpperCase()} · {chef.mobile} · {chef.menu.length} dishes · {chef.kitchenGallery.length} kitchen photos · {chef.cookingVideos.length} videos
                </p>
                <p className="text-xs text-stone-500">ID Verification: {chef.idVerificationDocUrl || 'Pending upload'}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {chef.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => moderateChef(chef.id, { status: 'approved', isVerifiedChef: true })}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                  >
                    Approve & Verify
                  </button>
                )}
                {chef.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => moderateChef(chef.id, { status: 'rejected' })}
                    className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 rounded-lg cursor-pointer"
                  >
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => moderateChef(chef.id, { isVerifiedChef: !chef.isVerifiedChef })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer ${
                    chef.isVerifiedChef ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'border-stone-200 text-stone-600'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Chef Badge
                </button>
                <button
                  type="button"
                  onClick={() => moderateChef(chef.id, { isVerifiedKitchen: !chef.isVerifiedKitchen })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer ${
                    chef.isVerifiedKitchen ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'border-stone-200 text-stone-600'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Kitchen Badge
                </button>
                <button
                  type="button"
                  onClick={() => moderateChef(chef.id, { isChefOfMonth: !chef.isChefOfMonth, isFeatured: true })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer ${
                    chef.isChefOfMonth ? 'bg-orange-50 border-orange-300 text-orange-800' : 'border-stone-200 text-stone-600'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" /> Chef of Month
                </button>
                {chef.isSampleData && (
                  <button
                    type="button"
                    onClick={() => moderateChef(chef.id, { isSampleData: false })}
                    className="px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    Mark Live Real Data
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => moderateChef(chef.id, { status: chef.status === 'suspended' ? 'approved' : 'suspended' })}
                  className="px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg text-stone-700 cursor-pointer"
                >
                  {chef.status === 'suspended' ? 'Unsuspend' : 'Suspend'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteChef(chef.id)}
                  className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                  title="Delete Chef"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: Cities & Neighborhoods Manager */}
      {tab === 'locations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddCity} className="lg:col-span-4 bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-3 h-fit">
            <h2 className="font-semibold text-base text-stone-900">Add New Pakistani City</h2>
            <input required type="text" value={newCityEn} onChange={(e) => setNewCityEn(e.target.value)} placeholder="City Name (English)" className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg" />
            <input type="text" value={newCityUr} onChange={(e) => setNewCityUr(e.target.value)} placeholder="City Name (Urdu)" className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg" dir="rtl" />
            <input type="text" value={newCityProv} onChange={(e) => setNewCityProv(e.target.value)} placeholder="Province" className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg" />
            <button type="submit" className="w-full py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer">Add City</button>

            <div className="pt-4 border-t border-stone-200 space-y-2">
              <p className="text-xs font-semibold text-stone-700">Active Cities ({data.cities.length})</p>
              <div className="max-h-56 overflow-y-auto space-y-1.5">
                {data.cities.map((c) => (
                  <div key={c.id} className="flex items-center justify-between text-xs bg-white px-2.5 py-1.5 rounded border border-stone-200">
                    <button type="button" onClick={() => setTargetCityId(c.id)} className="font-medium text-stone-800 hover:text-emerald-700 cursor-pointer">
                      {c.nameEn} ({c.neighborhoods.length})
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/cities/${c.id}`, { method: 'DELETE' });
                        await syncAll();
                      }}
                      className="text-stone-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </form>

          <div className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-orange-600" />
                <span>Manage Neighborhoods for {selectedCityObj?.nameEn}</span>
              </h2>
              <select value={targetCityId} onChange={(e) => setTargetCityId(e.target.value)} className="px-3 py-1.5 text-sm border border-stone-200 rounded-lg">
                {data.cities.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
              </select>
            </div>

            <form onSubmit={handleAddArea} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input required type="text" value={newAreaEn} onChange={(e) => setNewAreaEn(e.target.value)} placeholder="Area Name (English)" className="px-3 py-2 text-sm border border-stone-200 rounded-lg" />
              <input type="text" value={newAreaUr} onChange={(e) => setNewAreaUr(e.target.value)} placeholder="Area Name (Urdu)" className="px-3 py-2 text-sm border border-stone-200 rounded-lg" dir="rtl" />
              <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer">
                Add Neighborhood
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedCityObj?.neighborhoods.map((area) => (
                <div key={area.id} className="border border-stone-200 rounded-lg p-3 flex items-center justify-between gap-2">
                  {editingArea?.id === area.id ? (
                    <div className="flex-1 flex flex-col gap-1.5">
                      <input type="text" value={editingArea.nameEn} onChange={(e) => setEditingArea({ ...editingArea, nameEn: e.target.value })} className="px-2 py-1 text-xs border border-stone-300 rounded" />
                      <input type="text" value={editingArea.nameUr} onChange={(e) => setEditingArea({ ...editingArea, nameUr: e.target.value })} className="px-2 py-1 text-xs border border-stone-300 rounded" dir="rtl" />
                      <div className="flex gap-2">
                        <button type="button" onClick={handleSaveAreaEdit} className="px-2 py-1 text-[11px] bg-emerald-700 text-white rounded cursor-pointer">Save</button>
                        <button type="button" onClick={() => setEditingArea(null)} className="px-2 py-1 text-[11px] border rounded cursor-pointer">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{area.nameEn}</p>
                        <p className="font-urdu text-xs text-emerald-800">{area.nameUr}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingArea({ cityId: selectedCityObj.id, id: area.id, nameEn: area.nameEn, nameUr: area.nameUr })}
                          className="text-xs text-emerald-700 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArea(selectedCityObj.id, area.id)}
                          className="text-stone-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Food Cultures & Menu Categories */}
      {tab === 'cultures' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-emerald-700" />
              <span>Food Cultures ({data.cultures.length})</span>
            </h2>
            <div className="flex gap-2">
              <input type="text" value={newCultureEn} onChange={(e) => setNewCultureEn(e.target.value)} placeholder="Culture (English)" className="flex-1 px-3 py-2 text-xs border border-stone-200 rounded-lg" />
              <input type="text" value={newCultureUr} onChange={(e) => setNewCultureUr(e.target.value)} placeholder="Urdu" className="w-32 px-3 py-2 text-xs border border-stone-200 rounded-lg" dir="rtl" />
              <button
                type="button"
                onClick={async () => {
                  if (!newCultureEn.trim()) return;
                  await apiFetch('/api/admin/cultures', {
                    method: 'POST',
                    body: JSON.stringify({ nameEn: newCultureEn, nameUr: newCultureUr }),
                  });
                  setNewCultureEn('');
                  setNewCultureUr('');
                  await syncAll();
                }}
                className="px-3 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {data.cultures.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs border border-stone-200 rounded-lg px-3 py-2">
                  <span><strong>{c.nameEn}</strong> · {c.nameUr}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/admin/cultures/${c.id}`, { method: 'DELETE' });
                      await syncAll();
                    }}
                    className="text-stone-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-stone-900">Menu Categories ({data.menuCategories.length})</h2>
            <div className="flex gap-2">
              <input type="text" value={newCatEn} onChange={(e) => setNewCatEn(e.target.value)} placeholder="Category (English)" className="flex-1 px-3 py-2 text-xs border border-stone-200 rounded-lg" />
              <input type="text" value={newCatUr} onChange={(e) => setNewCatUr(e.target.value)} placeholder="Urdu" className="w-32 px-3 py-2 text-xs border border-stone-200 rounded-lg" dir="rtl" />
              <button
                type="button"
                onClick={async () => {
                  if (!newCatEn.trim()) return;
                  await apiFetch('/api/admin/categories', {
                    method: 'POST',
                    body: JSON.stringify({ nameEn: newCatEn, nameUr: newCatUr }),
                  });
                  setNewCatEn('');
                  setNewCatUr('');
                  await syncAll();
                }}
                className="px-3 py-2 text-xs font-semibold text-white bg-orange-600 rounded-lg cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {data.menuCategories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between text-xs border border-stone-200 rounded-lg px-3 py-2">
                  <span><strong>{cat.nameEn}</strong> · {cat.nameUr}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
                      await syncAll();
                    }}
                    className="text-stone-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Orders & Commission */}
      {tab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-base text-stone-900">Marketplace Commission Rate & Sales Report</h2>
              <p className="text-xs text-stone-600 tabular-nums">
                Total Gross Sales: {formatPkr(data.metrics.totalSalesPkr)} · Total Platform Commission: {formatPkr(data.metrics.totalCommissionPkr)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={30}
                value={commissionRate}
                onChange={(e) => setCommissionRate(Number(e.target.value))}
                className="w-20 px-2.5 py-1.5 text-sm bg-white border border-stone-200 rounded-lg tabular-nums"
              />
              <span className="text-xs text-stone-600">%</span>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch('/api/admin/config', {
                    method: 'PATCH',
                    body: JSON.stringify({ commissionRatePercent: commissionRate }),
                  });
                  await syncAll();
                  showToast('Commission rate updated');
                }}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
              >
                Update Rate
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {data.orders.map((order) => (
              <div key={order.id} className="bg-white border border-stone-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-stone-900 tabular-nums">
                    {order.id} · {order.customerName} → {order.chefName}
                  </p>
                  <p className="text-xs text-stone-600">
                    {order.items.map((i) => `${i.nameEn} × ${i.quantity}`).join(', ')}
                  </p>
                  <p className="text-xs text-stone-500 tabular-nums">
                    Subtotal: {formatPkr(order.subtotalPkr)} · Delivery: {formatPkr(order.deliveryFeePkr)} · Commission: {formatPkr(order.commissionPkr)} · Total: {formatPkr(order.totalPkr)}
                  </p>
                </div>
                <select
                  value={order.status}
                  onChange={async (e) => {
                    await apiFetch(`/api/orders/${order.id}/status`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status: e.target.value as OrderStatus }),
                    });
                    await syncAll();
                  }}
                  className="px-3 py-1.5 text-xs font-semibold border border-stone-300 rounded-lg bg-stone-50"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="preparing">Preparing</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Users & Reviews */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-stone-900">Registered Users ({data.users.length})</h2>
            {data.users.map((u) => (
              <div key={u.id} className="border border-stone-200 rounded-lg p-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-stone-900">{u.name} ({u.role})</p>
                  <p className="text-stone-500">{u.email} · {u.phone}</p>
                </div>
                {u.role !== 'admin' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/admin/users/${u.id}/suspend`, {
                        method: 'PATCH',
                        body: JSON.stringify({ suspended: !u.suspended }),
                      });
                      await syncAll();
                    }}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      u.suspended ? 'bg-red-50 border-red-300 text-red-700' : 'border-stone-200 text-stone-700'
                    }`}
                  >
                    {u.suspended ? 'Unsuspend' : 'Suspend'}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-stone-900">Customer Reviews Moderation ({data.reviews.length})</h2>
            {data.reviews.map((r) => (
              <div key={r.id} className="border border-stone-200 rounded-lg p-3 flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-stone-900">{r.customerName} · {r.rating}/5 Stars</p>
                  <p className="text-stone-600 mt-1">{r.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/admin/reviews/${r.id}`, { method: 'DELETE' });
                    await syncAll();
                  }}
                  className="text-stone-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Support & Custom Requests */}
      {tab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-stone-900">Support & Complaints ({data.supportTickets.length})</h2>
            {data.supportTickets.map((tkt) => (
              <div key={tkt.id} className="border border-stone-200 rounded-lg p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-900">{tkt.id} · {tkt.subject}</span>
                  <select
                    value={tkt.status}
                    onChange={async (e) => {
                      await apiFetch(`/api/admin/tickets/${tkt.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: e.target.value }),
                      });
                      await syncAll();
                    }}
                    className="px-2 py-1 border border-stone-200 rounded"
                  >
                    <option value="open">Open</option>
                    <option value="in_review">In Review</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <p className="text-stone-600">{tkt.name} ({tkt.contact}) — {tkt.message}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-stone-900">Custom Food & Catering Requests ({data.customRequests.length})</h2>
            {data.customRequests.map((reqItem) => (
              <div key={reqItem.id} className="border border-stone-200 rounded-lg p-4 space-y-1 text-xs">
                <p className="font-bold text-stone-900">{reqItem.id} · {reqItem.dishTitle}</p>
                <p className="text-stone-600">{reqItem.customerName} ({reqItem.customerPhone}) · {reqItem.servings} guests · Budget {formatPkr(reqItem.budgetPkr)}</p>
                <p className="text-stone-500">{reqItem.details}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

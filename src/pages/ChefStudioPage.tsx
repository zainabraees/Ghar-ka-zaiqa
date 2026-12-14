import { useEffect, useState } from 'react';
import { CheckCircle2, LogOut, Plus, Trash2, Upload } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr } from '../i18n/translations.ts';
import type { OrderStatus } from '../types/marketplace.ts';
import { apiFetch, uploadMediaFile } from '../utils/api.ts';

export function ChefStudioPage() {
  const { user, chefProfile, chefOrders, menuCategories, navigate, refreshData, logout, showToast } = useMarketplace();

  const [canCookText, setCanCookText] = useState('');
  const [cannotCookText, setCannotCookText] = useState('');
  const [timings, setTimings] = useState('');

  // New menu item state
  const [dishName, setDishName] = useState('');
  const [dishCategory, setDishCategory] = useState('Traditional Food');
  const [dishPrice, setDishPrice] = useState(900);
  const [dishPortion, setDishPortion] = useState('Serves 2');
  const [dishDesc, setDishDesc] = useState('');
  const [dishVeg, setDishVeg] = useState(false);
  const [dishImageUrl, setDishImageUrl] = useState('');

  useEffect(() => {
    if (chefProfile) {
      setCanCookText(chefProfile.canCookDishes.join(', '));
      setCannotCookText(chefProfile.cannotCookDishes.join(', '));
      setTimings(chefProfile.availableTimings);
    }
  }, [chefProfile]);

  if (!user || !chefProfile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-stone-900">Home Chef Studio</h1>
        <p className="text-sm text-stone-600">Sign in with a Home Chef account or register your kitchen to access Chef Studio.</p>
        <button type="button" onClick={() => navigate({ page: 'join-chef' })} className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer">
          Register as a Home Chef
        </button>
      </div>
    );
  }

  const handleSaveSpecialties = async () => {
    try {
      await apiFetch(`/api/chefs/${chefProfile.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          canCookDishes: canCookText.split(',').map((s) => s.trim()).filter(Boolean),
          cannotCookDishes: cannotCookText.split(',').map((s) => s.trim()).filter(Boolean),
          availableTimings: timings,
        }),
      });
      await refreshData();
      showToast('Chef profile & unavailable list updated');
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  const handleAddDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName.trim()) return;
    try {
      const nextMenu = [
        ...chefProfile.menu,
        {
          id: `menu-${Date.now()}`,
          chefId: chefProfile.id,
          nameEn: dishName.trim(),
          nameUr: dishName.trim(),
          descriptionEn: dishDesc.trim() || 'Freshly prepared homemade dish.',
          descriptionUr: dishDesc.trim() || 'تازہ گھریلو کھانا۔',
          category: dishCategory,
          pricePkr: Number(dishPrice) || 850,
          portionSize: dishPortion || 'Serves 2',
          ingredients: ['Homemade Spices'],
          prepTimeMinutes: 45,
          isAvailable: true,
          minOrderQty: 1,
          isVegetarian: dishVeg,
          imageUrl: dishImageUrl || undefined,
        },
      ];
      await apiFetch(`/api/chefs/${chefProfile.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ menu: nextMenu }),
      });
      setDishName('');
      setDishDesc('');
      setDishImageUrl('');
      await refreshData();
      showToast('Dish added to menu');
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  const handleToggleDishAvailability = async (itemId: string) => {
    const nextMenu = chefProfile.menu.map((m) =>
      m.id === itemId ? { ...m, isAvailable: !m.isAvailable } : m
    );
    await apiFetch(`/api/chefs/${chefProfile.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ menu: nextMenu }),
    });
    await refreshData();
  };

  const handleDeleteDish = async (itemId: string) => {
    const nextMenu = chefProfile.menu.filter((m) => m.id !== itemId);
    await apiFetch(`/api/chefs/${chefProfile.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ menu: nextMenu }),
    });
    await refreshData();
    showToast('Dish removed');
  };

  const handleUploadVideo = async (file: File | undefined) => {
    if (!file) return;
    const url = await uploadMediaFile(file);
    const nextVideos = [
      ...chefProfile.cookingVideos,
      {
        id: `vid-${Date.now()}`,
        titleEn: file.name.replace(/\.[^.]+$/, ''),
        titleUr: 'کوکنگ ویڈیو',
        category: 'cooking' as const,
        videoUrl: url,
        durationSec: 15,
      },
    ];
    await apiFetch(`/api/chefs/${chefProfile.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ cookingVideos: nextVideos }),
    });
    await refreshData();
    showToast('Cooking video added');
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    await apiFetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await refreshData();
    showToast(`Order ${orderId} marked ${status}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-xs font-semibold text-emerald-800">
            Home Chef Studio · Status: <span className="uppercase">{chefProfile.status}</span>
          </p>
          <h1 className="font-display text-3xl font-bold text-stone-900 mt-1">{chefProfile.fullName}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'chef', chefId: chefProfile.id })}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
          >
            View Public Profile
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-700 border border-stone-300 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Specialties & Currently Unavailable Editor */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-stone-900">
          Edit Specialties, "Currently Not Available" & Timings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">My Cooking Specialties (What I Can Cook)</label>
            <textarea rows={2} value={canCookText} onChange={(e) => setCanCookText(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Currently Not Available (What I Cannot Cook)</label>
            <textarea rows={2} value={cannotCookText} onChange={(e) => setCannotCookText(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Available Timings</label>
            <input type="text" value={timings} onChange={(e) => setTimings(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Upload New Cooking Video</label>
            <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium border border-stone-200 rounded-lg cursor-pointer hover:bg-stone-50">
              <Upload className="w-4 h-4 text-orange-600" />
              <span>Select Video File</span>
              <input type="file" accept="video/*" onChange={(e) => handleUploadVideo(e.target.files?.[0])} className="hidden" />
            </label>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSaveSpecialties}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Save Profile Settings</span>
        </button>
      </div>

      {/* Menu Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleAddDish} className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-3 h-fit">
          <h3 className="font-semibold text-base text-stone-900 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-emerald-700" />
            <span>Add New Menu Dish</span>
          </h3>
          <input required type="text" value={dishName} onChange={(e) => setDishName(e.target.value)} placeholder="Dish Name *" className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg" />
          <select value={dishCategory} onChange={(e) => setDishCategory(e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg">
            {menuCategories.map((c) => (
              <option key={c.id} value={c.nameEn}>{c.nameEn}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={50} value={dishPrice} onChange={(e) => setDishPrice(Number(e.target.value))} placeholder="PKR Price" className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg" />
            <input type="text" value={dishPortion} onChange={(e) => setDishPortion(e.target.value)} placeholder="Portion" className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg" />
          </div>
          <textarea rows={2} value={dishDesc} onChange={(e) => setDishDesc(e.target.value)} placeholder="Description & ingredients..." className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg" />
          <label className="flex items-center gap-2 text-xs text-stone-700">
            <input type="checkbox" checked={dishVeg} onChange={(e) => setDishVeg(e.target.checked)} />
            <span>Vegetarian Dish</span>
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) setDishImageUrl(await uploadMediaFile(file));
            }}
            className="text-xs text-stone-600"
          />
          <button type="submit" className="w-full py-2.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer">
            Add to Menu
          </button>
        </form>

        <div className="lg:col-span-2 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <h3 className="font-display text-xl font-bold text-stone-900">Your Menu Items ({chefProfile.menu.length})</h3>
          <div className="space-y-3">
            {chefProfile.menu.map((item) => (
              <div key={item.id} className="border border-stone-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-stone-900">{item.nameEn}</p>
                  <p className="text-xs text-stone-500 tabular-nums">{item.category} · {item.portionSize} · {formatPkr(item.pricePkr)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleDishAvailability(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      item.isAvailable ? 'border-emerald-300 text-emerald-800 bg-emerald-50' : 'border-stone-200 text-stone-500'
                    }`}
                  >
                    {item.isAvailable ? 'Available' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteDish(item.id)}
                    className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Incoming Orders */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-stone-900">Incoming Customer Orders ({chefOrders.length})</h2>
        {chefOrders.length === 0 ? (
          <p className="text-sm text-stone-600">No incoming orders yet.</p>
        ) : (
          <div className="space-y-3">
            {chefOrders.map((order) => (
              <div key={order.id} className="border border-stone-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-stone-900 tabular-nums">{order.id} · {order.customerName} ({order.customerPhone})</p>
                  <p className="text-xs text-stone-600">{order.items.map((i) => `${i.nameEn} × ${i.quantity}`).join(', ')}</p>
                  <p className="text-xs text-stone-500 mt-0.5">{order.deliveryAddress} · {formatPkr(order.totalPkr)}</p>
                </div>
                <select
                  value={order.status}
                  onChange={(e) => handleOrderStatus(order.id, e.target.value as OrderStatus)}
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
        )}
      </div>
    </div>
  );
}

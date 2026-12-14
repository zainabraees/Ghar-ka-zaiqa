import { Heart, LogOut, Package, ShoppingBag } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr, t } from '../i18n/translations.ts';
import { ChefCard } from '../components/ChefCard.tsx';

export function CustomerAccountPage() {
  const { lang, user, chefs, customerOrders, navigate, logout, setAuthModalOpen } = useMarketplace();

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-stone-900">Sign In Required</h1>
        <p className="text-sm text-stone-600">Sign in to view your order history, live tracking, and favorite home chefs.</p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
        >
          {t(lang, 'navLogin')}
        </button>
      </div>
    );
  }

  const favoriteChefs = chefs.filter((c) => user.favoriteChefIds.includes(c.id));

  const statusLabels: Record<string, string> = {
    pending: 'Pending Chef Confirmation',
    confirmed: 'Confirmed by Chef',
    preparing: 'Preparing Freshly in Kitchen',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-xs font-semibold text-emerald-800">Customer Account</p>
          <h1 className="font-display text-3xl font-bold text-stone-900 mt-1">{user.name}</h1>
          <p className="text-sm text-stone-600 mt-0.5">{user.phone} · {user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {user.role === 'admin' && (
            <button type="button" onClick={() => navigate({ page: 'admin' })} className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer">
              Open Admin Dashboard
            </button>
          )}
          {user.role === 'chef' && (
            <button type="button" onClick={() => navigate({ page: 'chef-studio' })} className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer">
              Open Chef Studio
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Order History & Live Tracking */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-stone-900 flex items-center gap-2">
          <Package className="w-5 h-5 text-orange-600" />
          <span>Order History & Tracking ({customerOrders.length})</span>
        </h2>

        {customerOrders.length === 0 ? (
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-8 text-center space-y-3">
            <ShoppingBag className="w-7 h-7 text-stone-400 mx-auto" />
            <p className="text-sm text-stone-600">You have not placed any orders yet.</p>
            <button type="button" onClick={() => navigate({ page: 'explore' })} className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer">
              Browse Home Chefs
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {customerOrders.map((order) => (
              <div key={order.id} className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-stone-900 tabular-nums">
                      {order.id} · {order.chefName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {new Date(order.createdAt).toLocaleString()} · {order.fulfillmentType.toUpperCase()} · {order.paymentMethod.toUpperCase()}
                    </p>
                  </div>
                  <div className="text-end">
                    <span className="text-xs font-semibold text-emerald-800">{statusLabels[order.status] || order.status}</span>
                    <p className="text-base font-bold text-stone-900 tabular-nums">{formatPkr(order.totalPkr)}</p>
                  </div>
                </div>
                <div className="text-xs text-stone-600 border-t border-stone-100 pt-2">
                  {order.items.map((i) => `${i.nameEn} × ${i.quantity}`).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Favorite Chefs */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-stone-900 flex items-center gap-2">
          <Heart className="w-5 h-5 text-orange-600" />
          <span>Saved Favorite Home Chefs ({favoriteChefs.length})</span>
        </h2>
        {favoriteChefs.length === 0 ? (
          <p className="text-sm text-stone-600">Click the heart icon on any chef card to save your favorite home kitchens.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteChefs.map((chef) => (
              <ChefCard key={chef.id} chef={chef} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

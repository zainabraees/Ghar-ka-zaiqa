import { useState } from 'react';
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr, t } from '../i18n/translations.ts';
import type { MarketplaceOrder } from '../types/marketplace.ts';
import { apiFetch } from '../utils/api.ts';

export function CartDrawer() {
  const {
    lang,
    cart,
    cartOpen,
    setCartOpen,
    chefs,
    user,
    updateCartQty,
    clearCart,
    refreshData,
    showToast,
  } = useMarketplace();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [scheduledTime, setScheduledTime] = useState('7:30 PM');
  const [paymentMethod, setPaymentMethod] = useState<MarketplaceOrder['paymentMethod']>('cod');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<MarketplaceOrder | null>(null);

  if (!cartOpen) return null;

  const chef = cart.length ? chefs.find((c) => c.id === cart[0].chefId) : undefined;
  const subtotal = cart.reduce((s, item) => s + item.menuItem.pricePkr * item.quantity, 0);
  const deliveryFee = fulfillmentType === 'pickup' ? 0 : chef?.deliveryFeePkr || 150;
  const total = subtotal + (cart.length ? deliveryFee : 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length || !chef) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: MarketplaceOrder }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName || user?.name || 'Customer',
          customerPhone: customerPhone || user?.phone,
          deliveryAddress: fulfillmentType === 'pickup' ? 'Self Pickup' : deliveryAddress,
          chefId: chef.id,
          items: cart.map((c) => ({ menuItemId: c.menuItem.id, quantity: c.quantity })),
          fulfillmentType,
          scheduledDate,
          scheduledTime,
          notes,
          paymentMethod,
        }),
      });
      setConfirmedOrder(res.order);
      clearCart();
      await refreshData();
      showToast('Order submitted & chef notified via WhatsApp alert!');
    } catch (err) {
      showToast((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-xl">
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-orange-600" />
            <h2 className="font-display text-lg font-bold text-stone-900">{t(lang, 'cartTitle')}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setCartOpen(false);
            }}
            className="p-1.5 text-stone-500 hover:text-stone-900 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {confirmedOrder ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Order {confirmedOrder.id} Confirmed</span>
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">
                Your homemade food order with <strong>{confirmedOrder.chefName}</strong> has been saved and queued for preparation.
              </p>
              <div className="text-xs text-stone-700 space-y-1 pt-2 border-t border-emerald-200 tabular-nums">
                <p><strong>Total:</strong> {formatPkr(confirmedOrder.totalPkr)}</p>
                <p><strong>Payment:</strong> {confirmedOrder.paymentMethod.toUpperCase()}</p>
                <p><strong>Schedule:</strong> {confirmedOrder.scheduledDate} · {confirmedOrder.scheduledTime}</p>
              </div>
              {chef && (
                <a
                  href={`https://wa.me/${chef.whatsapp}?text=${encodeURIComponent(
                    `Assalam-o-Alaikum ${chef.fullName}! I placed Order ${confirmedOrder.id} (${formatPkr(confirmedOrder.totalPkr)}) on GharKaZaiqa.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 w-full justify-center px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg mt-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send WhatsApp Confirmation to Chef</span>
                </a>
              )}
            </div>
          ) : cart.length === 0 ? (
            <p className="text-sm text-stone-600 text-center py-12">{t(lang, 'emptyCart')}</p>
          ) : (
            <>
              <div className="space-y-3">
                <p className="text-xs font-semibold text-emerald-800">
                  Kitchen: {cart[0].chefName}
                </p>
                {cart.map((item) => (
                  <div key={item.menuItem.id} className="border border-stone-200 rounded-lg p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-900 truncate">
                        {lang === 'ur' ? item.menuItem.nameUr : item.menuItem.nameEn}
                      </p>
                      <p className="text-xs text-stone-500 tabular-nums">
                        {formatPkr(item.menuItem.pricePkr)} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.menuItem.id, item.quantity - 1)}
                        className="p-1 border border-stone-200 rounded hover:bg-stone-100 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold w-6 text-center tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.menuItem.id, item.quantity + 1)}
                        className="p-1 border border-stone-200 rounded hover:bg-stone-100 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.menuItem.id, 0)}
                        className="p-1 text-stone-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-3 pt-3 border-t border-stone-200">
                <h3 className="text-sm font-bold text-stone-900">Delivery & Advance Booking Details</h3>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                />
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Mobile / WhatsApp Number *"
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('delivery')}
                    className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                      fulfillmentType === 'delivery' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    Home Delivery ({formatPkr(chef?.deliveryFeePkr || 150)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('pickup')}
                    className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                      fulfillmentType === 'pickup' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    Self Pickup (Free)
                  </button>
                </div>
                {fulfillmentType === 'delivery' && (
                  <textarea
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Street, Sector/Area, City *"
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                  />
                )}
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    placeholder="Preferred Time"
                    className="px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                </div>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as MarketplaceOrder['paymentMethod'])}
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                >
                  <option value="cod">Cash on Delivery (COD)</option>
                  <option value="easypaisa">EasyPaisa Transfer</option>
                  <option value="jazzcash">JazzCash Transfer</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Spice preference or special instructions..."
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                />
              </form>
            </>
          )}
        </div>

        {cart.length > 0 && !confirmedOrder && (
          <div className="p-5 border-t border-stone-200 bg-stone-50 space-y-3">
            <div className="space-y-1 text-xs text-stone-600 tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPkr(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>{formatPkr(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-stone-900 pt-1 border-t border-stone-200">
                <span>Total</span>
                <span>{formatPkr(total)}</span>
              </div>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl cursor-pointer"
            >
              {submitting ? 'Placing Order...' : t(lang, 'checkoutBtn')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

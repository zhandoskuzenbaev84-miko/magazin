import React, { useState } from 'react';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import { ProductIllustration } from './ProductIllustration';

export function CartView() {
  const {
    cart,
    cartCount,
    cartTotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    setActiveTab,
    currentUser,
  } = useStore();
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleDemoCheckout = () => {
    clearCart();
    setOrderPlaced(true);
  };

  if (orderPlaced) {
    return (
      <section className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 text-center shadow-sm">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-brand-mint text-brand-teal flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-brand-navy">
          Demo buyurtma rasmiylashtirildi!
        </h2>
        <p className="mt-2 text-slate-600 text-sm sm:text-base">
          {currentUser
            ? `Rahmat, ${currentUser.name}! Bu demo loyiha bo‘lgani uchun haqiqiy pul yechilmadi.`
            : 'Bu demo magazin bo‘lgani uchun haqiqiy pul yechilmadi va to‘lov API ishlatilmadi.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setOrderPlaced(false);
            setActiveTab('catalog');
          }}
          className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-teal hover:bg-brand-tealHover text-white font-semibold text-sm transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Katalogga qaytish</span>
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl font-extrabold text-brand-navy">Savat</h2>
          <p className="text-sm text-slate-600">
            Jami {cartCount} ta mahsulot tanlangan
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-brand-navy hover:bg-slate-100 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Katalogga qaytish</span>
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-brand-navy">Savatingiz hozircha bo‘sh</h3>
          <p className="mt-1 text-sm text-slate-500">
            Katalogdan mahsulot tanlab &ldquo;Savatga qo‘shish&rdquo; tugmasini bosing.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className="mt-5 px-5 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-tealHover text-white text-sm font-semibold transition"
          >
            Mahsulotlarni ko‘rish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {cart.map((item) => (
              <div
                key={item.id}
                data-testid={`cart-item-${item.id}`}
                className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-20 h-16 rounded-xl bg-slate-100 shrink-0 overflow-hidden">
                    <ProductIllustration
                      type={item.svgType}
                      accent={item.accent}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-brand-teal font-medium">{item.category}</p>
                    <h3 className="font-bold text-brand-navy truncate">{item.name}</h3>
                    <p className="text-sm font-semibold text-slate-600">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, -1)}
                      aria-label={`${item.name} sonini kamaytirish`}
                      className="p-2 text-brand-navy hover:bg-slate-200 rounded-l-xl transition"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span
                      data-testid={`cart-qty-${item.id}`}
                      className="px-3 text-sm font-bold text-brand-navy min-w-[32px] text-center"
                    >
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, 1)}
                      aria-label={`${item.name} sonini oshirish`}
                      className="p-2 text-brand-navy hover:bg-slate-200 rounded-r-xl transition"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="font-extrabold text-brand-navy text-sm sm:text-base whitespace-nowrap">
                    {formatPrice(item.price * item.qty)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`${item.name} o'chirish`}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="bg-white rounded-2xl border border-slate-200 p-5 h-fit shadow-sm">
            <h3 className="text-lg font-extrabold text-brand-navy mb-4">Buyurtma xulosasi</h3>
            <div className="space-y-2 text-sm border-b border-slate-200 pb-4">
              <div className="flex justify-between text-slate-600">
                <span>Mahsulotlar ({cartCount} dona)</span>
                <span className="font-semibold text-brand-navy">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Yetkazib berish (demo)</span>
                <span className="font-semibold text-brand-teal">Bepul</span>
              </div>
            </div>

            <div className="flex justify-between items-center py-4">
              <span className="font-bold text-brand-navy">Jami narx:</span>
              <span data-testid="cart-total" className="text-xl font-extrabold text-brand-teal">
                {formatPrice(cartTotal)}
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-4 bg-slate-50 rounded-xl p-3 border border-slate-200">
              Demo rejim: haqiqiy pul yechilmaydi. Buyurtma faqat foydalanuvchi tugmani bosganda tasdiqlanadi.
            </p>

            <button
              type="button"
              onClick={handleDemoCheckout}
              className="w-full py-3 rounded-xl bg-brand-teal hover:bg-brand-tealHover text-white font-semibold text-sm transition"
            >
              Demo buyurtmani tasdiqlash
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}

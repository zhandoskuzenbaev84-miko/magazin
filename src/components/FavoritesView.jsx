import React from 'react';
import { Heart, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export function FavoritesView() {
  const {
    products,
    favorites,
    toggleFavorite,
    addToCart,
    setDetailProduct,
    setActiveTab,
  } = useStore();

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <section className="max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl font-extrabold text-brand-navy">Sevimlilar</h2>
          <p className="text-sm text-slate-600">
            Siz yoqtirgan {favoriteProducts.length} ta mahsulot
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

      {favoriteProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-3">
            <Heart className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-brand-navy">Sevimlilar ro‘yxati bo‘sh</h3>
          <p className="mt-1 text-sm text-slate-500">
            Yoqqan mahsulotingizdagi yurakcha tugmasini bosing.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className="mt-5 px-5 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-tealHover text-white text-sm font-semibold transition"
          >
            Katalogga o‘tish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {favoriteProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorite={true}
              isSelected={false}
              onToggleFavorite={toggleFavorite}
              onAddToCart={addToCart}
              onOpenDetail={setDetailProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}

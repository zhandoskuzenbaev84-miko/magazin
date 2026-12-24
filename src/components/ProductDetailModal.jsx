import React from 'react';
import { X, Heart, ShoppingCart, CheckCircle2 } from 'lucide-react';
import { formatPrice } from '../data/products';
import { ProductIllustration } from './ProductIllustration';

export function ProductDetailModal({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToCart,
}) {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="absolute top-3 right-3 z-10 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-5 sm:p-6">
          <div className="rounded-2xl bg-slate-100 p-3 flex items-center justify-center">
            <ProductIllustration
              type={product.svgType}
              accent={product.accent}
              className="w-full max-w-[260px] h-auto"
            />
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-brand-mint text-brand-teal text-xs font-semibold">
                  {product.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                  {product.badge}
                </span>
              </div>

              <h2 id="detail-title" className="text-xl sm:text-2xl font-extrabold text-brand-navy">
                {product.name}
              </h2>

              <p className="mt-2 text-2xl font-extrabold text-brand-teal">
                {formatPrice(product.price)}
              </p>

              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>

              <ul className="mt-4 space-y-1.5">
                {product.specs.map((spec) => (
                  <li key={spec} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAddToCart(product)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brand-teal hover:bg-brand-tealHover text-white font-semibold text-sm transition"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Savatga qo‘shish</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                className={`p-3 rounded-xl border transition ${
                  isFavorite
                    ? 'bg-rose-50 border-rose-200 text-rose-500'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
                aria-label="Sevimli"
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

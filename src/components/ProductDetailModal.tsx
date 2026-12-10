import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Perfume } from '../types/perfume';
import { formatCurrency } from '../utils/commerce';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';

interface ProductDetailModalProps {
  perfume: Perfume | null;
  onClose: () => void;
  onAddToCart: (perfume: Perfume, volume: string, price: number, quantity: number) => void;
}

export function ProductDetailModal({
  perfume,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [sizeIdx, setSizeIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setSizeIdx(0);
    setQuantity(1);
    setImgError(false);
  }, [perfume?.id]);

  useEffect(() => {
    if (!perfume) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [perfume, onClose]);

  if (!perfume) return null;

  const activeSize = perfume.sizes[sizeIdx] ?? perfume.sizes[0];

  const handleConfirmAdd = () => {
    onAddToCart(perfume, activeSize.volume, activeSize.price, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#071429]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[#F4F7FB] border border-[#D9E2EF] max-w-3xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`md:col-span-5 border-b md:border-b-0 md:border-r border-[#D9E2EF] min-h-[280px] flex items-center justify-center ${
            perfume.image && !imgError ? 'bg-white p-6' : 'bg-[#EAF0F8]'
          }`}
        >
          {perfume.image && !imgError ? (
            <img
              src={perfume.image}
              alt={`Frasco de perfume árabe ${perfume.name} GyC`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full max-h-[380px] object-contain"
            />
          ) : (
            <PerfumeBottleVisual
              styleKey={perfume.bottleStyle}
              brand={perfume.brand}
              name={perfume.name}
              className="min-h-[280px] w-full"
            />
          )}
        </div>

        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-3">
              <p className="text-xs text-[#475569]">
                <span className="font-semibold text-[#1D4ED8]">{perfume.brand}</span> · {perfume.family} · {perfume.concentration}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar detalle del perfume"
                className="p-1.5 text-[#475569] hover:text-[#0B1D3A] border border-[#D9E2EF] bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-4 mb-3">
              <h2 id="pdp-modal-title" className="font-display text-3xl font-medium text-[#0B1D3A]">
                {perfume.name}
              </h2>
              <span className="text-xl font-semibold text-[#0B1D3A] tabular-nums shrink-0">
                {formatCurrency(activeSize.price)}
              </span>
            </div>

            <p className="text-sm text-[#475569] leading-relaxed mb-6">{perfume.description}</p>

            {/* Olfactory Pyramid */}
            <div className="border-t border-b border-[#D9E2EF] py-4 space-y-2.5 text-sm mb-6">
              <div className="grid grid-cols-3 gap-2">
                <span className="text-xs uppercase tracking-wider text-[#64748B]">Salida</span>
                <span className="col-span-2 text-[#0B1D3A]">{perfume.notes.top.join(' · ')}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-xs uppercase tracking-wider text-[#64748B]">Corazón</span>
                <span className="col-span-2 text-[#0B1D3A]">{perfume.notes.heart.join(' · ')}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-xs uppercase tracking-wider text-[#64748B]">Fondo</span>
                <span className="col-span-2 text-[#0B1D3A]">{perfume.notes.base.join(' · ')}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <span className="text-xs uppercase tracking-wider text-[#64748B]">Fijación</span>
                <span className="col-span-2 text-[#475569]">
                  {perfume.longevity} · Estela {perfume.intensity.toLowerCase()}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#64748B] mb-1.5">Presentación</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {perfume.sizes.map((opt, idx) => (
                    <button
                      key={opt.volume}
                      type="button"
                      onClick={() => setSizeIdx(idx)}
                      className={`px-3 py-1.5 text-xs font-medium border cursor-pointer tabular-nums ${
                        idx === sizeIdx
                          ? 'bg-[#0B1D3A] text-[#F4F7FB] border-[#0B1D3A]'
                          : 'bg-white text-[#475569] border-[#C6D4E7] hover:border-[#1D4ED8]'
                      }`}
                    >
                      {opt.volume} — {formatCurrency(opt.price)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-[#64748B] mb-1.5">Cantidad</p>
                <div className="inline-flex items-center border border-[#C6D4E7] bg-white">
                  <button
                    type="button"
                    aria-label="Disminuir cantidad"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-1.5 text-sm text-[#0B1D3A] hover:bg-[#EAF0F8] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 py-1.5 text-sm font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="px-3 py-1.5 text-sm text-[#0B1D3A] hover:bg-[#EAF0F8] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmAdd}
              className="w-full py-3 px-5 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium hover:bg-[#163260] transition-colors cursor-pointer"
            >
              Agregar al pedido · {formatCurrency(activeSize.price * quantity)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

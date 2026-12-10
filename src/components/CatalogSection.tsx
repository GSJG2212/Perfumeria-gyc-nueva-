import { Check, Search } from 'lucide-react';
import { useState } from 'react';
import { PERFUMES } from '../data/perfumes';
import { Perfume, PerfumeBrand, PerfumeFamily } from '../types/perfume';
import { formatCurrency } from '../utils/commerce';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';

interface CatalogSectionProps {
  onSelectPerfume: (perfume: Perfume) => void;
  onAddToCart: (perfume: Perfume, volume: string, price: number) => void;
}

const BRANDS: PerfumeBrand[] = [
  'Todas',
  'Club de Nuit',
  'Hawas',
  'Lattafa',
  'Otras Casas Árabes',
];

const FAMILIES: PerfumeFamily[] = [
  'Todos',
  'Oud',
  'Ámbar y Especias',
  'Fresco y Acuático',
  'Floral y Almizcle',
  'Dulce y Vainilla',
];

export function CatalogSection({ onSelectPerfume, onAddToCart }: CatalogSectionProps) {
  const [selectedBrand, setSelectedBrand] = useState<PerfumeBrand>('Todas');
  const [selectedFamily, setSelectedFamily] = useState<PerfumeFamily>('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const filteredPerfumes = PERFUMES.filter((perfume) => {
    const matchesBrand = selectedBrand === 'Todas' || perfume.brand === selectedBrand;
    const matchesFamily = selectedFamily === 'Todos' || perfume.family === selectedFamily;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      perfume.name.toLowerCase().includes(q) ||
      perfume.brand.toLowerCase().includes(q) ||
      perfume.subtitle.toLowerCase().includes(q) ||
      perfume.family.toLowerCase().includes(q) ||
      [...perfume.notes.top, ...perfume.notes.heart, ...perfume.notes.base]
        .join(' ')
        .toLowerCase()
        .includes(q);
    return matchesBrand && matchesFamily && matchesSearch;
  });

  const handleSizeSelect = (perfumeId: string, idx: number) => {
    setSelectedSizes((prev) => ({ ...prev, [perfumeId]: idx }));
  };

  const handleQuickAdd = (perfume: Perfume) => {
    const sizeIdx = selectedSizes[perfume.id] ?? 0;
    const sizeOption = perfume.sizes[sizeIdx] ?? perfume.sizes[0];
    onAddToCart(perfume, sizeOption.volume, sizeOption.price);
    setRecentlyAddedId(perfume.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === perfume.id ? null : current));
    }, 1500);
  };

  return (
    <section id="perfumes" className="py-12 lg:py-16 bg-[#F4F7FB]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Section Heading & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#D9E2EF]">
          <div>
            <p className="text-xs tracking-wide text-[#1D4ED8] font-semibold mb-2">
              Catálogo GyC · {PERFUMES.length} Perfumes Árabes
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B1D3A] text-balance">
              Club de Nuit, Hawas, Lattafa y más casas árabes
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative">
              <label htmlFor="catalog-search" className="sr-only">
                Buscar perfume árabe, línea o nota olfativa
              </label>
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar Khamrah, Hawas, Intense..."
                className="w-full sm:w-72 pl-9 pr-3 py-2 text-sm bg-white border border-[#C6D4E7] text-[#0B1D3A] placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>
        </div>

        {/* Brand Line Filter Tabs + Family Filter Tabs */}
        <div className="py-5 space-y-3 border-b border-[#D9E2EF]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filtrar por línea o casa árabe"
              className="flex items-center gap-2 overflow-x-auto pb-1"
            >
              {BRANDS.map((brand) => {
                const active = selectedBrand === brand;
                return (
                  <button
                    key={brand}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedBrand(brand)}
                    className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#0B1D3A] text-[#F4F7FB] border-[#0B1D3A]'
                        : 'bg-white text-[#475569] border-[#D9E2EF] hover:border-[#1D4ED8] hover:text-[#0B1D3A]'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-medium text-[#475569] tabular-nums">
              Mostrando {filteredPerfumes.length} de {PERFUMES.length}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar por familia olfativa"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {FAMILIES.map((family) => {
              const active = selectedFamily === family;
              return (
                <button
                  key={family}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedFamily(family)}
                  className={`px-3 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-[#EAF0F8]/70 text-[#475569] border-[#D9E2EF] hover:border-[#1D4ED8] hover:text-[#0B1D3A]'
                  }`}
                >
                  {family}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredPerfumes.length === 0 ? (
          <div className="py-16 text-center bg-white border border-[#D9E2EF] mt-6">
            <p className="font-display text-2xl text-[#0B1D3A] mb-2">
              No encontramos fragancias con ese filtro
            </p>
            <p className="text-sm text-[#475569] mb-5">
              Prueba limpiando la búsqueda o eligiendo otra línea árabe.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedBrand('Todas');
                setSelectedFamily('Todos');
                setSearchTerm('');
              }}
              className="px-4 py-2 text-xs font-medium bg-[#0B1D3A] text-[#F4F7FB] cursor-pointer"
            >
              Mostrar todos los perfumes ({PERFUMES.length})
            </button>
          </div>
        ) : (
          <div
            data-testid="perfumes-catalog-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pt-6"
          >
            {filteredPerfumes.map((perfume) => {
              const sizeIdx = selectedSizes[perfume.id] ?? 0;
              const activeSize = perfume.sizes[sizeIdx] ?? perfume.sizes[0];
              const isAdded = recentlyAddedId === perfume.id;
              const imgFailed = failedImages[perfume.id];

              return (
                <article
                  key={perfume.id}
                  data-testid="perfume-card"
                  className="bg-white border border-[#D9E2EF] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD]"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectPerfume(perfume)}
                      aria-label={`Ver detalles de ${perfume.name}`}
                      className={`block w-full aspect-[4/3] overflow-hidden border-b border-[#D9E2EF] cursor-pointer text-left ${
                        perfume.image && !imgFailed ? 'bg-white' : 'bg-[#EAF0F8]'
                      }`}
                    >
                      {perfume.image && !imgFailed ? (
                        <img
                          src={perfume.image}
                          alt={`Frasco de perfume árabe ${perfume.name}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [perfume.id]: true }))
                          }
                          className="w-full h-full object-contain p-4 transition-transform duration-300 hover:scale-[1.04]"
                        />
                      ) : (
                        <PerfumeBottleVisual
                          styleKey={perfume.bottleStyle}
                          brand={perfume.brand}
                          name={perfume.name}
                        />
                      )}
                    </button>

                    <div className="p-6 pb-4">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#475569] mb-2">
                        <span className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-[#1D4ED8]">{perfume.brand}</span>
                          <span aria-hidden="true">·</span>
                          <span>{perfume.family}</span>
                          <span aria-hidden="true">·</span>
                          <span>{perfume.code}</span>
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-3 mb-2">
                        <h3 className="font-display text-2xl font-medium text-[#0B1D3A]">
                          <button
                            type="button"
                            onClick={() => onSelectPerfume(perfume)}
                            className="hover:text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer text-left"
                          >
                            {perfume.name}
                          </button>
                        </h3>
                        <span className="text-[15px] font-semibold text-[#0B1D3A] tabular-nums shrink-0">
                          {formatCurrency(activeSize.price)}
                        </span>
                      </div>

                      <p className="text-sm text-[#475569] leading-relaxed min-h-[2.75rem]">
                        {perfume.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#EAF0F8] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-1.5"
                        role="group"
                        aria-label={`Presentación para ${perfume.name}`}
                      >
                        {perfume.sizes.map((sizeOpt, idx) => {
                          const selected = idx === sizeIdx;
                          return (
                            <button
                              key={sizeOpt.volume}
                              type="button"
                              onClick={() => handleSizeSelect(perfume.id, idx)}
                              aria-pressed={selected}
                              className={`px-2.5 py-1 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                                selected
                                  ? 'border-[#1D4ED8] bg-[#EAF0F8] text-[#0B1D3A]'
                                  : 'border-[#D9E2EF] bg-white text-[#64748B] hover:text-[#0B1D3A]'
                              }`}
                            >
                              {sizeOpt.volume}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectPerfume(perfume)}
                        className="text-xs font-medium text-[#1D4ED8] hover:text-[#0B1D3A] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Ver notas
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickAdd(perfume)}
                      aria-label={`Agregar ${perfume.name} ${activeSize.volume} al pedido`}
                      className={`w-full py-2.5 px-4 text-xs font-medium tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                        isAdded
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-[#0B1D3A] text-[#F4F7FB] hover:bg-[#163260]'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Agregado al pedido</span>
                        </>
                      ) : (
                        <span>Agregar al pedido · {formatCurrency(activeSize.price)}</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

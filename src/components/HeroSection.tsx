import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE_PATH, PERFUMES } from '../data/perfumes';
import { StoreConfig, StorePageRoute } from '../types/perfume';
import { DEFAULT_STORE_CONFIG, formatCurrency } from '../utils/commerce';

interface HeroSectionProps {
  storeConfig?: StoreConfig;
  onNavigate: (route: Exclude<StorePageRoute, 'admin'>) => void;
}

export function HeroSection({
  storeConfig = DEFAULT_STORE_CONFIG,
  onNavigate,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  const highlights: Array<{
    route: Exclude<StorePageRoute, 'admin'>;
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
  }> = [
    {
      route: 'perfumes',
      eyebrow: `01 · ${PERFUMES.length} Fragancias Disponibles`,
      title: 'Perfumes Club de Nuit, Hawas y Lattafa',
      description:
        'Catálogo completo con Club de Nuit Intense, Iconic, Hawas Ice, Khamrah, Asad, Bade’e Al Oud, Yara y más casas árabes.',
      ctaLabel: 'Ir a Perfumes',
    },
    {
      route: 'vision',
      eyebrow: '02 · Propósito GyC',
      title: 'Visión de nuestra casa',
      description:
        'Autenticidad garantizada, asesoría cercana según tu estilo olfativo y curaduría de las mejores casas de Dubái.',
      ctaLabel: 'Ir a Visión',
    },
    {
      route: 'contacto',
      eyebrow: '03 · Atención Personal',
      title: 'Asesoría y contacto directo',
      description:
        'Resuelve dudas sobre notas, pedidos especiales o tiempos de entrega por WhatsApp al 8398-0291 o formulario.',
      ctaLabel: 'Ir a Contacto',
    },
  ];

  return (
    <section className="bg-[#F4F7FB]">
      <div className="border-b border-[#D9E2EF]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs tracking-wide text-[#1D4ED8] font-semibold mb-4">
                  Alta Perfumería Árabe · Club de Nuit · Hawas · Lattafa
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-medium leading-[1.08] tracking-tight text-[#0B1D3A] text-balance mb-5">
                  Las esencias árabes más icónicas en un solo lugar.
                </h1>
                <p className="text-[15px] leading-relaxed text-[#475569] max-w-md mb-8">
                  En GyC reunimos más de 30 perfumes árabes originales de las líneas Armaf Club de Nuit, Rasasi Hawas y Lattafa, seleccionados por su fijación y estela incomparable.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('perfumes')}
                    className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium hover:bg-[#163260] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Ver perfumes ({PERFUMES.length})</span>
                    <ArrowRight className="w-4 h-4 text-[#93C5FD]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('vision')}
                    className="px-5 py-3 border border-[#C6D4E7] bg-white text-[#0B1D3A] text-sm font-medium hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Nuestra visión
                  </button>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-[#D9E2EF] grid grid-cols-3 gap-3 sm:gap-4 text-xs text-[#475569]">
                <div>
                  <p className="font-semibold text-[#0B1D3A] tabular-nums">{PERFUMES.length}+ perfumes</p>
                  <p className="mt-0.5">Casas originales</p>
                </div>
                <div>
                  <p className="font-semibold text-[#0B1D3A]">Envío gratis</p>
                  <p className="mt-0.5">Desde {formatCurrency(storeConfig.freeShippingThreshold)}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#0B1D3A]">Fijación élite</p>
                  <p className="mt-0.5">10 – 14+ horas</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="w-full h-full min-h-[290px] lg:min-h-[460px] bg-[#F4F5F7] border border-[#D9E2EF] overflow-hidden flex flex-col justify-between">
                <div className="flex-1 flex items-center justify-center p-4 sm:p-6 min-h-[250px]">
                  {!imgError ? (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Colección de perfumes árabes originales Lattafa Khamrah en GyC"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full max-h-[380px] object-contain"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-10 bg-gradient-to-br from-[#0B1D3A] to-[#1E3A8A] text-center">
                      <span className="font-display text-5xl text-[#F4F7FB] tracking-widest">GyC</span>
                      <span className="text-xs tracking-[0.2em] uppercase text-[#93C5FD] mt-3">
                        Alta Perfumería Árabe
                      </span>
                    </div>
                  )}
                </div>
                <div className="px-5 py-4 bg-[#0B1D3A] border-t border-[#1E3A8A]/40 text-[#F4F7FB] flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs tracking-widest uppercase text-[#93C5FD]">
                      Casa GyC · Perfumería Árabe
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-medium">
                      Club de Nuit · Rasasi Hawas · Lattafa
                    </p>
                  </div>
                  <span className="text-xs text-[#E2EAF4] tabular-nums hidden sm:inline shrink-0">
                    {PERFUMES.length} referencias
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Home navigation cards to separate pages */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {highlights.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="text-left bg-white border border-[#D9E2EF] p-6 hover:border-[#1D4ED8] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-[#1D4ED8] mb-2">{item.eyebrow}</p>
                <h2 className="font-display text-2xl font-medium text-[#0B1D3A] mb-2">
                  {item.title}
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">{item.description}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1D3A]">
                <span>{item.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

import { ArrowRight } from 'lucide-react';
import { PERFUMES } from '../data/perfumes';
import { StorePageRoute } from '../types/perfume';

interface AtelierSectionProps {
  onNavigate?: (route: Exclude<StorePageRoute, 'admin'>) => void;
}

export function AtelierSection({ onNavigate }: AtelierSectionProps) {
  const pillars = [
    {
      index: '01.',
      title: 'Autenticidad de origen garantizada',
      body: 'Cada botella de Club de Nuit, Rasasi Hawas, Lattafa y Afnan proviene de distribuidores certificados, con sello original y lote verificable.',
    },
    {
      index: '02.',
      title: 'Perfumería árabe de alta fijación',
      body: 'Seleccionamos extractos con concentraciones generosas de oud, ámbar gris, especias cálidas y notas acuáticas que superan las 10 a 14 horas.',
    },
    {
      index: '03.',
      title: 'Asesoría personalizada y entrega segura',
      body: 'Te guiamos según el clima, la ocasión y tu gusto olfativo para que elijas con confianza y recibas tu pedido protegido en todo el país.',
    },
  ];

  const houses = [
    {
      title: 'Armaf · Línea Club de Nuit',
      detail:
        'Iconos modernos como Intense Man, Limited Edition, Iconic, Sillage, Milestone, Untold y Urban Man Elixir con proyección superior.',
    },
    {
      title: 'Rasasi · Colección Hawas',
      detail:
        'Frescura magnética y carácter oriental en Hawas for Him, Hawas Ice, Hawas Black, Hawas Fire y la maestría de La Yuqawam.',
    },
    {
      title: 'Lattafa · Dubái & Pride',
      detail:
        'Desde éxitos mundiales como Khamrah, Khamrah Qahwa, Asad y Yara hasta la colección Bade’e Al Oud, Fakhar, Nebras y Eclaire.',
    },
  ];

  return (
    <section id="vision" className="py-14 lg:py-20 bg-[#F4F7FB]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-12 border-b border-[#D9E2EF]">
          <div className="lg:col-span-4">
            <p className="text-xs tracking-wide text-[#1D4ED8] font-semibold mb-2">
              Visión GyC
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B1D3A] text-balance mb-4">
              Acercar la alta perfumería árabe a tu colección personal.
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Nuestra visión en GyC es consolidar el catálogo más confiable de fragancias orientales de Dubái, uniendo variedad real, precios justos y trato directo con cada cliente.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-8">
            {pillars.map((pillar) => (
              <div key={pillar.index} className="pt-4 border-t border-[#C6D4E7]">
                <p className="text-xs font-semibold text-[#1D4ED8] mb-2 tabular-nums">
                  {pillar.index}
                </p>
                <h2 className="font-display text-xl font-medium text-[#0B1D3A] mb-2">
                  {pillar.title}
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#EAF0F8] border border-[#D9E2EF] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-wide text-[#1D4ED8] font-semibold mb-1">
                Casas Seleccionadas
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B1D3A]">
                Las líneas árabes que respaldan nuestra visión
              </h2>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('perfumes')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium hover:bg-[#163260] transition-colors self-start cursor-pointer"
              >
                <span>Ver los {PERFUMES.length} perfumes</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#93C5FD]" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {houses.map((item) => (
              <div key={item.title} className="bg-white border border-[#D9E2EF] p-6">
                <h3 className="font-display text-xl font-medium text-[#0B1D3A] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

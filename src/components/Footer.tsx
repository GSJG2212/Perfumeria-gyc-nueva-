import { GYC_CONTACT } from '../data/perfumes';
import { StorePageRoute } from '../types/perfume';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (route: Exclude<StorePageRoute, 'admin'>) => void;
  onOpenAccount: () => void;
}

export function Footer({ onNavigate, onOpenAccount }: FooterProps) {
  return (
    <footer className="bg-[#071429] text-[#E2EAF4] border-t border-[#152B4D]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#152B4D]">
          <div className="md:col-span-5">
            <BrandLogo variant="dark" />
            <p className="text-sm text-[#94A3B8] mt-3.5 max-w-sm leading-relaxed">
              Casa de perfumería árabe. Fragancias originales de Club de Nuit, Rasasi Hawas, Lattafa y Afnan con atención personalizada.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-sm">
            <p className="text-xs uppercase tracking-widest text-[#93C5FD] mb-3">Navegación</p>
            <div className="flex flex-col items-start gap-2">
              <button
                type="button"
                onClick={() => onNavigate('inicio')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => onNavigate('perfumes')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Perfumes
              </button>
              <button
                type="button"
                onClick={() => onNavigate('vision')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Visión
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contacto')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Contacto
              </button>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm">
            <p className="text-xs uppercase tracking-widest text-[#93C5FD] mb-3">Contacto</p>
            <p className="tabular-nums text-white">{GYC_CONTACT.whatsappDisplay}</p>
            <p>{GYC_CONTACT.email}</p>
            <p>{GYC_CONTACT.instagram}</p>
            <p className="text-xs text-[#94A3B8] pt-1">{GYC_CONTACT.hours}</p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} GyC Perfumes Árabes. Todos los derechos reservados.</p>
          <button
            type="button"
            onClick={onOpenAccount}
            className="text-[#93C5FD] hover:text-white underline underline-offset-4 cursor-pointer"
          >
            Mi Perfil
          </button>
        </div>
      </div>
    </footer>
  );
}

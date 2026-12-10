import { ShoppingBag, User as UserIcon } from 'lucide-react';
import { StorePageRoute } from '../types/perfume';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeRoute: StorePageRoute;
  cartCount: number;
  hasSavedProfile: boolean;
  accountOpen?: boolean;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onNavigate: (route: Exclude<StorePageRoute, 'admin'>) => void;
}

export function Header({
  activeRoute,
  cartCount,
  accountOpen = false,
  onOpenCart,
  onOpenAccount,
  onNavigate,
}: HeaderProps) {
  const navItems: Array<{ route: Exclude<StorePageRoute, 'admin'>; label: string }> = [
    { route: 'inicio', label: 'Inicio' },
    { route: 'perfumes', label: 'Perfumes' },
    { route: 'vision', label: 'Visión' },
    { route: 'contacto', label: 'Contacto' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F4F7FB]/95 backdrop-blur-sm border-b border-[#D9E2EF]">
      {/* Top Row: Brand Logo + Desktop Nav + Bag CTA */}
      <div className="max-w-[1200px] mx-auto px-3 sm:px-8 h-14 md:h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Custom Luxury Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          aria-label="Ir a Inicio de GyC Perfumes Árabes"
          className="whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          <BrandLogo compact />
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]"
        >
          {navItems.map((item) => {
            const isActive = !accountOpen && activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.route)}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                  isActive
                    ? 'text-[#0B1D3A] font-semibold underline underline-offset-8 decoration-2 decoration-[#1D4ED8]'
                    : 'hover:text-[#0B1D3A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenAccount}
            aria-current={accountOpen ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              accountOpen
                ? 'text-[#0B1D3A] font-semibold underline underline-offset-8 decoration-2 decoration-[#1D4ED8]'
                : 'hover:text-[#0B1D3A]'
            }`}
          >
            <UserIcon className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Mi Perfil</span>
          </button>
        </nav>

        {/* Zone 3: Bag Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir bolsa de pedido (${cartCount} artículos)`}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium tracking-wide hover:bg-[#163260] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#93C5FD]" aria-hidden="true" />
            <span>Bolsa</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Always-Visible Menu Bar (Zero Hamburger Icon Needed) */}
      <nav
        aria-label="Menú móvil visible"
        className="md:hidden border-t border-[#D9E2EF] bg-[#EAF0F8]/90 px-2"
      >
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-0.5 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = !accountOpen && activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.route)}
                className={`px-2 py-2.5 text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                  isActive
                    ? 'text-[#0B1D3A] font-semibold border-[#1D4ED8]'
                    : 'text-[#475569] border-transparent hover:text-[#0B1D3A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenAccount}
            aria-current={accountOpen ? 'page' : undefined}
            className={`inline-flex items-center gap-1 px-2 py-2.5 text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              accountOpen
                ? 'text-[#0B1D3A] font-semibold border-[#1D4ED8]'
                : 'text-[#1D4ED8] border-transparent hover:text-[#0B1D3A]'
            }`}
          >
            <UserIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Mi Perfil</span>
          </button>
        </div>
      </nav>
    </header>
  );
}

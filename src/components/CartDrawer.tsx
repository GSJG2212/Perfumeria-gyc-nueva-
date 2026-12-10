import { CheckCircle2, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { GYC_CONTACT } from '../data/perfumes';
import { submitCustomerOrder } from '../services/ordersService';
import {
  CartItem,
  OrderFormValues,
  OrderPayload,
  PaymentMethod,
  StoreConfig,
  UserProfile,
} from '../types/perfume';
import {
  buildWhatsAppOrderUrl,
  calculateCartTotals,
  DEFAULT_STORE_CONFIG,
  formatCurrency,
  formatPaymentMethodLabel,
  isValidEmailFormat,
  isValidPersonName,
  isValidPhoneFormat,
  validateOrderForm,
} from '../utils/commerce';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  storeConfig?: StoreConfig;
  savedProfile?: UserProfile;
  onClose: () => void;
  onUpdateQuantity: (perfumeId: string, volume: string, delta: number) => void;
  onRemoveItem: (perfumeId: string, volume: string) => void;
  onClearCart: () => void;
  onOrderSubmitted?: (order: OrderPayload) => void;
}

const INITIAL_FORM: OrderFormValues = {
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  shippingAddress: '',
  city: '',
  paymentMethod: 'contra_entrega',
  notes: '',
};

export function CartDrawer({
  open,
  items,
  storeConfig = DEFAULT_STORE_CONFIG,
  savedProfile,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderSubmitted,
}: CartDrawerProps) {
  const [formValues, setFormValues] = useState<OrderFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof OrderFormValues | 'items', string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderPayload | null>(null);

  const totals = calculateCartTotals(items, storeConfig);

  useEffect(() => {
    if (!open || !savedProfile) return;
    setFormValues((prev) => ({
      ...prev,
      customerName: prev.customerName || savedProfile.fullName,
      customerPhone: prev.customerPhone || savedProfile.phone,
      customerEmail: prev.customerEmail || savedProfile.email,
      shippingAddress: prev.shippingAddress || savedProfile.shippingAddress,
      city: prev.city || savedProfile.city,
    }));
  }, [open, savedProfile]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    setConfirmedOrder(null);
    setSubmitError('');
    onClose();
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateOrderForm(formValues, items, undefined, storeConfig);
    if (!validation.valid || !validation.payload) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitCustomerOrder(validation.payload);
      setConfirmedOrder(validation.payload);
      onOrderSubmitted?.(validation.payload);
      onClearCart();
      setFormValues(INITIAL_FORM);
    } catch {
      setSubmitError(
        'No pudimos registrar tu pedido en este momento. Verifica tu conexión e intenta nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de pedido GyC"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg bg-[#F4F7FB] h-full overflow-y-auto border-l border-[#D9E2EF] flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Drawer Header */}
          <div className="sticky top-0 z-10 bg-[#F4F7FB] border-b border-[#D9E2EF] px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#0B1D3A]">
                {confirmedOrder ? 'Pedido Confirmado' : 'Tu Bolsa de Pedido'}
              </h2>
              {!confirmedOrder && (
                <p className="text-xs text-[#64748B] tabular-nums">
                  {totals.itemCount === 0
                    ? 'Sin artículos seleccionados'
                    : `${totals.itemCount} ${totals.itemCount === 1 ? 'perfume' : 'perfumes'}`}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar bolsa de pedido"
              className="p-2 border border-[#D9E2EF] bg-white text-[#0B1D3A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Confirmation State */}
          {confirmedOrder ? (
            <div className="p-6 space-y-6">
              <div className="bg-white border border-[#D9E2EF] p-6">
                <div className="flex items-center gap-2.5 text-[#1D4ED8] mb-2">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span className="text-xs font-semibold tracking-widest uppercase">
                    Pedido registrado correctamente
                  </span>
                </div>
                <p className="font-display text-3xl text-[#0B1D3A] mb-2 tabular-nums">
                  {confirmedOrder.orderCode}
                </p>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Gracias, {confirmedOrder.customerName}. Hemos recibido tu solicitud y la estamos preparando. Nos comunicaremos contigo al{' '}
                  <span className="font-medium text-[#0B1D3A] tabular-nums">
                    {confirmedOrder.customerPhone}
                  </span>{' '}
                  para confirmar el envío.
                </p>
              </div>

              <div className="bg-white border border-[#D9E2EF] p-6 space-y-3 text-sm">
                <h3 className="text-xs uppercase tracking-widest text-[#64748B] font-medium">
                  Resumen del pedido
                </h3>
                <ul className="divide-y divide-[#EAF0F8]">
                  {confirmedOrder.items.map((item) => (
                    <li
                      key={`${item.perfumeId}-${item.volume}`}
                      className="py-2.5 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-medium text-[#0B1D3A]">{item.name}</p>
                        <p className="text-xs text-[#64748B]">
                          {item.volume} · Cantidad: {item.quantity}
                        </p>
                      </div>
                      <span className="font-medium tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-[#D9E2EF] space-y-1.5 text-xs text-[#475569]">
                  <div className="flex justify-between">
                    <span>Método de pago</span>
                    <span className="text-[#0B1D3A] font-medium">
                      {formatPaymentMethodLabel(confirmedOrder.paymentMethod)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Entrega</span>
                    <span className="text-[#0B1D3A]">
                      {confirmedOrder.shippingAddress}, {confirmedOrder.city}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-sm font-semibold text-[#0B1D3A]">
                    <span>Total del pedido</span>
                    <span className="tabular-nums">{formatCurrency(confirmedOrder.total)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <a
                  href={buildWhatsAppOrderUrl(confirmedOrder, GYC_CONTACT.whatsappRaw)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#163260] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Enviar comprobante por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 border border-[#C6D4E7] bg-white text-[#0B1D3A] text-sm font-medium hover:border-[#0B1D3A] cursor-pointer"
                >
                  Volver a la tienda
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center py-20">
              <p className="font-display text-2xl text-[#0B1D3A] mb-2">Tu bolsa está vacía</p>
              <p className="text-sm text-[#475569] mb-6">
                Elige una fragancia árabe de la colección GyC para comenzar tu pedido.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium cursor-pointer"
              >
                Explorar perfumes
              </button>
            </div>
          ) : (
            <div className="p-6 space-y-6">
              {/* Free shipping indicator */}
              <div className="bg-white border border-[#D9E2EF] px-4 py-3 text-xs text-[#475569]">
                {totals.freeShippingRemaining === 0 ? (
                  <p className="text-[#0B1D3A] font-medium">
                    Envío asegurado sin costo incluido en este pedido.
                  </p>
                ) : (
                  <p>
                    Agrega{' '}
                    <span className="font-semibold text-[#0B1D3A] tabular-nums">
                      {formatCurrency(totals.freeShippingRemaining)}
                    </span>{' '}
                    más para obtener envío gratis (desde{' '}
                    {formatCurrency(totals.freeShippingThreshold)}).
                  </p>
                )}
              </div>

              {/* Cart Items */}
              <ul className="divide-y divide-[#D9E2EF] bg-white border border-[#D9E2EF]">
                {items.map((item) => (
                  <li
                    key={`${item.perfumeId}-${item.volume}`}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-lg font-medium text-[#0B1D3A] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {item.volume} · {formatCurrency(item.unitPrice)} c/u
                      </p>
                      <div className="mt-2 inline-flex items-center border border-[#C6D4E7]">
                        <button
                          type="button"
                          aria-label={`Disminuir cantidad de ${item.name} ${item.volume}`}
                          onClick={() => onUpdateQuantity(item.perfumeId, item.volume, -1)}
                          className="p-1.5 text-[#0B1D3A] hover:bg-[#EAF0F8] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar cantidad de ${item.name} ${item.volume}`}
                          onClick={() => onUpdateQuantity(item.perfumeId, item.volume, 1)}
                          className="p-1.5 text-[#0B1D3A] hover:bg-[#EAF0F8] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-sm font-semibold text-[#0B1D3A] tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Eliminar ${item.name} ${item.volume} del pedido`}
                        onClick={() => onRemoveItem(item.perfumeId, item.volume)}
                        className="text-xs text-[#64748B] hover:text-[#991B1B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Quitar</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals Breakdown */}
              <div className="bg-white border border-[#D9E2EF] p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#475569]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatCurrency(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#475569]">
                  <span>Envío</span>
                  <span className="tabular-nums">
                    {totals.shippingCost === 0 ? 'Gratis' : formatCurrency(totals.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#EAF0F8] font-semibold text-[#0B1D3A]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatCurrency(totals.total)}</span>
                </div>
              </div>

              {/* Customer Checkout Form */}
              <form id="gyc-checkout-form" onSubmit={handleSubmitOrder} noValidate className="space-y-3.5">
                <h3 className="font-display text-xl font-medium text-[#0B1D3A] pt-2">
                  Datos de envío y contacto
                </h3>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="order-name" className="text-xs font-medium text-[#0B1D3A]">
                      Nombre completo *
                    </label>
                    {formValues.customerName.trim().length > 0 &&
                      isValidPersonName(formValues.customerName) && (
                        <span className="text-[11px] text-[#1D4ED8]">Válido</span>
                      )}
                  </div>
                  <input
                    id="order-name"
                    type="text"
                    value={formValues.customerName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormValues((prev) => ({ ...prev, customerName: val }));
                      if (errors.customerName && isValidPersonName(val)) {
                        setErrors((prev) => ({ ...prev, customerName: undefined }));
                      }
                    }}
                    placeholder="Ej. Andrés Morales"
                    className={`w-full px-3 py-2 text-sm bg-white border text-[#0B1D3A] focus:outline-none ${
                      errors.customerName
                        ? 'border-[#991B1B]'
                        : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-xs text-[#991B1B] mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="order-phone" className="text-xs font-medium text-[#0B1D3A]">
                        Teléfono / WhatsApp *
                      </label>
                      {formValues.customerPhone.trim().length > 0 &&
                        isValidPhoneFormat(formValues.customerPhone) && (
                          <span className="text-[11px] text-[#1D4ED8]">Formato OK</span>
                        )}
                    </div>
                    <input
                      id="order-phone"
                      type="tel"
                      value={formValues.customerPhone}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormValues((prev) => ({ ...prev, customerPhone: val }));
                        if (errors.customerPhone && isValidPhoneFormat(val)) {
                          setErrors((prev) => ({ ...prev, customerPhone: undefined }));
                        }
                      }}
                      placeholder="8398-0291"
                      className={`w-full px-3 py-2 text-sm bg-white border text-[#0B1D3A] focus:outline-none ${
                        errors.customerPhone
                          ? 'border-[#991B1B]'
                          : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                      }`}
                    />
                    {errors.customerPhone && (
                      <p className="text-xs text-[#991B1B] mt-1">{errors.customerPhone}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="order-email" className="text-xs font-medium text-[#0B1D3A]">
                        Correo electrónico (opcional)
                      </label>
                      {formValues.customerEmail.trim().length > 0 &&
                        isValidEmailFormat(formValues.customerEmail) && (
                          <span className="text-[11px] text-[#1D4ED8]">Válido</span>
                        )}
                    </div>
                    <input
                      id="order-email"
                      type="email"
                      value={formValues.customerEmail}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormValues((prev) => ({ ...prev, customerEmail: val }));
                        if (errors.customerEmail && (!val.trim() || isValidEmailFormat(val))) {
                          setErrors((prev) => ({ ...prev, customerEmail: undefined }));
                        }
                      }}
                      placeholder="cliente@correo.com"
                      className={`w-full px-3 py-2 text-sm bg-white border text-[#0B1D3A] focus:outline-none ${
                        errors.customerEmail
                          ? 'border-[#991B1B]'
                          : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                      }`}
                    />
                    {errors.customerEmail && (
                      <p className="text-xs text-[#991B1B] mt-1">{errors.customerEmail}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="order-address" className="block text-xs font-medium text-[#0B1D3A] mb-1">
                      Dirección de entrega *
                    </label>
                    <input
                      id="order-address"
                      type="text"
                      value={formValues.shippingAddress}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, shippingAddress: e.target.value }))
                      }
                      placeholder="Calle, colonia o referencia"
                      className={`w-full px-3 py-2 text-sm bg-white border text-[#0B1D3A] focus:outline-none ${
                        errors.shippingAddress
                          ? 'border-[#991B1B]'
                          : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                      }`}
                    />
                    {errors.shippingAddress && (
                      <p className="text-xs text-[#991B1B] mt-1">{errors.shippingAddress}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="order-city" className="block text-xs font-medium text-[#0B1D3A] mb-1">
                      Ciudad *
                    </label>
                    <input
                      id="order-city"
                      type="text"
                      value={formValues.city}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, city: e.target.value }))
                      }
                      placeholder="Ej. Managua"
                      className={`w-full px-3 py-2 text-sm bg-white border text-[#0B1D3A] focus:outline-none ${
                        errors.city
                          ? 'border-[#991B1B]'
                          : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                      }`}
                    />
                    {errors.city && (
                      <p className="text-xs text-[#991B1B] mt-1">{errors.city}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="order-payment" className="block text-xs font-medium text-[#0B1D3A] mb-1">
                    Método de pago preferido
                  </label>
                  <select
                    id="order-payment"
                    value={formValues.paymentMethod}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        paymentMethod: e.target.value as PaymentMethod,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C6D4E7] text-[#0B1D3A] focus:outline-none focus:border-[#0B1D3A]"
                  >
                    <option value="contra_entrega">Pago contra entrega</option>
                    <option value="transferencia">Transferencia bancaria</option>
                    <option value="whatsapp">Acordar por WhatsApp</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="order-notes" className="block text-xs font-medium text-[#0B1D3A] mb-1">
                    Notas de entrega o dedicatoria (opcional)
                  </label>
                  <textarea
                    id="order-notes"
                    rows={2}
                    value={formValues.notes}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="Horario preferido, empaque de regalo, etc."
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C6D4E7] text-[#0B1D3A] focus:outline-none focus:border-[#0B1D3A]"
                  />
                </div>

                {submitError && (
                  <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] p-3">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium hover:bg-[#163260] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Registrando pedido...'
                    : `Confirmar pedido · ${formatCurrency(totals.total)}`}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import {
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { auth } from '../firebase';
import {
  deleteInquiryRecord,
  deleteOrderRecord,
  ensureFreshVerifiedToken,
  saveStoreConfig,
  subscribeOwnerInquiries,
  subscribeOwnerOrders,
  syncOwnerAdminRecord,
  updateInquiryStatus,
  updateOrderStatus,
} from '../services/ordersService';
import {
  AdminDatabaseRecord,
  DateFilterRange,
  InquiryRecord,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  StoreConfig,
} from '../types/perfume';
import {
  buildOrdersCsv,
  computeOrderMetrics,
  computeTopPerfumes,
  DEFAULT_STORE_CONFIG,
  filterOrders,
  formatCurrency,
  formatOrderDate,
  formatOrderStatusLabel,
  formatPaymentMethodLabel,
  getNextOrderStatus,
  isOwnerEmail,
  isValidEmailFormat,
  isValidPhoneFormat,
  validateAdminLoginForm,
  validateStoreConfigInput,
} from '../utils/commerce';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  storeConfig?: StoreConfig;
  onBackToStore: () => void;
}

const ORDER_STATUSES: Array<{ value: OrderStatus | 'todos'; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'enviado', label: 'Enviado' },
  { value: 'entregado', label: 'Entregado' },
  { value: 'cancelado', label: 'Cancelado' },
];

const DATE_RANGES: Array<{ value: DateFilterRange; label: string }> = [
  { value: 'todos', label: 'Todas las fechas' },
  { value: 'hoy', label: 'Hoy' },
  { value: 'semana', label: 'Últimos 7 días' },
  { value: 'mes', label: 'Últimos 30 días' },
];

export function AdminPanel({
  user,
  authReady,
  storeConfig = DEFAULT_STORE_CONFIG,
  onBackToStore,
}: AdminPanelProps) {
  // Clean blank login form state — never prefill email or secrets
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [providerHelpNeeded, setProviderHelpNeeded] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  // Database exclusivity record
  const [adminDbRecord, setAdminDbRecord] = useState<AdminDatabaseRecord | null>(null);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<'orders' | 'inquiries' | 'settings'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'todos'>('todos');
  const [dateRange, setDateRange] = useState<DateFilterRange>('todos');
  const [paymentFilter, setPaymentFilter] = useState<PaymentMethod | 'todos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

  // Store config editor state
  const [thresholdInput, setThresholdInput] = useState(
    String(storeConfig.freeShippingThreshold)
  );
  const [shippingFeeInput, setShippingFeeInput] = useState(
    String(storeConfig.standardShippingCost)
  );
  const [noticeInput, setNoticeInput] = useState(storeConfig.deliveryNotice);
  const [configErrors, setConfigErrors] = useState<
    Partial<Record<'freeShippingThreshold' | 'standardShippingCost' | 'deliveryNotice', string>>
  >({});
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSaved, setConfigSaved] = useState(false);

  useEffect(() => {
    setThresholdInput(String(storeConfig.freeShippingThreshold));
    setShippingFeeInput(String(storeConfig.standardShippingCost));
    setNoticeInput(storeConfig.deliveryNotice);
  }, [storeConfig]);

  const isVerifiedOwner = isOwnerEmail(user?.email, user?.emailVerified);

  useEffect(() => {
    if (!authReady || !isVerifiedOwner || !user) {
      setOrders([]);
      setInquiries([]);
      setAdminDbRecord(null);
      return;
    }

    setDataLoading(true);
    setDataError('');

    let cancelled = false;
    let unsubOrders: (() => void) | null = null;
    let unsubInquiries: (() => void) | null = null;

    void (async () => {
      await ensureFreshVerifiedToken(user);
      if (cancelled) return;

      // Record exclusive owner role in Firestore /admins/{uid}
      syncOwnerAdminRecord(user)
        .then((rec) => {
          if (!cancelled && rec) setAdminDbRecord(rec);
        })
        .catch(() => {
          // Non-blocking UI badge fallback
        });

      unsubOrders = subscribeOwnerOrders(
        (records) => {
          if (!cancelled) {
            setOrders(records);
            setDataLoading(false);
          }
        },
        (err) => {
          if (!cancelled) {
            setDataError(
              err.message.includes('permission')
                ? 'No tienes permisos para consultar los pedidos.'
                : 'Error al cargar la lista de pedidos.'
            );
            setDataLoading(false);
          }
        }
      );

      unsubInquiries = subscribeOwnerInquiries(
        (records) => {
          if (!cancelled) {
            setInquiries(records);
          }
        },
        () => {
          // Secondary tab
        }
      );
    })();

    return () => {
      cancelled = true;
      unsubOrders?.();
      unsubInquiries?.();
    };
  }, [authReady, isVerifiedOwner, user]);

  const filteredOrders = useMemo(
    () =>
      filterOrders(orders, {
        status: statusFilter,
        search: searchQuery,
        dateRange,
        paymentMethod: paymentFilter,
      }),
    [orders, statusFilter, searchQuery, dateRange, paymentFilter]
  );

  const metrics = useMemo(() => computeOrderMetrics(orders), [orders]);
  const topPerfumes = useMemo(() => computeTopPerfumes(orders).slice(0, 4), [orders]);

  const handlePasswordSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setProviderHelpNeeded(false);

    const validation = validateAdminLoginForm(emailInput, passwordInput);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, validation.normalizedEmail, passwordInput);
      setPasswordInput('');
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      if (code === 'auth/operation-not-allowed') {
        setProviderHelpNeeded(true);
        setAuthError(
          'El método de inicio con Correo y Contraseña aún no está habilitado en Firebase Authentication.'
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('Correo o contraseña incorrectos. Verifica tus credenciales.');
      } else if (code === 'auth/too-many-requests') {
        setAuthError('Demasiados intentos fallidos. Espera unos minutos antes de reintentar.');
      } else {
        setAuthError('No pudimos iniciar sesión. Intenta nuevamente.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setVerificationSent(false);
    setAuthError('');
    setEmailInput('');
    setPasswordInput('');
  };

  const handleSendVerification = async () => {
    if (!user) return;
    try {
      await sendEmailVerification(user);
      setVerificationSent(true);
    } catch {
      setAuthError('No pudimos enviar el correo de verificación en este momento.');
    }
  };

  const handleReloadVerification = async () => {
    if (!user) return;
    await user.reload();
    await auth.currentUser?.getIdToken(true);
    window.location.reload();
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setUpdatingId(orderId);
    try {
      await deleteOrderRecord(orderId);
      setConfirmDeleteId(null);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCopyDispatchSummary = async (order: OrderRecord) => {
    const summary = [
      `Pedido GyC ${order.orderCode} (${formatOrderStatusLabel(order.status)})`,
      `Cliente: ${order.customerName} | Tel: ${order.customerPhone}`,
      `Dirección: ${order.shippingAddress}, ${order.city}`,
      `Perfumes: ${order.items
        .map((i) => `${i.name} (${i.volume}) x${i.quantity}`)
        .join(', ')}`,
      `Total: ${formatCurrency(order.total)} (${formatPaymentMethodLabel(order.paymentMethod)})`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedOrderId(order.id);
      window.setTimeout(() => setCopiedOrderId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportCsv = () => {
    const csv = buildOrdersCsv(filteredOrders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `pedidos-gyc-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleToggleInquiryStatus = async (inquiry: InquiryRecord) => {
    const nextStatus = inquiry.status === 'nuevo' ? 'respondido' : 'nuevo';
    await updateInquiryStatus(inquiry.id, nextStatus);
  };

  const handleDeleteInquiry = async (inquiryId: string) => {
    await deleteInquiryRecord(inquiryId);
  };

  const handleSaveStoreConfig = async (e: FormEvent) => {
    e.preventDefault();
    setConfigSaved(false);
    const validation = validateStoreConfigInput({
      freeShippingThreshold: Number(thresholdInput),
      standardShippingCost: Number(shippingFeeInput),
      deliveryNotice: noticeInput,
    });
    if (!validation.valid || !validation.config) {
      setConfigErrors(validation.errors);
      return;
    }

    setConfigErrors({});
    setSavingConfig(true);
    try {
      await saveStoreConfig(validation.config);
      setConfigSaved(true);
      window.setTimeout(() => setConfigSaved(false), 2400);
    } finally {
      setSavingConfig(false);
    }
  };

  if (!authReady) {
    return (
      <section className="min-h-[75vh] bg-[#F4F7FB] py-16 flex items-center justify-center px-4">
        <p className="text-sm text-[#475569]">Verificando sesión...</p>
      </section>
    );
  }

  // Gate 1: Clean Email & Password Login Only (Zero prefilled email, zero Google button)
  if (!user) {
    return (
      <section className="min-h-[80vh] bg-[#F4F7FB] py-14 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#D9E2EF] p-8">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs text-[#475569] hover:text-[#0B1D3A] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver a GyC Perfumes Árabes</span>
          </button>

          <div className="flex items-center gap-2 text-[#1D4ED8] mb-2">
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span className="text-xs font-medium tracking-wide">Acceso Privado</span>
          </div>
          <h1 className="font-display text-3xl font-medium text-[#0B1D3A] mb-2">
            Iniciar sesión
          </h1>
          <p className="text-sm text-[#475569] mb-6 leading-relaxed">
            Ingresa tu correo y contraseña de administrador para gestionar los pedidos y consultas.
          </p>

          <form onSubmit={handlePasswordSignIn} noValidate className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="admin-email" className="text-xs font-medium text-[#0B1D3A]">
                  Correo electrónico
                </label>
                {emailInput.trim().length > 0 && isValidEmailFormat(emailInput) && (
                  <span className="text-[11px] text-[#1D4ED8]">Formato válido</span>
                )}
              </div>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={emailInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmailInput(val);
                  if (fieldErrors.email && isValidEmailFormat(val)) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="nombre@correo.com"
                className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                  fieldErrors.email
                    ? 'border-[#991B1B]'
                    : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                }`}
              />
              {fieldErrors.email && (
                <p className="text-xs text-[#991B1B] mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-[#0B1D3A] mb-1.5"
              >
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPasswordInput(val);
                    if (fieldErrors.password && val.length >= 6) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Ingresa tu contraseña"
                  className={`w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                    fieldErrors.password
                      ? 'border-[#991B1B]'
                      : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#0B1D3A] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-[#991B1B] mt-1">{fieldErrors.password}</p>
              )}
            </div>

            {authError && (
              <div className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] p-3 space-y-1.5">
                <p>{authError}</p>
                {providerHelpNeeded && (
                  <p className="text-[#475569]">
                    Activa Correo electrónico/contraseña en Firebase Console → Authentication → Sign-in method.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 px-4 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium hover:bg-[#163260] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authLoading ? 'Verificando acceso...' : 'Iniciar sesión'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  // Gate 2: Signed in with owner email, but email not verified yet
  if (isOwnerEmail(user.email, true) && !user.emailVerified) {
    return (
      <section className="min-h-[75vh] bg-[#F4F7FB] py-14 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#D9E2EF] p-8 space-y-4">
          <div className="flex items-center gap-2 text-[#1D4ED8]">
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-widest">
              Verificación requerida
            </span>
          </div>
          <h1 className="font-display text-3xl text-[#0B1D3A]">Verifica tu correo</h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Para proteger los datos de clientes en la base de datos, confirma la verificación del correo{' '}
            <span className="font-medium text-[#0B1D3A]">{user.email}</span>.
          </p>

          {verificationSent && (
            <p className="text-xs text-[#0B1D3A] bg-[#EAF0F8] border border-[#D9E2EF] p-3">
              Enviamos un enlace de verificación a tu bandeja. Ábrelo y luego haz clic en &quot;Ya verifiqué mi correo&quot;.
            </p>
          )}

          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleSendVerification}
              className="w-full py-2.5 px-4 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium cursor-pointer"
            >
              Enviar correo de verificación
            </button>
            <button
              type="button"
              onClick={handleReloadVerification}
              className="w-full py-2.5 px-4 border border-[#C6D4E7] bg-white text-[#0B1D3A] text-sm font-medium cursor-pointer"
            >
              Ya verifiqué mi correo
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-xs text-[#64748B] hover:text-[#0B1D3A] pt-2 cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Gate 3: Signed in as someone else -> Strict owner-only denial
  if (!isVerifiedOwner) {
    return (
      <section className="min-h-[75vh] bg-[#F4F7FB] py-14 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#D9E2EF] p-8 space-y-4">
          <div className="flex items-center gap-2 text-[#991B1B]">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-widest">Acceso denegado</span>
          </div>
          <h1 className="font-display text-3xl text-[#0B1D3A]">Cuenta no autorizada</h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            La cuenta <span className="font-medium text-[#0B1D3A]">{user.email}</span> no tiene permisos de administrador registrados en la base de datos.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2.5 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium cursor-pointer"
            >
              Cambiar de cuenta
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="px-4 py-2.5 border border-[#C6D4E7] bg-white text-[#0B1D3A] text-xs font-medium cursor-pointer"
            >
              Volver a la tienda
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Authorized Owner Dashboard
  return (
    <section className="min-h-[82vh] bg-[#F4F7FB] py-10 lg:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D9E2EF]">
          <div>
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs text-[#475569] hover:text-[#0B1D3A] mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Volver a la tienda</span>
            </button>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B1D3A]">
              Gestión de Pedidos · GyC
            </h1>
            <p className="text-xs text-[#64748B] mt-1 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
              <span>Propietario exclusivo verificado en base de datos: {user.email}</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {orders.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium hover:bg-[#163260] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exportar CSV ({filteredOrders.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#C6D4E7] bg-white text-xs font-medium text-[#0B1D3A] hover:border-[#0B1D3A] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#D9E2EF] p-5">
            <p className="text-xs text-[#64748B] mb-1">Pedidos totales</p>
            <p className="text-2xl font-semibold text-[#0B1D3A] tabular-nums">
              {metrics.totalOrders}
            </p>
          </div>
          <div className="bg-white border border-[#D9E2EF] p-5">
            <p className="text-xs text-[#64748B] mb-1">Pendientes por revisar</p>
            <p className="text-2xl font-semibold text-[#1D4ED8] tabular-nums">
              {metrics.pendingCount}
            </p>
          </div>
          <div className="bg-white border border-[#D9E2EF] p-5">
            <p className="text-xs text-[#64748B] mb-1">En proceso / Entregados</p>
            <p className="text-2xl font-semibold text-[#0B1D3A] tabular-nums">
              {metrics.inProgressCount + metrics.deliveredCount}
            </p>
          </div>
          <div className="bg-white border border-[#D9E2EF] p-5">
            <p className="text-xs text-[#64748B] mb-1">Ingresos activos / Entregados</p>
            <p className="text-2xl font-semibold text-[#0B1D3A] tabular-nums">
              {formatCurrency(metrics.activeRevenue)}
            </p>
            <p className="text-[11px] text-[#64748B] tabular-nums mt-0.5">
              Cobrados: {formatCurrency(metrics.deliveredRevenue)}
            </p>
          </div>
        </div>

        {/* Top Perfumes Demand Summary */}
        {topPerfumes.length > 0 && (
          <div className="bg-white border border-[#D9E2EF] p-5">
            <p className="text-xs font-medium text-[#64748B] mb-3">
              Perfumes árabes más solicitados
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {topPerfumes.map((item) => (
                <div key={item.perfumeId} className="border-t border-[#EAF0F8] pt-2.5">
                  <p className="font-display text-lg text-[#0B1D3A] truncate">{item.name}</p>
                  <p className="text-xs text-[#475569] tabular-nums">
                    {item.unitsSold} {item.unitsSold === 1 ? 'unidad' : 'unidades'} ·{' '}
                    {formatCurrency(item.revenue)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex items-center gap-2 border-b border-[#D9E2EF] overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'orders'
                ? 'border-[#0B1D3A] text-[#0B1D3A]'
                : 'border-transparent text-[#64748B] hover:text-[#0B1D3A]'
            }`}
          >
            Pedidos de Perfumes ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'inquiries'
                ? 'border-[#0B1D3A] text-[#0B1D3A]'
                : 'border-transparent text-[#64748B] hover:text-[#0B1D3A]'
            }`}
          >
            Mensajes de Contacto ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'settings'
                ? 'border-[#0B1D3A] text-[#0B1D3A]'
                : 'border-transparent text-[#64748B] hover:text-[#0B1D3A]'
            }`}
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Acceso y Tienda</span>
          </button>
        </div>

        {dataError && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm p-4">
            {dataError}
          </div>
        )}

        {activeTab === 'orders' ? (
          <div className="space-y-5">
            {/* Search, Date, Payment & Status Filters */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {ORDER_STATUSES.map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => setStatusFilter(st.value)}
                      className={`px-3 py-1.5 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                        statusFilter === st.value
                          ? 'bg-[#0B1D3A] text-[#F4F7FB] border-[#0B1D3A]'
                          : 'bg-white text-[#475569] border-[#D9E2EF] hover:border-[#0B1D3A]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label="Filtrar por fecha"
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value as DateFilterRange)}
                    className="px-3 py-2 text-xs bg-white border border-[#C6D4E7] text-[#0B1D3A] cursor-pointer"
                  >
                    {DATE_RANGES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar por método de pago"
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value as PaymentMethod | 'todos')}
                    className="px-3 py-2 text-xs bg-white border border-[#C6D4E7] text-[#0B1D3A] cursor-pointer"
                  >
                    <option value="todos">Todos los pagos</option>
                    <option value="contra_entrega">Contra entrega</option>
                    <option value="transferencia">Transferencia</option>
                    <option value="whatsapp">Acordar por WhatsApp</option>
                  </select>

                  <div className="relative flex-1 sm:flex-initial">
                    <label htmlFor="admin-order-search" className="sr-only">
                      Buscar pedido por cliente, código, teléfono o perfume
                    </label>
                    <Search
                      className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-order-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar cliente, teléfono o perfume..."
                      className="w-full sm:w-64 pl-9 pr-3 py-2 text-xs bg-white border border-[#C6D4E7] text-[#0B1D3A] focus:outline-none focus:border-[#0B1D3A]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Orders List */}
            {dataLoading ? (
              <div className="bg-white border border-[#D9E2EF] p-12 text-center text-sm text-[#475569] flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Cargando pedidos de clientes...</span>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white border border-[#D9E2EF] p-12 text-center">
                <Package className="w-6 h-6 text-[#1D4ED8] mx-auto mb-3" aria-hidden="true" />
                <p className="font-display text-2xl text-[#0B1D3A] mb-1">
                  {orders.length === 0
                    ? 'Aún no hay pedidos registrados'
                    : 'Ningún pedido coincide con tu filtro'}
                </p>
                <p className="text-sm text-[#475569]">
                  Cuando un cliente realice un pedido en la web de GyC, aparecerá aquí al instante con sus productos, datos de contacto y fecha.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const phoneDigits = order.customerPhone.replace(/[^\d]/g, '');
                  const isDeleting = confirmDeleteId === order.id;
                  const nextStatus = getNextOrderStatus(order.status);

                  return (
                    <article
                      key={order.id}
                      className="bg-white border border-[#D9E2EF] p-5 sm:p-6 space-y-5"
                    >
                      {/* Row Header */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#EAF0F8]">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-sm font-semibold text-[#0B1D3A] tabular-nums">
                            {order.orderCode}
                          </span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">
                            ·
                          </span>
                          <span className="text-xs text-[#475569] tabular-nums">
                            {formatOrderDate(order.createdAtMs)}
                          </span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">
                            ·
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              order.status === 'pendiente'
                                ? 'text-[#1D4ED8]'
                                : order.status === 'cancelado'
                                ? 'text-[#991B1B]'
                                : 'text-[#0B1D3A]'
                            }`}
                          >
                            Estado: {formatOrderStatusLabel(order.status)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {nextStatus && (
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() => handleStatusChange(order.id, nextStatus)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#0B1D3A] text-[#F4F7FB] hover:bg-[#163260] cursor-pointer"
                            >
                              <span>Pasar a {formatOrderStatusLabel(nextStatus)}</span>
                              <ArrowRight className="w-3 h-3" aria-hidden="true" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleCopyDispatchSummary(order)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#C6D4E7] bg-white text-[#0B1D3A] hover:border-[#0B1D3A] cursor-pointer"
                          >
                            {copiedOrderId === order.id ? (
                              <>
                                <Check className="w-3 h-3 text-[#1D4ED8]" />
                                <span>Copiada</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copiar guía</span>
                              </>
                            )}
                          </button>

                          <label htmlFor={`status-${order.id}`} className="sr-only">
                            Cambiar estado del pedido {order.orderCode}
                          </label>
                          <select
                            id={`status-${order.id}`}
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value as OrderStatus)
                            }
                            className="px-2.5 py-1.5 text-xs bg-[#F4F7FB] border border-[#C6D4E7] text-[#0B1D3A] cursor-pointer"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="confirmado">Confirmado</option>
                            <option value="enviado">Enviado</option>
                            <option value="entregado">Entregado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>

                          {isDeleting ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(order.id)}
                                className="px-2.5 py-1.5 text-xs bg-[#991B1B] text-white cursor-pointer"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 text-xs border border-[#C6D4E7] bg-white text-[#0B1D3A] cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Eliminar pedido ${order.orderCode}`}
                              onClick={() => setConfirmDeleteId(order.id)}
                              className="p-1.5 border border-[#D9E2EF] text-[#64748B] hover:text-[#991B1B] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Two-column body: Products + Customer Contact */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-6 space-y-2.5">
                          <p className="text-xs uppercase tracking-wider text-[#64748B] font-medium">
                            Perfumes solicitados
                          </p>
                          <ul className="divide-y divide-[#EAF0F8] border border-[#EAF0F8] bg-[#F8FAFC]">
                            {order.items.map((item, idx) => (
                              <li
                                key={`${order.id}-${item.perfumeId}-${idx}`}
                                className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
                              >
                                <div>
                                  <span className="font-medium text-[#0B1D3A]">{item.name}</span>
                                  <span className="text-xs text-[#64748B] ml-2">
                                    {item.volume} × {item.quantity}
                                  </span>
                                </div>
                                <span className="font-medium text-[#0B1D3A] tabular-nums">
                                  {formatCurrency(item.unitPrice * item.quantity)}
                                </span>
                              </li>
                            ))}
                          </ul>
                          <div className="flex items-center justify-between text-xs text-[#475569] pt-1">
                            <span>
                              Subtotal {formatCurrency(order.subtotal)} · Envío{' '}
                              {order.shippingCost === 0
                                ? 'Gratis'
                                : formatCurrency(order.shippingCost)}
                            </span>
                            <span className="text-sm font-semibold text-[#0B1D3A] tabular-nums">
                              Total: {formatCurrency(order.total)}
                            </span>
                          </div>
                        </div>

                        <div className="lg:col-span-6 space-y-2.5">
                          <p className="text-xs uppercase tracking-wider text-[#64748B] font-medium">
                            Datos de contacto y entrega
                          </p>
                          <div className="text-sm space-y-1.5 text-[#475569]">
                            <p>
                              <span className="text-[#0B1D3A] font-medium">Cliente:</span>{' '}
                              {order.customerName}
                            </p>
                            <p className="flex flex-wrap items-center gap-2">
                              <span className="text-[#0B1D3A] font-medium">Teléfono:</span>{' '}
                              <span className="tabular-nums">{order.customerPhone}</span>
                              {phoneDigits.length >= 8 && (
                                <a
                                  href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                                    `Hola ${order.customerName}, te escribimos de GyC Perfumes Árabes respecto a tu pedido ${order.orderCode}.`
                                  )}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline"
                                >
                                  <MessageCircle className="w-3 h-3" aria-hidden="true" />
                                  <span>Contactar por WhatsApp</span>
                                </a>
                              )}
                            </p>
                            {order.customerEmail && (
                              <p>
                                <span className="text-[#0B1D3A] font-medium">Correo:</span>{' '}
                                {order.customerEmail}
                              </p>
                            )}
                            <p>
                              <span className="text-[#0B1D3A] font-medium">Dirección:</span>{' '}
                              {order.shippingAddress}, {order.city}
                            </p>
                            <p>
                              <span className="text-[#0B1D3A] font-medium">Pago:</span>{' '}
                              {formatPaymentMethodLabel(order.paymentMethod)}
                            </p>
                            {order.notes && (
                              <p>
                                <span className="text-[#0B1D3A] font-medium">Notas:</span>{' '}
                                {order.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : activeTab === 'inquiries' ? (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="bg-white border border-[#D9E2EF] p-12 text-center">
                <p className="font-display text-2xl text-[#0B1D3A] mb-1">
                  Sin mensajes de contacto todavía
                </p>
                <p className="text-sm text-[#475569]">
                  Las consultas que envíen tus clientes desde la sección de Contacto aparecerán aquí.
                </p>
              </div>
            ) : (
              inquiries.map((inq) => {
                const isPhone = isValidPhoneFormat(inq.contactInfo);
                const isEmail = isValidEmailFormat(inq.contactInfo);
                const digits = inq.contactInfo.replace(/\D/g, '');

                return (
                  <article
                    key={inq.id}
                    className="bg-white border border-[#D9E2EF] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                        <span className="font-medium text-[#0B1D3A]">{inq.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{inq.contactInfo}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatOrderDate(inq.createdAtMs)}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            inq.status === 'nuevo' ? 'text-[#1D4ED8] font-medium' : 'text-[#475569]'
                          }
                        >
                          {inq.status === 'nuevo' ? 'Nuevo' : 'Respondido'}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-medium text-[#0B1D3A]">
                        {inq.subject}
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">{inq.message}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isPhone && digits.length >= 8 && (
                        <a
                          href={`https://wa.me/${digits}?text=${encodeURIComponent(
                            `Hola ${inq.name}, te respondemos de GyC Perfumes Árabes sobre tu consulta "${inq.subject}".`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#0B1D3A] text-[#F4F7FB] hover:bg-[#163260]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Responder WhatsApp</span>
                        </a>
                      )}
                      {isEmail && (
                        <a
                          href={`mailto:${inq.contactInfo}?subject=${encodeURIComponent(
                            `Re: ${inq.subject} · GyC Perfumes Árabes`
                          )}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#0B1D3A] text-[#F4F7FB] hover:bg-[#163260]"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Responder correo</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleInquiryStatus(inq)}
                        className="px-3 py-1.5 text-xs font-medium border border-[#C6D4E7] bg-[#F4F7FB] text-[#0B1D3A] hover:border-[#0B1D3A] cursor-pointer"
                      >
                        {inq.status === 'nuevo' ? 'Marcar respondido' : 'Marcar nuevo'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Eliminar mensaje de ${inq.name}`}
                        onClick={() => handleDeleteInquiry(inq.id)}
                        className="p-1.5 border border-[#D9E2EF] text-[#64748B] hover:text-[#991B1B] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        ) : (
          /* Tab 3: Database Access & Store Shipping Settings */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-[#D9E2EF] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#1D4ED8]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span className="text-xs font-medium tracking-wide">
                  Registro Exclusivo en Base de Datos
                </span>
              </div>
              <h2 className="font-display text-2xl font-medium text-[#0B1D3A]">
                Acceso único verificado
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Tu permiso de propietario está registrado y bloqueado en Firestore para que únicamente esta cuenta autorizada pueda consultar o modificar pedidos.
              </p>

              <div className="border-t border-[#EAF0F8] pt-4 space-y-2 text-xs text-[#475569]">
                <p>
                  <span className="font-medium text-[#0B1D3A]">Correo autorizado:</span>{' '}
                  {adminDbRecord?.email ?? user.email}
                </p>
                <p>
                  <span className="font-medium text-[#0B1D3A]">Rol en base de datos:</span>{' '}
                  Propietario único ({adminDbRecord?.role ?? 'owner'})
                </p>
                <p>
                  <span className="font-medium text-[#0B1D3A]">Acceso exclusivo:</span>{' '}
                  {adminDbRecord?.exclusiveAccess ? 'Activo' : 'Verificado'}
                </p>
                {adminDbRecord?.updatedAtMs && (
                  <p>
                    <span className="font-medium text-[#0B1D3A]">Última sincronización:</span>{' '}
                    {formatOrderDate(adminDbRecord.updatedAtMs)}
                  </p>
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveStoreConfig}
              noValidate
              className="lg:col-span-7 bg-white border border-[#D9E2EF] p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-medium text-[#0B1D3A]">
                Tarifas de envío de la tienda
              </h2>
              <p className="text-sm text-[#475569]">
                Actualiza el monto para envío gratis y la tarifa estándar aplicada en la bolsa de pedidos.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cfg-threshold"
                    className="block text-xs font-medium text-[#0B1D3A] mb-1.5"
                  >
                    Envío gratis desde (USD)
                  </label>
                  <input
                    id="cfg-threshold"
                    type="number"
                    min="0"
                    step="1"
                    value={thresholdInput}
                    onChange={(e) => setThresholdInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border border-[#C6D4E7] text-[#0B1D3A] focus:outline-none focus:border-[#0B1D3A]"
                  />
                  {configErrors.freeShippingThreshold && (
                    <p className="text-xs text-[#991B1B] mt-1">
                      {configErrors.freeShippingThreshold}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cfg-shipping"
                    className="block text-xs font-medium text-[#0B1D3A] mb-1.5"
                  >
                    Costo estándar de envío (USD)
                  </label>
                  <input
                    id="cfg-shipping"
                    type="number"
                    min="0"
                    step="0.5"
                    value={shippingFeeInput}
                    onChange={(e) => setShippingFeeInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border border-[#C6D4E7] text-[#0B1D3A] focus:outline-none focus:border-[#0B1D3A]"
                  />
                  {configErrors.standardShippingCost && (
                    <p className="text-xs text-[#991B1B] mt-1">
                      {configErrors.standardShippingCost}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="cfg-notice"
                  className="block text-xs font-medium text-[#0B1D3A] mb-1.5"
                >
                  Nota de cobertura de envíos
                </label>
                <input
                  id="cfg-notice"
                  type="text"
                  maxLength={160}
                  value={noticeInput}
                  onChange={(e) => setNoticeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border border-[#C6D4E7] text-[#0B1D3A] focus:outline-none focus:border-[#0B1D3A]"
                />
                {configErrors.deliveryNotice && (
                  <p className="text-xs text-[#991B1B] mt-1">{configErrors.deliveryNotice}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                {configSaved ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Tarifas guardadas en base de datos
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={savingConfig}
                  className="px-5 py-2.5 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium hover:bg-[#163260] disabled:opacity-60 cursor-pointer"
                >
                  {savingConfig ? 'Guardando...' : 'Guardar configuración'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}

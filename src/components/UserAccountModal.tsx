import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MailCheck,
  MessageCircle,
  Package,
  RefreshCw,
  Sparkles,
  User as UserIcon,
  UserPlus,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { GYC_CONTACT, PERFUMES } from '../data/perfumes';
import { auth } from '../firebase';
import { OrderPayload, OrderRecord, Perfume, UserProfile } from '../types/perfume';
import {
  formatCurrency,
  formatOrderDate,
  formatOrderStatusLabel,
  formatPaymentMethodLabel,
  getPasswordStrengthChecks,
  isOwnerEmail,
  isValidCity,
  isValidEmailFormat,
  isValidPersonName,
  isValidPhoneFormat,
  isValidShippingAddress,
  mergeCustomerOrderHistory,
  validateAdminLoginForm,
  validateUserProfileForm,
  validateUserRegisterForm,
} from '../utils/commerce';

interface UserAccountModalProps {
  open: boolean;
  user: User | null;
  profile: UserProfile;
  orderHistory: Array<OrderPayload & { createdAtMs: number }>;
  cloudOrders?: OrderRecord[];
  onClose: () => void;
  onSaveProfile: (profile: UserProfile) => void;
  onAddToCart: (perfume: Perfume, volume: string, price: number) => void;
  onOpenAdminPanel: () => void;
  onRefreshAuthUser?: () => void;
}

type RegisterFieldKey =
  | 'fullName'
  | 'phone'
  | 'email'
  | 'shippingAddress'
  | 'city'
  | 'password'
  | 'confirmPassword'
  | 'acceptedTerms';

const SCENT_FAMILIES: Array<{
  value: UserProfile['preferredFamily'];
  label: string;
  desc: string;
}> = [
  { value: 'Oud', label: 'Oud Intenso', desc: 'Madera de agar, bakhoor e incienso de Omán' },
  { value: 'Ámbar y Especias', label: 'Ámbar y Especias', desc: 'Azafrán rojo persa, mirra y miel de dátil' },
  { value: 'Rosa de Taif', label: 'Rosa de Taif', desc: 'Rosas árabes de montaña y sándalo cremoso' },
  { value: 'Almizcle', label: 'Almizcle Limpio', desc: 'Almizcle tahara cristalino y flor de loto' },
];

export function UserAccountModal({
  open,
  user,
  profile,
  orderHistory,
  cloudOrders = [],
  onClose,
  onSaveProfile,
  onAddToCart,
  onOpenAdminPanel,
  onRefreshAuthUser,
}: UserAccountModalProps) {
  const [activeTab, setActiveTab] = useState<'perfil' | 'pedidos' | 'aromas' | 'cuenta'>('perfil');
  const [formValues, setFormValues] = useState<UserProfile>(profile);
  const [errors, setErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});
  const [savedToast, setSavedToast] = useState(false);

  // Unified single-space auth mode (always starts at Login asking user + password)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState<{ email?: string; password?: string }>({});
  const [loginErrorMsg, setLoginErrorMsg] = useState('');
  const [suggestCreateAccount, setSuggestCreateAccount] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regFamily, setRegFamily] = useState<UserProfile['preferredFamily']>(
    profile.preferredFamily || 'Oud'
  );
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regTerms, setRegTerms] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regErrors, setRegErrors] = useState<Partial<Record<RegisterFieldKey, string>>>({});
  const [regErrorMsg, setRegErrorMsg] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  // Email verification feedback
  const [verifyNotice, setVerifyNotice] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);

  useEffect(() => {
    setFormValues(profile);
  }, [profile]);

  useEffect(() => {
    if (!open) return;
    if (!user) {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      setAuthMode(hash === 'registro' ? 'register' : 'login');
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, user, onClose]);

  if (!open) return null;

  const isVerifiedOwner = isOwnerEmail(user?.email, user?.emailVerified);
  const mergedOrders = mergeCustomerOrderHistory(cloudOrders, orderHistory);
  const regPasswordChecks = getPasswordStrengthChecks(regPassword);

  const switchToCreateAccount = (prefillEmail?: string) => {
    const candidate = (prefillEmail ?? loginEmail).trim().toLowerCase();
    if (candidate && isValidEmailFormat(candidate)) {
      setRegEmail(candidate);
    }
    setLoginErrorMsg('');
    setSuggestCreateAccount(false);
    setRegErrorMsg('');
    setAuthMode('register');
  };

  const validateLoginField = (field: 'email' | 'password') => {
    const check = validateAdminLoginForm(loginEmail, loginPassword);
    setLoginErrors((prev) => ({
      ...prev,
      [field]: check.errors[field],
    }));
  };

  const validateRegisterField = (field: RegisterFieldKey) => {
    const check = validateUserRegisterForm({
      fullName: regName,
      phone: regPhone,
      email: regEmail,
      shippingAddress: regAddress,
      city: regCity,
      preferredFamily: regFamily,
      password: regPassword,
      confirmPassword: regConfirm,
      requireAddressFields: true,
      acceptedTerms: regTerms,
    });
    setRegErrors((prev) => ({
      ...prev,
      [field]: check.errors[field],
    }));
  };

  const handleSaveProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = validateUserProfileForm(formValues);
    if (!res.valid || !res.profile) {
      setErrors(res.errors);
      setSavedToast(false);
      return;
    }
    setErrors({});
    onSaveProfile(res.profile);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  };

  const handleAccountSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setLoginErrorMsg('');
    setSuggestCreateAccount(false);

    const check = validateAdminLoginForm(loginEmail, loginPassword);
    if (!check.valid) {
      setLoginErrors(check.errors);
      return;
    }
    setLoginErrors({});
    setLoginLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, check.normalizedEmail, loginPassword);
      setLoginPassword('');
      setVerifyNotice('');
      if (isOwnerEmail(cred.user.email, cred.user.emailVerified)) {
        onClose();
        onOpenAdminPanel();
      } else {
        setActiveTab('perfil');
      }
    } catch (err: unknown) {
      const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      if (code === 'auth/operation-not-allowed') {
        setLoginErrorMsg(
          'El inicio con correo y contraseña debe activarse en Firebase Console (Authentication → Sign-in method).'
        );
      } else if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
        setLoginErrorMsg(
          'No encontramos acceso válido con ese correo y contraseña. Si eres nuevo, puedes crear tu usuario ahora.'
        );
        setSuggestCreateAccount(true);
      } else {
        setLoginErrorMsg('Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.');
        setSuggestCreateAccount(true);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAccountRegister = async (e: FormEvent) => {
    e.preventDefault();
    setRegErrorMsg('');
    setVerifyNotice('');
    const check = validateUserRegisterForm({
      fullName: regName,
      phone: regPhone,
      email: regEmail,
      shippingAddress: regAddress,
      city: regCity,
      preferredFamily: regFamily,
      password: regPassword,
      confirmPassword: regConfirm,
      requireAddressFields: true,
      acceptedTerms: regTerms,
    });
    if (!check.valid) {
      setRegErrors(check.errors);
      return;
    }
    setRegErrors({});
    setRegLoading(true);

    try {
      const cred = await createUserWithEmailAndPassword(auth, check.normalizedEmail, regPassword);
      await updateProfile(cred.user, { displayName: check.sanitizedFullName });

      onSaveProfile({
        fullName: check.sanitizedFullName,
        phone: check.sanitizedPhone,
        email: check.normalizedEmail,
        shippingAddress: check.sanitizedAddress,
        city: check.sanitizedCity,
        preferredFamily: check.preferredFamily,
      });

      try {
        await sendEmailVerification(cred.user);
        setVerifyNotice(
          `Usuario creado correctamente. Enviamos un enlace de verificación a ${check.normalizedEmail}.`
        );
      } catch {
        setVerifyNotice(
          'Tu usuario fue creado. Usa el botón para reenviar el enlace de verificación cuando lo necesites.'
        );
      }

      setRegPassword('');
      setRegConfirm('');
      setActiveTab('cuenta');
      onRefreshAuthUser?.();
    } catch (err: unknown) {
      const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      if (code === 'auth/email-already-in-use') {
        setRegErrorMsg(
          'Este correo ya está registrado. Regresa a "Iniciar sesión" para acceder con tu contraseña.'
        );
      } else if (code === 'auth/weak-password') {
        setRegErrorMsg('La contraseña es muy débil. Incluye al menos 6 caracteres, letra y número.');
      } else if (code === 'auth/invalid-email') {
        setRegErrorMsg('El formato del correo electrónico no es válido.');
      } else if (code === 'auth/operation-not-allowed') {
        setRegErrorMsg(
          'El registro con correo y contraseña debe activarse en Firebase Console (Authentication → Sign-in method).'
        );
      } else {
        setRegErrorMsg('No pudimos completar el registro. Verifica tu conexión e intenta de nuevo.');
      }
    } finally {
      setRegLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setVerifyLoading(true);
    setVerifyNotice('');
    try {
      await sendEmailVerification(user);
      setVerifyNotice(`Enlace de verificación reenviado a ${user.email}.`);
    } catch {
      setVerifyNotice('Espera unos segundos antes de solicitar otro correo de verificación.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleReloadVerification = async () => {
    if (!user) return;
    setVerifyLoading(true);
    setVerifyNotice('');
    try {
      await user.reload();
      await auth.currentUser?.getIdToken(true);
      onRefreshAuthUser?.();
      if (auth.currentUser?.emailVerified) {
        setVerifyNotice('Correo verificado correctamente. Tu perfil y pedidos ya están sincronizados.');
      } else {
        setVerifyNotice('Tu correo aún aparece pendiente de verificación. Revisa tu bandeja o spam.');
      }
    } catch {
      setVerifyNotice('No pudimos comprobar el estado ahora mismo. Intenta nuevamente.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleAccountSignOut = async () => {
    setVerifyNotice('');
    setAuthMode('login');
    await signOut(auth);
  };

  const recommendedPerfumes = PERFUMES.filter((p) => {
    if (formValues.preferredFamily === 'Oud') return p.family === 'Oud';
    if (formValues.preferredFamily === 'Ámbar y Especias') {
      return p.family === 'Ámbar y Especias' || p.family === 'Dulce y Vainilla';
    }
    if (formValues.preferredFamily === 'Rosa de Taif') {
      return p.family === 'Floral y Almizcle';
    }
    if (formValues.preferredFamily === 'Almizcle') {
      return p.family === 'Fresco y Acuático' || p.family === 'Floral y Almizcle';
    }
    return false;
  }).slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Acceso y registro de usuario GyC"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#F4F7FB] border border-[#D9E2EF] max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white border-b border-[#D9E2EF] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#EAF0F8] border border-[#D9E2EF] flex items-center justify-center text-[#1D4ED8]">
              {!user && authMode === 'register' ? (
                <UserPlus className="w-4 h-4" aria-hidden="true" />
              ) : (
                <UserIcon className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-display text-2xl font-medium text-[#0B1D3A]">
                {user
                  ? profile.fullName
                    ? `Hola, ${profile.fullName.split(' ')[0]}`
                    : 'Mi Cuenta GyC'
                  : authMode === 'login'
                    ? 'Acceso de Usuario'
                    : 'Crear Nuevo Usuario'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {user
                  ? 'Datos de envío, historial de pedidos y preferencias árabes'
                  : authMode === 'login'
                    ? 'Ingresa tu correo y contraseña o crea un usuario nuevo'
                    : 'Completa tus datos validados para registrar tu cuenta GyC'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar apartado de usuario"
            className="p-2 border border-[#D9E2EF] bg-[#F4F7FB] text-[#0B1D3A] hover:border-[#0B1D3A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* If NOT signed in: ONE single focused space (Login -> direct redirect to Crear usuario) */}
        {!user ? (
          <div className="p-6 overflow-y-auto">
            <div className="bg-white border border-[#D9E2EF] p-6">
              {authMode === 'login' ? (
                <div className="space-y-5">
                  <form onSubmit={handleAccountSignIn} noValidate className="space-y-4">
                    <div className="flex items-center gap-2 text-[#1D4ED8]">
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Iniciar sesión
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="user-login-email" className="text-xs font-medium text-[#0B1D3A]">
                          Usuario (correo electrónico) *
                        </label>
                        {loginEmail.trim().length > 0 && isValidEmailFormat(loginEmail) && (
                          <span className="text-[11px] text-[#1D4ED8]">Correo válido</span>
                        )}
                      </div>
                      <input
                        id="user-login-email"
                        type="email"
                        autoComplete="email"
                        value={loginEmail}
                        onChange={(e) => {
                          const val = e.target.value;
                          setLoginEmail(val);
                          if (loginErrors.email && isValidEmailFormat(val)) {
                            setLoginErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        onBlur={() => validateLoginField('email')}
                        placeholder="nombre@correo.com"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                          loginErrors.email
                            ? 'border-[#991B1B]'
                            : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                        }`}
                      />
                      {loginErrors.email && (
                        <p className="text-xs text-[#991B1B] mt-1">{loginErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="user-login-password" className="block text-xs font-medium text-[#0B1D3A] mb-1.5">
                        Contraseña *
                      </label>
                      <div className="relative">
                        <input
                          id="user-login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLoginPassword(val);
                            if (loginErrors.password && val.length >= 6) {
                              setLoginErrors((prev) => ({ ...prev, password: undefined }));
                            }
                          }}
                          onBlur={() => validateLoginField('password')}
                          placeholder="Ingresa tu contraseña"
                          className={`w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                            loginErrors.password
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
                      {loginErrors.password && (
                        <p className="text-xs text-[#991B1B] mt-1">{loginErrors.password}</p>
                      )}
                    </div>

                    {loginErrorMsg && (
                      <div className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] p-3.5 space-y-2.5">
                        <p>{loginErrorMsg}</p>
                        {suggestCreateAccount && (
                          <button
                            type="button"
                            onClick={() => switchToCreateAccount()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium hover:bg-[#163260] cursor-pointer"
                          >
                            <span>Crear usuario ahora</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="w-full py-2.5 px-4 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium hover:bg-[#163260] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {loginLoading ? 'Verificando acceso...' : 'Iniciar sesión'}
                    </button>
                  </form>

                  <div className="pt-4 border-t border-[#EAF0F8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#0B1D3A]">¿No tienes usuario todavía?</p>
                      <p className="text-xs text-[#64748B]">Registra cualquier correo válido en un paso.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchToCreateAccount()}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-[#0B1D3A] bg-white text-xs font-medium text-[#0B1D3A] hover:bg-[#0B1D3A] hover:text-[#F4F7FB] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Crear usuario</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAccountRegister} noValidate className="space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EAF0F8]">
                    <div className="flex items-center gap-2 text-[#1D4ED8]">
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Crear usuario nuevo
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRegErrorMsg('');
                        setAuthMode('login');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#0B1D3A] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Volver a iniciar sesión</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="user-reg-name" className="text-xs font-medium text-[#0B1D3A]">
                          Nombre completo *
                        </label>
                        {regName.trim().length > 0 && isValidPersonName(regName) && (
                          <span className="text-[11px] text-[#1D4ED8]">Válido</span>
                        )}
                      </div>
                      <input
                        id="user-reg-name"
                        type="text"
                        autoComplete="name"
                        value={regName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegName(val);
                          if (regErrors.fullName && isValidPersonName(val)) {
                            setRegErrors((prev) => ({ ...prev, fullName: undefined }));
                          }
                        }}
                        onBlur={() => validateRegisterField('fullName')}
                        placeholder="Ej. Valeria Castro"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                          regErrors.fullName
                            ? 'border-[#991B1B]'
                            : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                        }`}
                      />
                      {regErrors.fullName && (
                        <p className="text-xs text-[#991B1B] mt-1">{regErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="user-reg-phone" className="text-xs font-medium text-[#0B1D3A]">
                          Teléfono / WhatsApp *
                        </label>
                        {regPhone.trim().length > 0 && isValidPhoneFormat(regPhone) && (
                          <span className="text-[11px] text-[#1D4ED8]">8–15 dígitos OK</span>
                        )}
                      </div>
                      <input
                        id="user-reg-phone"
                        type="tel"
                        autoComplete="tel"
                        value={regPhone}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegPhone(val);
                          if (regErrors.phone && isValidPhoneFormat(val)) {
                            setRegErrors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        onBlur={() => validateRegisterField('phone')}
                        placeholder="Ej. 8398-0291"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                          regErrors.phone
                            ? 'border-[#991B1B]'
                            : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                        }`}
                      />
                      {regErrors.phone && (
                        <p className="text-xs text-[#991B1B] mt-1">{regErrors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="user-reg-email" className="text-xs font-medium text-[#0B1D3A]">
                        Correo electrónico *
                      </label>
                      {regEmail.trim().length > 0 && isValidEmailFormat(regEmail) && (
                        <span className="text-[11px] text-[#1D4ED8]">Correo válido</span>
                      )}
                    </div>
                    <input
                      id="user-reg-email"
                      type="email"
                      autoComplete="email"
                      value={regEmail}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRegEmail(val);
                        if (regErrors.email && isValidEmailFormat(val)) {
                          setRegErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      onBlur={() => validateRegisterField('email')}
                      placeholder="tucorreo@ejemplo.com"
                      className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                        regErrors.email
                          ? 'border-[#991B1B]'
                          : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                      }`}
                    />
                    {regErrors.email && (
                      <p className="text-xs text-[#991B1B] mt-1">{regErrors.email}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="user-reg-address" className="text-xs font-medium text-[#0B1D3A]">
                          Dirección de entrega *
                        </label>
                        {regAddress.trim().length > 0 && isValidShippingAddress(regAddress) && (
                          <span className="text-[11px] text-[#1D4ED8]">Dirección OK</span>
                        )}
                      </div>
                      <input
                        id="user-reg-address"
                        type="text"
                        autoComplete="street-address"
                        value={regAddress}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegAddress(val);
                          if (regErrors.shippingAddress && isValidShippingAddress(val)) {
                            setRegErrors((prev) => ({ ...prev, shippingAddress: undefined }));
                          }
                        }}
                        onBlur={() => validateRegisterField('shippingAddress')}
                        placeholder="Calle, residencial o referencia"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                          regErrors.shippingAddress
                            ? 'border-[#991B1B]'
                            : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                        }`}
                      />
                      {regErrors.shippingAddress && (
                        <p className="text-xs text-[#991B1B] mt-1">{regErrors.shippingAddress}</p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="user-reg-city" className="text-xs font-medium text-[#0B1D3A]">
                          Ciudad / Municipio *
                        </label>
                        {regCity.trim().length > 0 && isValidCity(regCity) && (
                          <span className="text-[11px] text-[#1D4ED8]">Válido</span>
                        )}
                      </div>
                      <input
                        id="user-reg-city"
                        type="text"
                        autoComplete="address-level2"
                        value={regCity}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegCity(val);
                          if (regErrors.city && isValidCity(val)) {
                            setRegErrors((prev) => ({ ...prev, city: undefined }));
                          }
                        }}
                        onBlur={() => validateRegisterField('city')}
                        placeholder="Ej. Managua"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                          regErrors.city
                            ? 'border-[#991B1B]'
                            : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                        }`}
                      />
                      {regErrors.city && (
                        <p className="text-xs text-[#991B1B] mt-1">{regErrors.city}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="user-reg-family" className="block text-xs font-medium text-[#0B1D3A] mb-1">
                      Familia olfativa árabe preferida
                    </label>
                    <select
                      id="user-reg-family"
                      value={regFamily}
                      onChange={(e) =>
                        setRegFamily(e.target.value as UserProfile['preferredFamily'])
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border border-[#C6D4E7] text-[#0B1D3A] focus:outline-none focus:border-[#0B1D3A]"
                    >
                      <option value="Oud">Oud Intenso</option>
                      <option value="Ámbar y Especias">Ámbar y Especias</option>
                      <option value="Rosa de Taif">Rosa de Taif</option>
                      <option value="Almizcle">Almizcle Limpio</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="user-reg-password" className="text-xs font-medium text-[#0B1D3A]">
                          Contraseña *
                        </label>
                        {regPasswordChecks.isValid && (
                          <span className="text-[11px] text-[#1D4ED8]">Segura</span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          id="user-reg-password"
                          type={showRegPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={regPassword}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRegPassword(val);
                            if (regErrors.password && getPasswordStrengthChecks(val).isValid) {
                              setRegErrors((prev) => ({ ...prev, password: undefined }));
                            }
                          }}
                          onBlur={() => validateRegisterField('password')}
                          placeholder="Mín. 6 chars, letra y número"
                          className={`w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                            regErrors.password
                              ? 'border-[#991B1B]'
                              : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          aria-label={showRegPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#0B1D3A] cursor-pointer"
                        >
                          {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {regErrors.password && (
                        <p className="text-xs text-[#991B1B] mt-1">{regErrors.password}</p>
                      )}
                      <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px]">
                        <span className={regPasswordChecks.minLength ? 'text-[#1D4ED8]' : 'text-[#64748B]'}>
                          {regPasswordChecks.minLength ? '✓' : '·'} 6+ chars
                        </span>
                        <span
                          className={
                            regPasswordChecks.hasLetter && regPasswordChecks.hasDigit
                              ? 'text-[#1D4ED8]'
                              : 'text-[#64748B]'
                          }
                        >
                          {regPasswordChecks.hasLetter && regPasswordChecks.hasDigit ? '✓' : '·'} Letra y número
                        </span>
                        <span className={regPasswordChecks.noSpaces ? 'text-[#1D4ED8]' : 'text-[#991B1B]'}>
                          {regPasswordChecks.noSpaces ? '✓' : '✕'} Sin espacios
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="user-reg-confirm" className="text-xs font-medium text-[#0B1D3A]">
                          Confirmar contraseña *
                        </label>
                        {regConfirm.length > 0 && regConfirm === regPassword && (
                          <span className="text-[11px] text-[#1D4ED8]">Coincide</span>
                        )}
                      </div>
                      <input
                        id="user-reg-confirm"
                        type={showRegPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regConfirm}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegConfirm(val);
                          if (regErrors.confirmPassword && val === regPassword && val.length > 0) {
                            setRegErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                          }
                        }}
                        onBlur={() => validateRegisterField('confirmPassword')}
                        placeholder="Repite tu contraseña"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                          regErrors.confirmPassword
                            ? 'border-[#991B1B]'
                            : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                        }`}
                      />
                      {regErrors.confirmPassword && (
                        <p className="text-xs text-[#991B1B] mt-1">{regErrors.confirmPassword}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        id="user-reg-terms"
                        type="checkbox"
                        checked={regTerms}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setRegTerms(checked);
                          if (checked && regErrors.acceptedTerms) {
                            setRegErrors((prev) => ({ ...prev, acceptedTerms: undefined }));
                          }
                        }}
                        className="mt-0.5 accent-[#0B1D3A] cursor-pointer"
                      />
                      <span className="text-xs text-[#475569]">
                        Confirmo que mis datos son reales para gestionar mis pedidos en GyC Perfumes Árabes.
                      </span>
                    </label>
                    {regErrors.acceptedTerms && (
                      <p className="text-xs text-[#991B1B] mt-1">{regErrors.acceptedTerms}</p>
                    )}
                  </div>

                  {regErrorMsg && (
                    <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] p-3">
                      {regErrorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={regLoading}
                    className="w-full py-2.5 px-4 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium hover:bg-[#163260] disabled:opacity-60 cursor-pointer"
                  >
                    {regLoading ? 'Creando usuario...' : 'Registrar usuario'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Navigation Tabs when signed in */}
            <div className="bg-white border-b border-[#D9E2EF] px-6 flex items-center gap-2 overflow-x-auto">
              {[
                { id: 'perfil' as const, label: 'Mis Datos' },
                { id: 'pedidos' as const, label: `Mis Pedidos (${mergedOrders.length})` },
                { id: 'aromas' as const, label: 'Perfil Olfativo' },
                { id: 'cuenta' as const, label: 'Cuenta' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 px-3 text-xs font-medium border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    activeTab === tab.id
                      ? 'border-[#0B1D3A] text-[#0B1D3A]'
                      : 'border-transparent text-[#64748B] hover:text-[#0B1D3A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content Body when signed in */}
            <div className="p-6 overflow-y-auto space-y-5">
              {activeTab === 'perfil' && (
                <form onSubmit={handleSaveProfileSubmit} noValidate className="space-y-4">
                  <div className="bg-white border border-[#D9E2EF] p-5 space-y-4">
                    <p className="text-xs text-[#475569]">
                      Guarda tus datos verificados para completar tus pedidos de perfumes árabes más rápido.
                    </p>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="profile-name" className="text-xs font-medium text-[#0B1D3A]">
                          Nombre completo *
                        </label>
                        {formValues.fullName.trim().length > 0 && isValidPersonName(formValues.fullName) && (
                          <span className="text-[11px] text-[#1D4ED8]">Formato válido</span>
                        )}
                      </div>
                      <input
                        id="profile-name"
                        type="text"
                        value={formValues.fullName}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, fullName: e.target.value }))
                        }
                        placeholder="Ej. Valeria Castro"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                          errors.fullName
                            ? 'border-[#991B1B]'
                            : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="text-xs text-[#991B1B] mt-1">{errors.fullName}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label htmlFor="profile-phone" className="text-xs font-medium text-[#0B1D3A]">
                            Teléfono / WhatsApp *
                          </label>
                          {formValues.phone.trim().length > 0 && isValidPhoneFormat(formValues.phone) && (
                            <span className="text-[11px] text-[#1D4ED8]">8–15 dígitos OK</span>
                          )}
                        </div>
                        <input
                          id="profile-phone"
                          type="tel"
                          value={formValues.phone}
                          onChange={(e) =>
                            setFormValues((prev) => ({ ...prev, phone: e.target.value }))
                          }
                          placeholder="Ej. 8398-0291"
                          className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                            errors.phone
                              ? 'border-[#991B1B]'
                              : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                          }`}
                        />
                        {errors.phone && (
                          <p className="text-xs text-[#991B1B] mt-1">{errors.phone}</p>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label htmlFor="profile-email" className="text-xs font-medium text-[#0B1D3A]">
                            Correo electrónico *
                          </label>
                          {formValues.email.trim().length > 0 && isValidEmailFormat(formValues.email) && (
                            <span className="text-[11px] text-[#1D4ED8]">Correo válido</span>
                          )}
                        </div>
                        <input
                          id="profile-email"
                          type="email"
                          value={formValues.email}
                          onChange={(e) =>
                            setFormValues((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder="cliente@correo.com"
                          className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                            errors.email
                              ? 'border-[#991B1B]'
                              : 'border-[#C6D4E7] focus:border-[#0B1D3A]'
                          }`}
                        />
                        {errors.email && (
                          <p className="text-xs text-[#991B1B] mt-1">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="profile-address" className="block text-xs font-medium text-[#0B1D3A] mb-1">
                          Dirección de entrega *
                        </label>
                        <input
                          id="profile-address"
                          type="text"
                          value={formValues.shippingAddress}
                          onChange={(e) =>
                            setFormValues((prev) => ({ ...prev, shippingAddress: e.target.value }))
                          }
                          placeholder="Calle, residencial o referencia"
                          className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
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
                        <label htmlFor="profile-city" className="block text-xs font-medium text-[#0B1D3A] mb-1">
                          Ciudad *
                        </label>
                        <input
                          id="profile-city"
                          type="text"
                          value={formValues.city}
                          onChange={(e) =>
                            setFormValues((prev) => ({ ...prev, city: e.target.value }))
                          }
                          placeholder="Ej. Managua"
                          className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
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
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    {savedToast ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8]">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Datos guardados para tus próximos pedidos
                      </span>
                    ) : (
                      <span className="text-xs text-[#64748B]">
                        Se aplican automáticamente al finalizar compra
                      </span>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium hover:bg-[#163260] transition-colors cursor-pointer"
                    >
                      Guardar mis datos
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'pedidos' && (
                <div className="space-y-4">
                  {mergedOrders.length === 0 ? (
                    <div className="bg-white border border-[#D9E2EF] p-10 text-center">
                      <Package className="w-6 h-6 text-[#1D4ED8] mx-auto mb-3" aria-hidden="true" />
                      <p className="font-display text-2xl text-[#0B1D3A] mb-1">
                        Aún no tienes pedidos guardados aquí
                      </p>
                      <p className="text-sm text-[#475569]">
                        Cuando realices un pedido, verás tu código de seguimiento y el detalle completo en esta sección.
                      </p>
                    </div>
                  ) : (
                    mergedOrders.map((ord) => (
                      <article
                        key={ord.orderCode}
                        className="bg-white border border-[#D9E2EF] p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAF0F8]">
                          <div>
                            <span className="text-sm font-semibold text-[#0B1D3A] tabular-nums">
                              {ord.orderCode}
                            </span>
                            <span className="text-xs text-[#64748B] ml-2 tabular-nums">
                              {formatOrderDate(ord.createdAtMs)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="px-2 py-0.5 border border-[#D9E2EF] bg-[#F4F7FB] text-[11px] font-medium text-[#1D4ED8]">
                              {formatOrderStatusLabel(ord.status)}
                            </span>
                            <span className="text-sm font-semibold text-[#0B1D3A] tabular-nums">
                              {formatCurrency(ord.total)}
                            </span>
                          </div>
                        </div>

                        <ul className="space-y-1 text-xs text-[#475569]">
                          {ord.items.map((item) => (
                            <li key={`${ord.orderCode}-${item.perfumeId}-${item.volume}`}>
                              {item.name} ({item.volume}) × {item.quantity} —{' '}
                              {formatCurrency(item.unitPrice * item.quantity)}
                            </li>
                          ))}
                        </ul>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
                          <span>
                            {ord.city} · {formatPaymentMethodLabel(ord.paymentMethod)}
                          </span>
                          <a
                            href={`https://wa.me/${GYC_CONTACT.whatsappRaw}?text=${encodeURIComponent(
                              `Hola GyC Perfumes Árabes, quisiera consultar el estado de mi pedido ${ord.orderCode}.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8] hover:underline"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Consultar estado por WhatsApp</span>
                          </a>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'aromas' && (
                <div className="space-y-5">
                  <div className="bg-white border border-[#D9E2EF] p-5 space-y-3">
                    <div className="flex items-center gap-2 text-[#1D4ED8]">
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <p className="text-xs font-medium tracking-wide">Tu preferencia olfativa árabe</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SCENT_FAMILIES.map((fam) => {
                        const active = formValues.preferredFamily === fam.value;
                        return (
                          <button
                            key={fam.value}
                            type="button"
                            onClick={() => {
                              const next = { ...formValues, preferredFamily: fam.value };
                              setFormValues(next);
                              onSaveProfile(next);
                            }}
                            className={`p-3 text-left border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0B1D3A] text-[#F4F7FB] border-[#0B1D3A]'
                                : 'bg-[#F4F7FB] text-[#0B1D3A] border-[#D9E2EF] hover:border-[#0B1D3A]'
                            }`}
                          >
                            <p className="text-sm font-medium">{fam.label}</p>
                            <p
                              className={`text-xs mt-0.5 ${
                                active ? 'text-[#93C5FD]' : 'text-[#475569]'
                              }`}
                            >
                              {fam.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-medium text-[#64748B]">
                      Recomendaciones GyC para ti ({formValues.preferredFamily})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {recommendedPerfumes.map((perfume) => {
                        const baseSize = perfume.sizes[0];
                        return (
                          <div
                            key={perfume.id}
                            className="bg-white border border-[#D9E2EF] p-4 flex flex-col justify-between gap-3"
                          >
                            <div>
                              <p className="text-[11px] text-[#1D4ED8] font-medium">
                                {perfume.family} · {perfume.concentration}
                              </p>
                              <h3 className="font-display text-xl text-[#0B1D3A] mt-0.5">
                                {perfume.name}
                              </h3>
                              <p className="text-xs text-[#475569] mt-1">{perfume.subtitle}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onAddToCart(perfume, baseSize.volume, baseSize.price)}
                              className="w-full py-2 px-3 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium hover:bg-[#163260] cursor-pointer"
                            >
                              Agregar {baseSize.volume} · {formatCurrency(baseSize.price)}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'cuenta' && (
                <div className="bg-white border border-[#D9E2EF] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#EAF0F8]">
                    <div>
                      <p className="text-xs text-[#64748B]">Sesión iniciada como</p>
                      <p className="text-sm font-medium text-[#0B1D3A]">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAccountSignOut}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C6D4E7] text-xs font-medium text-[#0B1D3A] hover:border-[#0B1D3A] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cerrar sesión</span>
                    </button>
                  </div>

                  {!user.emailVerified && (
                    <div className="bg-[#FFFBEB] border border-[#FDE68A] p-4 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <MailCheck className="w-4 h-4 text-[#92400E] shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="text-xs text-[#78350F] space-y-1">
                          <p className="font-semibold">Verifica tu correo electrónico</p>
                          <p>
                            Para guardar tus datos y consultar tus pedidos en la nube, confirma el enlace enviado a{' '}
                            <span className="font-medium">{user.email}</span>.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={verifyLoading}
                          onClick={handleReloadVerification}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium hover:bg-[#163260] disabled:opacity-60 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Ya verifiqué mi correo</span>
                        </button>
                        <button
                          type="button"
                          disabled={verifyLoading}
                          onClick={handleResendVerification}
                          className="px-3 py-1.5 border border-[#C6D4E7] bg-white text-xs font-medium text-[#0B1D3A] hover:border-[#0B1D3A] disabled:opacity-60 cursor-pointer"
                        >
                          Reenviar verificación
                        </button>
                      </div>
                    </div>
                  )}

                  {verifyNotice && (
                    <p className="text-xs text-[#1D4ED8] bg-[#F4F7FB] border border-[#D9E2EF] p-3">
                      {verifyNotice}
                    </p>
                  )}

                  {isVerifiedOwner ? (
                    <div className="bg-[#F4F7FB] border border-[#D9E2EF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#1D4ED8]">
                          Cuenta de propietario verificada
                        </p>
                        <p className="text-xs text-[#475569] mt-0.5">
                          Acceso exclusivo activo para gestionar pedidos, mensajes y configuración.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAdminPanel();
                        }}
                        className="px-4 py-2 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium whitespace-nowrap cursor-pointer"
                      >
                        Abrir gestión de pedidos
                      </button>
                    </div>
                  ) : user.emailVerified ? (
                    <p className="text-xs text-[#475569]">
                      Cuenta de cliente verificada y sincronizada. Usa las pestañas de Mis Datos y Mis Pedidos para gestionar tus compras.
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

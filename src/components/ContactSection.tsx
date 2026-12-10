import { Check, Copy, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { GYC_CONTACT } from '../data/perfumes';
import { submitContactInquiry } from '../services/ordersService';
import { InquiryFormValues, UserProfile } from '../types/perfume';
import {
  isValidContactInfo,
  isValidPersonName,
  validateInquiryForm,
} from '../utils/commerce';

interface ContactSectionProps {
  savedProfile?: UserProfile;
}

export function ContactSection({ savedProfile }: ContactSectionProps) {
  const [formValues, setFormValues] = useState<InquiryFormValues>({
    name: '',
    contactInfo: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryFormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copiedKey, setCopiedKey] = useState<'phone' | 'email' | null>(null);

  useEffect(() => {
    if (!savedProfile) return;
    setFormValues((prev) => ({
      ...prev,
      name: prev.name || savedProfile.fullName,
      contactInfo: prev.contactInfo || savedProfile.phone || savedProfile.email,
    }));
  }, [savedProfile]);

  const handleCopy = async (value: string, key: 'phone' | 'email') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard might be restricted; ignore silently
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = validateInquiryForm(formValues);
    if (!result.valid || !result.payload) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitContactInquiry(result.payload);
      setSubmitted(true);
      setFormValues({ name: '', contactInfo: '', subject: '', message: '' });
    } catch {
      setSubmitError(
        'No pudimos enviar tu consulta en este momento. Por favor intenta de nuevo o escríbenos por WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contacto" className="py-16 lg:py-20 bg-[#F4F7FB]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left column: Direct contact channels */}
          <div className="lg:col-span-5">
            <p className="text-xs tracking-wide text-[#1D4ED8] font-semibold mb-2">
              Contacto Directo
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B1D3A] text-balance mb-4">
              Asesoría olfativa y atención personalizada.
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed mb-8">
              ¿Buscas asesoría sobre Club de Nuit, Hawas o Lattafa, pedidos por volumen o seguimiento de envío? Comunícate directamente con nuestro equipo.
            </p>

            <div className="space-y-4 border-t border-[#D9E2EF] pt-6">
              <div className="flex items-center justify-between gap-4 py-2 border-b border-[#EAF0F8]">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#64748B]">WhatsApp y Teléfono</p>
                    <p className="text-sm font-medium text-[#0B1D3A] tabular-nums">
                      {GYC_CONTACT.whatsappDisplay}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(GYC_CONTACT.whatsappDisplay, 'phone')}
                    aria-label="Copiar número de WhatsApp"
                    className="p-2 border border-[#D9E2EF] bg-white text-[#475569] hover:text-[#0B1D3A] cursor-pointer"
                  >
                    {copiedKey === 'phone' ? (
                      <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <a
                    href={`https://wa.me/${GYC_CONTACT.whatsappRaw}?text=${encodeURIComponent(
                      'Hola GyC Perfumes Árabes, me gustaría recibir asesoría sobre sus fragancias.'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B1D3A] text-[#F4F7FB] text-xs font-medium hover:bg-[#163260] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#93C5FD]" aria-hidden="true" />
                    <span>Escribir</span>
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-2 border-b border-[#EAF0F8]">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#64748B]">Correo electrónico</p>
                    <p className="text-sm font-medium text-[#0B1D3A] border-[#0B1D3A]">
                      {GYC_CONTACT.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(GYC_CONTACT.email, 'email')}
                  aria-label="Copiar correo electrónico"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D9E2EF] bg-white text-xs font-medium text-[#0B1D3A] hover:border-[#1D4ED8] cursor-pointer"
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-2 text-xs text-[#64748B] space-y-1">
                <p>Instagram: {GYC_CONTACT.instagram}</p>
                <p>Horario: {GYC_CONTACT.hours}</p>
                <p>{GYC_CONTACT.location}</p>
              </div>
            </div>
          </div>

          {/* Right column: Contact Inquiry Form */}
          <div className="lg:col-span-7 bg-white border border-[#D9E2EF] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-medium text-[#0B1D3A] mb-1">
              Envíanos una consulta
            </h2>
            <p className="text-sm text-[#475569] mb-6">
              Tu consulta será atendida directamente por nuestro equipo de perfumería árabe.
            </p>

            {submitted ? (
              <div className="bg-[#F4F7FB] border border-[#D9E2EF] p-6">
                <p className="text-xs uppercase tracking-widest text-[#1D4ED8] font-semibold mb-1">
                  Mensaje recibido
                </p>
                <h3 className="font-display text-2xl text-[#0B1D3A] mb-2">
                  Gracias por escribir a GyC
                </h3>
                <p className="text-sm text-[#475569] mb-5">
                  Hemos registrado tu consulta y te responderemos a la brevedad a través del medio de contacto que indicaste.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-xs font-medium bg-[#0B1D3A] text-[#F4F7FB] cursor-pointer"
                >
                  Enviar otra consulta
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="contact-name" className="text-xs font-medium text-[#0B1D3A]">
                        Nombre completo
                      </label>
                      {formValues.name.trim().length > 0 && isValidPersonName(formValues.name) && (
                        <span className="text-[11px] text-[#1D4ED8]">Válido</span>
                      )}
                    </div>
                    <input
                      id="contact-name"
                      type="text"
                      value={formValues.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormValues((prev) => ({ ...prev, name: val }));
                        if (errors.name && isValidPersonName(val)) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      placeholder="Ej. Valeria Castro"
                      className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                        errors.name
                          ? 'border-[#991B1B]'
                          : 'border-[#C6D4E7] focus:border-[#1D4ED8]'
                      }`}
                    />
                    {errors.name && (
                      <p className="text-xs text-[#991B1B] mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="contact-info" className="text-xs font-medium text-[#0B1D3A]">
                        Teléfono o correo electrónico
                      </label>
                      {formValues.contactInfo.trim().length > 0 &&
                        isValidContactInfo(formValues.contactInfo) && (
                          <span className="text-[11px] text-[#1D4ED8]">Formato válido</span>
                        )}
                    </div>
                    <input
                      id="contact-info"
                      type="text"
                      value={formValues.contactInfo}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormValues((prev) => ({ ...prev, contactInfo: val }));
                        if (errors.contactInfo && isValidContactInfo(val)) {
                          setErrors((prev) => ({ ...prev, contactInfo: undefined }));
                        }
                      }}
                      placeholder="Ej. 8398-0291 o correo@ejemplo.com"
                      className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                        errors.contactInfo
                          ? 'border-[#991B1B]'
                          : 'border-[#C6D4E7] focus:border-[#1D4ED8]'
                      }`}
                    />
                    {errors.contactInfo && (
                      <p className="text-xs text-[#991B1B] mt-1">{errors.contactInfo}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-[#0B1D3A] mb-1.5"
                  >
                    Asunto
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={formValues.subject}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    placeholder="Ej. Recomendación entre Hawas Ice o Club de Nuit Iconic"
                    className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                      errors.subject
                        ? 'border-[#991B1B]'
                        : 'border-[#C6D4E7] focus:border-[#1D4ED8]'
                    }`}
                  />
                  {errors.subject && (
                    <p className="text-xs text-[#991B1B] mt-1">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#0B1D3A] mb-1.5"
                  >
                    Mensaje
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={formValues.message}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Cuéntanos si prefieres aromas frescos acuáticos, oud intenso o dulces de vainilla..."
                    className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border text-[#0B1D3A] focus:outline-none ${
                      errors.message
                        ? 'border-[#991B1B]'
                        : 'border-[#C6D4E7] focus:border-[#1D4ED8]'
                    }`}
                  />
                  {errors.message && (
                    <p className="text-xs text-[#991B1B] mt-1">{errors.message}</p>
                  )}
                </div>

                {submitError && (
                  <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] p-3">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0B1D3A] text-[#F4F7FB] text-sm font-medium hover:bg-[#163260] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#93C5FD]" aria-hidden="true" />
                  <span>{submitting ? 'Enviando consulta...' : 'Enviar mensaje'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

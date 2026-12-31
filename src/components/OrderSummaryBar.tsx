import { useState, type FormEvent, type MouseEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  KeyRound,
  Mail,
} from 'lucide-react';
import {
  GUMROAD_WEBSITE_URL,
  OWNER_EMAIL,
  WHATSAPP_DISPLAY,
} from '../constants/catalog';
import { buildWhatsAppUrl } from '../utils/formatters';
import { WhatsAppIcon } from './BrandMarks';

interface OrderSummaryBarProps {
  orderCode: string;
  priceLabel: string;
  whatsappMessage: string;
  whatsappOnly?: boolean;
  gumroadUrl?: string;
  licenseServiceType?: 'website-builder' | 'qr-generator';
  orderSummary?: string;
  orderDetails?: Record<string, string>;
  validationError: string | null;
  isLoggedIn: boolean;
  onRequireAuth: () => void;
  onRecordOrder: (
    actionType: 'payment' | 'whatsapp',
    whatsappUrl: string,
    extra?: { status?: 'Ödəniş gözlənilir' | 'Ödəniş təsdiqləndi' | 'WhatsApp-a göndərildi'; licenseKey?: string; paymentUrl?: string }
  ) => void;
  onPaymentVerified?: (info: { licenseKey: string; emailSent: boolean }) => void;
}

export function OrderSummaryBar({
  orderCode,
  priceLabel,
  whatsappMessage,
  whatsappOnly = false,
  gumroadUrl = GUMROAD_WEBSITE_URL,
  licenseServiceType,
  orderSummary = '',
  orderDetails = {},
  validationError,
  isLoggedIn,
  onRequireAuth,
  onRecordOrder,
  onPaymentVerified,
}: OrderSummaryBarProps) {
  const [copied, setCopied] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [readyAction, setReadyAction] = useState<'payment' | 'whatsapp' | null>(null);

  // License key verification state
  const [licenseKey, setLicenseKey] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyState, setVerifyState] = useState<'idle' | 'success' | 'error'>('idle');
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [emailSentAuto, setEmailSentAuto] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(whatsappMessage);
  const mailtoUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
    `vebex · Ödəniş təsdiqləndi (${orderCode})`
  )}&body=${encodeURIComponent(
    `${whatsappMessage}\n\nGumroad License Key: ${licenseKey.trim()}`
  )}`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(orderCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handlePaymentAnchorClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (validationError) {
      e.preventDefault();
      setLocalError(validationError);
      setReadyAction(null);
      return;
    }
    if (!isLoggedIn) {
      e.preventDefault();
      setLocalError(null);
      onRequireAuth();
      return;
    }
    setLocalError(null);
    onRecordOrder('payment', whatsappUrl, {
      status: verifyState === 'success' ? 'Ödəniş təsdiqləndi' : 'Ödəniş gözlənilir',
      paymentUrl: gumroadUrl,
    });
    setReadyAction('payment');
  };

  const handleWhatsAppPrepare = () => {
    if (validationError) {
      setLocalError(validationError);
      setReadyAction(null);
      return;
    }
    setLocalError(null);
    onRecordOrder('whatsapp', whatsappUrl, {
      status: 'WhatsApp-a göndərildi',
    });
    setReadyAction('whatsapp');
  };

  const handleVerifyLicense = async (e: FormEvent) => {
    e.preventDefault();
    if (!licenseServiceType) return;

    const trimmedKey = licenseKey.trim();
    if (!trimmedKey) {
      setVerifyState('error');
      setVerifyMessage('Ödəniş təsdiqlənmədi! Kod yanlışdır və ya artıq istifadə edilib.');
      return;
    }

    setVerifying(true);
    setVerifyState('idle');
    setVerifyMessage(null);

    try {
      const response = await fetch('/api/gumroad/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceType: licenseServiceType,
          licenseKey: trimmedKey,
          orderCode,
          summary: orderSummary,
          details: orderDetails,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        verified?: boolean;
        emailSent?: boolean;
        message?: string;
      };

      if (response.ok && data.verified === true) {
        setVerifyState('success');
        setVerifyMessage('Ödəniş uğurla təsdiqləndi!');
        setEmailSentAuto(Boolean(data.emailSent));
        onRecordOrder('payment', whatsappUrl, {
          status: 'Ödəniş təsdiqləndi',
          licenseKey: trimmedKey,
          paymentUrl: gumroadUrl,
        });
        onPaymentVerified?.({
          licenseKey: trimmedKey,
          emailSent: Boolean(data.emailSent),
        });
      } else {
        setVerifyState('error');
        setVerifyMessage('Ödəniş təsdiqlənmədi! Kod yanlışdır və ya artıq istifadə edilib.');
      }
    } catch {
      setVerifyState('error');
      setVerifyMessage('Ödəniş təsdiqlənmədi! Kod yanlışdır və ya artıq istifadə edilib.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#2A3248] bg-[#141720] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#23293A] pb-5">
        <div>
          <span className="block text-xs text-[#9BA3B8]">Sifariş kodu</span>
          <div className="mt-1 flex items-center gap-2.5">
            <span className="font-mono text-lg font-semibold tracking-wide text-[#22D3EE] tabular-nums">
              {orderCode}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#2C344A] bg-[#0E1016] px-2.5 py-1 text-xs font-medium text-[#D6DCEB] hover:border-[#22D3EE]/60 hover:text-white transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Kopyalandı
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Kopyala
                </>
              )}
            </button>
          </div>
        </div>

        <div className="sm:text-right">
          <span className="block text-xs text-[#9BA3B8]">Ümumi qiymət</span>
          <span className="mt-1 block font-display text-2xl font-bold text-white tabular-nums">
            {priceLabel}
          </span>
        </div>
      </div>

      {localError && (
        <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {localError}
        </div>
      )}

      <div className={`mt-5 grid gap-3 ${whatsappOnly ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {!whatsappOnly && (
          <a
            href={gumroadUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handlePaymentAnchorClick}
            className="vebex-primary-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold whitespace-nowrap"
          >
            <CreditCard className="h-4 w-4 shrink-0" />
            Ödəniş et
          </a>
        )}

        <button
          type="button"
          onClick={handleWhatsAppPrepare}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#22C55E]/40 bg-[#16A34A]/15 px-5 py-3.5 text-sm font-semibold text-[#86EFAC] hover:bg-[#16A34A]/25 hover:text-white transition-colors whitespace-nowrap"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0" />
          Sifarişi göndər
        </button>
      </div>

      {/* License Key verification panel shown immediately after clicking Ödəniş et */}
      {readyAction === 'payment' && (
        <div className="mt-5 rounded-xl border border-[#2A3752] bg-[#0E1016] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#1E2535] pb-4">
            <div className="text-sm text-[#E0F2FE]">
              <p className="font-semibold text-white">
                Ödəniş səhifəsi yeni tabda açıldı.
              </p>
              <p className="text-xs text-[#9BA3B8] mt-0.5">
                Gumroad ödənişindən sonra aldığınız unikal License Key kodunu aşağıya yazaraq təsdiqləyin.
              </p>
            </div>
            <a
              href={gumroadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2C364D] bg-[#161A24] px-3.5 py-2 text-xs font-medium text-[#67E8F9] hover:border-[#22D3EE]/60 transition-colors whitespace-nowrap shrink-0"
            >
              Ödəniş linkini yenidən aç
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {licenseServiceType && (
            <form onSubmit={handleVerifyLicense} className="space-y-3">
              <label
                htmlFor={`license-input-${orderCode}`}
                className="flex items-center gap-1.5 text-sm font-medium text-[#D6DCEB]"
              >
                <KeyRound className="h-4 w-4 text-[#22D3EE]" />
                Ödəniş kodunu daxil et
              </label>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  id={`license-input-${orderCode}`}
                  type="text"
                  value={licenseKey}
                  disabled={verifyState === 'success'}
                  onChange={(e) => {
                    setLicenseKey(e.target.value);
                    if (verifyState === 'error') {
                      setVerifyState('idle');
                      setVerifyMessage(null);
                    }
                  }}
                  placeholder="Məs: 3A9B2C1D-4E5F6789-01234567-89ABCDEF"
                  className="w-full rounded-lg border border-[#2A3142] bg-[#141720] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={verifying || verifyState === 'success'}
                  className="vebex-primary-btn inline-flex cursor-pointer items-center justify-center rounded-lg px-6 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {verifying ? 'Yoxlanılır...' : verifyState === 'success' ? 'Təsdiqləndi' : 'Təsdiqlə'}
                </button>
              </div>
            </form>
          )}

          {verifyState === 'success' && verifyMessage && (
            <div className="space-y-3 rounded-xl border border-emerald-500/45 bg-emerald-500/12 p-4">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{verifyMessage}</span>
              </div>
              <p className="text-xs text-emerald-100/85">
                {emailSentAuto
                  ? `Sifariş məlumatları avtomatik olaraq ${OWNER_EMAIL} ünvanına göndərildi.`
                  : licenseServiceType === 'qr-generator'
                    ? `QR kodunuz aktivləşdi və yükləməyə hazırdır. Sifariş məlumatlarını ${OWNER_EMAIL} ünvanına da göndərə bilərsiniz.`
                    : `Sifariş məlumatlarını dərhal ${OWNER_EMAIL} ünvanına göndərə bilərsiniz.`}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                {!emailSentAuto && (
                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Gmail-ə göndər
                  </a>
                )}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 transition-colors"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  WhatsApp-a göndər
                </a>
              </div>
            </div>
          )}

          {verifyState === 'error' && verifyMessage && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-500/12 p-4 text-sm text-rose-200">
              <AlertCircle className="mt-0.5 h-5 w-5 text-rose-400 shrink-0" />
              <span>{verifyMessage}</span>
            </div>
          )}
        </div>
      )}

      {readyAction === 'whatsapp' && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#22C55E]/35 bg-[#16A34A]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-[#DCFCE7]">
            <p className="font-semibold text-white">Mesajınız hazırdır ({WHATSAPP_DISPLAY}).</p>
            <p className="text-xs text-[#BBF7D0] mt-0.5">
              Aşağıdakı düyməyə basaraq WhatsApp söhbətini açın.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            WhatsApp-da aç
          </a>
        </div>
      )}

      <p className="mt-4 text-xs text-[#8D97AF]">
        WhatsApp nömrəsi: <span className="font-mono text-[#D6DCEB]">{WHATSAPP_DISPLAY}</span>
        {!whatsappOnly && !isLoggedIn && (
          <> · Ödəniş etmək üçün əvvəlcə sağ üst bölmədən hesab açmalı və ya giriş etməlisiniz.</>
        )}
      </p>
    </div>
  );
}

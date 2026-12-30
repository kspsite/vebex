import { useState } from 'react';
import { Check, Copy, CreditCard, ExternalLink } from 'lucide-react';
import { GUMROAD_PAYMENT_URL, WHATSAPP_DISPLAY } from '../constants/catalog';
import { buildWhatsAppUrl } from '../utils/formatters';
import { WhatsAppIcon } from './BrandMarks';

interface OrderSummaryBarProps {
  orderCode: string;
  priceLabel: string;
  whatsappMessage: string;
  whatsappOnly?: boolean;
  validationError: string | null;
  isLoggedIn: boolean;
  onRequireAuth: () => void;
  onRecordOrder: (actionType: 'payment' | 'whatsapp', whatsappUrl: string) => void;
}

export function OrderSummaryBar({
  orderCode,
  priceLabel,
  whatsappMessage,
  whatsappOnly = false,
  validationError,
  isLoggedIn,
  onRequireAuth,
  onRecordOrder,
}: OrderSummaryBarProps) {
  const [copied, setCopied] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [readyAction, setReadyAction] = useState<'payment' | 'whatsapp' | null>(null);

  const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(orderCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handlePaymentPrepare = () => {
    if (validationError) {
      setLocalError(validationError);
      setReadyAction(null);
      return;
    }
    setLocalError(null);
    if (!isLoggedIn) {
      onRequireAuth();
      return;
    }
    onRecordOrder('payment', whatsappUrl);
    setReadyAction('payment');
  };

  const handleWhatsAppPrepare = () => {
    if (validationError) {
      setLocalError(validationError);
      setReadyAction(null);
      return;
    }
    setLocalError(null);
    onRecordOrder('whatsapp', whatsappUrl);
    setReadyAction('whatsapp');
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
          <button
            type="button"
            onClick={handlePaymentPrepare}
            className="vebex-primary-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold whitespace-nowrap"
          >
            <CreditCard className="h-4 w-4 shrink-0" />
            Ödəniş et
          </button>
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

      {readyAction === 'payment' && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-[#E0F2FE]">
            <p className="font-semibold text-white">Sifariş profilinizdə qeydə alındı.</p>
            <p className="text-xs text-[#BAE6FD] mt-0.5">
              Ödənişi tamamlamaq üçün Gumroad səhifəsinə keçin.
            </p>
          </div>
          <a
            href={GUMROAD_PAYMENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="vebex-primary-btn inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Ödənişə davam et
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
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

import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import type { OrderRecord, UserAccount } from '../../types/vebex';
import { generateOrderCode } from '../../utils/formatters';
import { GumroadLogoMark } from '../BrandMarks';
import { OrderSummaryBar } from '../OrderSummaryBar';

interface OnlinePaymentFlowProps {
  currentUser: UserAccount | null;
  onRequireAuth: () => void;
  onSaveOrder: (order: OrderRecord) => void;
}

export function OnlinePaymentFlow({
  currentUser,
  onRequireAuth,
  onSaveOrder,
}: OnlinePaymentFlowProps) {
  const [step, setStep] = useState<'intro' | 'select-system' | 'whatsapp-notice'>('intro');
  const [orderCode] = useState(() => generateOrderCode());

  const whatsappMessage = useMemo(() => {
    return [
      `Salam, vebex! Onlayn ödəniş sistemi sifarişi:`,
      `Sifariş kodu: ${orderCode}`,
      `Seçilmiş sistem: Gumroad`,
      `Qiymət: 12 AZN (bütün saytlar üçün)`,
      currentUser ? `İstifadəçi: ${currentUser.fullName} (${currentUser.email})` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [orderCode, currentUser]);

  if (step === 'intro') {
    return (
      <div className="rounded-2xl border border-[#262C3D] bg-[#141720] p-8 sm:p-10">
        <div className="max-w-2xl">
          <span className="text-xs font-medium text-[#22D3EE]">03 · Onlayn ödəniş sistemi</span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
            Saytınızda onlayn ödənişləri qəbul edin
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#9BA3B8]">
            Bütün sayt növləri üçün onlayn ödəniş sisteminin qoşulması qiyməti{' '}
            <span className="font-semibold text-white tabular-nums">12 AZN</span> təşkil edir.
          </p>
          <button
            type="button"
            onClick={() => setStep('select-system')}
            className="vebex-primary-btn mt-8 inline-flex cursor-pointer items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold"
          >
            Sifariş et
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-8">
        <div className="mb-6 border-b border-[#222839] pb-4">
          <h3 className="font-display text-xl font-bold text-white">Sistem seçin</h3>
          <p className="mt-1 text-sm text-[#9BA3B8]">
            Davam etmək üçün aşağıdakı ödəniş sistemini seçin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStep('whatsapp-notice')}
          className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border p-5 text-left transition-all ${
            step === 'whatsapp-notice'
              ? 'border-[#FF90E8] bg-[#FF90E8]/10'
              : 'border-[#2B3246] bg-[#0E1016] hover:border-[#FF90E8]/70'
          }`}
        >
          <GumroadLogoMark />
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-sm font-semibold text-white tabular-nums">12 AZN</span>
            {step === 'whatsapp-notice' && <CheckCircle2 className="h-5 w-5 text-[#FF90E8]" />}
          </div>
        </button>

        {step === 'whatsapp-notice' && (
          <div className="mt-6 flex items-start gap-3.5 rounded-xl border border-amber-400/35 bg-amber-400/10 p-4 text-amber-100">
            <MessageCircle className="mt-0.5 h-5 w-5 text-amber-300 shrink-0" />
            <div>
              <p className="font-semibold text-white">
                Bu bölüm sayta yönləndirilə bilmir. WhatsApp-da davam edin.
              </p>
              <p className="mt-1 text-xs text-amber-100/80">
                Aşağıdakı “Sifarişi göndər” düyməsinə basaraq Gumroad inteqrasiyasını birbaşa WhatsApp üzərindən tamamlayın.
              </p>
            </div>
          </div>
        )}
      </section>

      {step === 'whatsapp-notice' && (
        <OrderSummaryBar
          orderCode={orderCode}
          priceLabel="12 AZN"
          whatsappMessage={whatsappMessage}
          whatsappOnly
          validationError={null}
          isLoggedIn={Boolean(currentUser)}
          onRequireAuth={onRequireAuth}
          onRecordOrder={(actionType, whatsappUrl) => {
            onSaveOrder({
              id: `ord_${Date.now()}`,
              orderCode,
              userId: currentUser?.id,
              serviceId: 'online-payment',
              serviceTitle: 'Onlayn ödəniş sistemi',
              summary: 'Gumroad inteqrasiyası',
              amount: 12,
              amountLabel: '12 AZN',
              actionType,
              status: 'WhatsApp-a göndərildi',
              createdAt: new Date().toISOString(),
              whatsappUrl,
              details: {
                Sistem: 'Gumroad',
                Qiymət: '12 AZN',
              },
            });
          }}
        />
      )}
    </div>
  );
}

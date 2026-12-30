import { useMemo, useState } from 'react';
import { CreditCard, MessageCircle } from 'lucide-react';
import type { OrderRecord, UserAccount } from '../../types/vebex';
import { generateOrderCode } from '../../utils/formatters';
import { OrderSummaryBar } from '../OrderSummaryBar';

interface ElectronicCardFlowProps {
  currentUser: UserAccount | null;
  onRequireAuth: () => void;
  onSaveOrder: (order: OrderRecord) => void;
}

export function ElectronicCardFlow({
  currentUser,
  onRequireAuth,
  onSaveOrder,
}: ElectronicCardFlowProps) {
  const [orderCode] = useState(() => generateOrderCode());
  const [note, setNote] = useState('');

  const whatsappMessage = useMemo(() => {
    return [
      `Salam, vebex! Elektron kart sifarişi:`,
      `Sifariş kodu: ${orderCode}`,
      note.trim() ? `Qeyd: ${note.trim()}` : '',
      currentUser ? `İstifadəçi: ${currentUser.fullName} (${currentUser.email})` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [orderCode, note, currentUser]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4 border-b border-[#222839] pb-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2E364C] bg-[#0E1016] text-[#22D3EE] shrink-0">
            <CreditCard className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-white">Elektron kart</h3>
            <p className="mt-1 text-sm text-[#9BA3B8]">
              Şəxsi və ya korporativ elektron kart müraciətləri birbaşa WhatsApp üzərindən qəbul olunur.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5 rounded-xl border border-amber-400/35 bg-amber-400/10 p-4 text-amber-100">
          <MessageCircle className="mt-0.5 h-5 w-5 text-amber-300 shrink-0" />
          <div>
            <p className="font-semibold text-white">
              Bu bölüm sayta yönləndirilə bilmir. WhatsApp-da davam edin.
            </p>
            <p className="mt-1 text-xs text-amber-100/80">
              İstəsəniz qısa qeyd əlavə edin və aşağıdakı “Sifarişi göndər” düyməsinə basaraq WhatsApp-da davam edin.
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="ec-note" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
            Qısa qeyd <span className="text-xs font-normal text-[#8D97AF]">(istəyə bağlı)</span>
          </label>
          <input
            id="ec-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Məs: Şirkət üçün NFC elektron kart"
            className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
          />
        </div>
      </section>

      <OrderSummaryBar
        orderCode={orderCode}
        priceLabel="WhatsApp təsdiqi"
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
            serviceId: 'electronic-card',
            serviceTitle: 'Elektron kart',
            summary: note.trim() || 'WhatsApp ilə müraciət',
            amount: null,
            amountLabel: 'WhatsApp təsdiqi',
            actionType,
            status: 'WhatsApp-a göndərildi',
            createdAt: new Date().toISOString(),
            whatsappUrl,
            details: {
              Qeyd: note.trim() || '-',
            },
          });
        }}
      />
    </div>
  );
}

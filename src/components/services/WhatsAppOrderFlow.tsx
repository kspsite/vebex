import { useMemo, useState } from 'react';
import type { OrderRecord, UserAccount } from '../../types/vebex';
import {
  formatAzPhone,
  generateOrderCode,
  isValidAzPhone,
  isValidEmail,
} from '../../utils/formatters';
import { OrderSummaryBar } from '../OrderSummaryBar';

interface WhatsAppOrderFlowProps {
  currentUser: UserAccount | null;
  onRequireAuth: () => void;
  onSaveOrder: (order: OrderRecord) => void;
}

export function WhatsAppOrderFlow({
  currentUser,
  onRequireAuth,
  onSaveOrder,
}: WhatsAppOrderFlowProps) {
  const [orderCode] = useState(() => generateOrderCode());
  const [siteName, setSiteName] = useState('');
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(currentUser?.email ?? '');

  const validationError = useMemo(() => {
    if (!siteName.trim()) return 'Saytın adını daxil edin.';
    if (!fullName.trim()) return 'Ad və soyadınızı daxil edin.';
    if (!isValidAzPhone(phone)) return 'Əlaqə nömrəsi XX-XXX-XX-XX formatında olmalıdır.';
    if (!isValidEmail(email)) return 'Düzgün Gmail ünvanı daxil edin.';
    return null;
  }, [siteName, fullName, phone, email]);

  const whatsappMessage = useMemo(() => {
    return [
      `Salam, vebex! WhatsApp ilə sifariş sistemi müraciəti:`,
      `Sifariş kodu: ${orderCode}`,
      `Saytın adı: ${siteName || '-'}`,
      `Ad Soyad: ${fullName || '-'}`,
      `Əlaqə nömrəsi: ${phone || '-'}`,
      `Gmail: ${email || '-'}`,
    ].join('\n');
  }, [orderCode, siteName, fullName, phone, email]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#222839] pb-4">
          <h3 className="font-display text-xl font-bold text-white">WhatsApp ilə sifariş</h3>
          <p className="mt-1 text-sm text-[#9BA3B8]">
            Saytınızın adını və əlaqə məlumatlarınızı yazaraq sifarişi davam etdirin.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="wa-site" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Saytın adı <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="wa-site"
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              placeholder="Məs: menimsaytim.com"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wa-name" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Ad və Soyad <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="wa-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Adınız və soyadınız"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wa-phone" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Əlaqə nömrəsi <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="wa-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(formatAzPhone(e.target.value))}
              placeholder="50-123-45-67"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#5F6980] tabular-nums focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wa-email" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Gmail <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="wa-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="numune@gmail.com"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <OrderSummaryBar
        orderCode={orderCode}
        priceLabel="WhatsApp təsdiqi"
        whatsappMessage={whatsappMessage}
        validationError={validationError}
        isLoggedIn={Boolean(currentUser)}
        onRequireAuth={onRequireAuth}
        onRecordOrder={(actionType, whatsappUrl) => {
          onSaveOrder({
            id: `ord_${Date.now()}`,
            orderCode,
            userId: currentUser?.id,
            serviceId: 'whatsapp-order',
            serviceTitle: 'WhatsApp ilə sifariş',
            summary: `${siteName} · ${fullName}`,
            amount: null,
            amountLabel: 'WhatsApp təsdiqi',
            actionType,
            status: actionType === 'payment' ? 'Ödəniş gözlənilir' : 'WhatsApp-a göndərildi',
            createdAt: new Date().toISOString(),
            whatsappUrl,
            details: {
              'Saytın adı': siteName,
              'Ad Soyad': fullName,
              'Əlaqə nömrəsi': phone,
              Gmail: email,
            },
          });
        }}
      />
    </div>
  );
}

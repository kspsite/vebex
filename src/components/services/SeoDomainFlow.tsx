import { useMemo, useState } from 'react';
import { Globe } from 'lucide-react';
import { DOMAIN_OPTIONS } from '../../constants/catalog';
import type { OrderRecord, UserAccount } from '../../types/vebex';
import {
  formatAzPhone,
  generateOrderCode,
  isValidAzPhone,
  isValidEmail,
  sanitizeDomainSlug,
} from '../../utils/formatters';
import { SpaceShipLogoMark } from '../BrandMarks';
import { OrderSummaryBar } from '../OrderSummaryBar';

interface SeoDomainFlowProps {
  currentUser: UserAccount | null;
  onRequireAuth: () => void;
  onSaveOrder: (order: OrderRecord) => void;
}

export function SeoDomainFlow({
  currentUser,
  onRequireAuth,
  onSaveOrder,
}: SeoDomainFlowProps) {
  const [orderCode] = useState(() => generateOrderCode());
  const [selectedExt, setSelectedExt] = useState<string>(DOMAIN_OPTIONS[0].ext);
  const [domainSlug, setDomainSlug] = useState('');
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(currentUser?.email ?? '');

  const currentDomain = useMemo(
    () => DOMAIN_OPTIONS.find((d) => d.ext === selectedExt) ?? DOMAIN_OPTIONS[0],
    [selectedExt]
  );

  const previewDomain = `${domainSlug.trim() || 'saytiniz'}${currentDomain.ext}`;

  const validationError = useMemo(() => {
    if (!domainSlug.trim()) return 'Sayt adını əlavə edin.';
    if (!fullName.trim()) return 'Ad və soyadınızı daxil edin.';
    if (!isValidAzPhone(phone)) return 'Əlaqə nömrəsi XX-XXX-XX-XX formatında olmalıdır.';
    if (!isValidEmail(email)) return 'Düzgün Gmail ünvanı daxil edin.';
    return null;
  }, [domainSlug, fullName, phone, email]);

  const whatsappMessage = useMemo(() => {
    return [
      `Salam, vebex! Google axtarış optimizasiyası və SpaceShip domen sifarişi:`,
      `Sifariş kodu: ${orderCode}`,
      `Domen: ${previewDomain}`,
      `İllik qiymət: ${currentDomain.annualPrice} AZN / il`,
      `---`,
      `Ad Soyad: ${fullName || '-'}`,
      `Əlaqə nömrəsi: ${phone || '-'}`,
      `Gmail: ${email || '-'}`,
    ].join('\n');
  }, [orderCode, previewDomain, currentDomain.annualPrice, fullName, phone, email]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#222839] pb-5">
          <SpaceShipLogoMark />
          <span className="text-xs text-[#9BA3B8]">
            İllik domen qeydiyyatı və axtarış optimizasiyası
          </span>
        </div>

        {/* Domain extension selector */}
        <div>
          <label className="mb-2.5 block text-sm font-medium text-[#D6DCEB]">
            Domen uzantısını seçin
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {DOMAIN_OPTIONS.map((opt) => {
              const active = selectedExt === opt.ext;
              return (
                <button
                  key={opt.ext}
                  type="button"
                  onClick={() => setSelectedExt(opt.ext)}
                  className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? 'border-[#3B82F6] bg-[#1E3A8A]/25 text-white'
                      : 'border-[#262C3D] bg-[#0E1016] text-[#CBD2E4] hover:border-[#3B82F6]/60'
                  }`}
                >
                  <span className="block font-display text-lg font-bold text-white">{opt.ext}</span>
                  <span className="mt-1 block font-mono text-xs font-semibold text-[#60A5FA] tabular-nums">
                    {opt.annualPrice} AZN / il
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#8D97AF]">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Site name input + live combined domain preview */}
        <div>
          <label htmlFor="seo-domain" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
            Sayt adı əlavə et <span className="text-[#22D3EE]">*</span>
          </label>
          <div className="flex items-stretch overflow-hidden rounded-xl border border-[#2A3142] bg-[#0E1016] focus-within:border-[#3B82F6]">
            <input
              id="seo-domain"
              type="text"
              value={domainSlug}
              onChange={(e) => setDomainSlug(sanitizeDomainSlug(e.target.value))}
              placeholder="menim-saytim"
              className="w-full bg-transparent px-4 py-3 font-mono text-sm text-white placeholder-[#5F6980] focus:outline-none"
            />
            <span className="flex items-center border-l border-[#23293A] bg-[#181D2B] px-4 font-mono text-sm font-semibold text-[#60A5FA] shrink-0">
              {currentDomain.ext}
            </span>
          </div>

          {/* Live sample preview */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#243252] bg-[#0B1224] px-5 py-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <Globe className="h-5 w-5 text-[#60A5FA] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[11px] text-[#8FA8D8]">Nümunə domen görünüşü</span>
                <span className="block truncate font-mono text-base sm:text-lg font-semibold text-white">
                  https://{previewDomain}
                </span>
              </div>
            </div>
            <span className="font-mono text-sm font-bold text-[#60A5FA] tabular-nums shrink-0">
              {currentDomain.annualPrice} AZN / il
            </span>
          </div>
        </div>

        {/* Contact info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#222839] pt-5">
          <div>
            <label htmlFor="seo-name" className="mb-1.5 block text-xs font-medium text-[#D6DCEB]">
              Ad Soyad <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="seo-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ad Soyad"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="seo-phone" className="mb-1.5 block text-xs font-medium text-[#D6DCEB]">
              Əlaqə nömrəsi <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="seo-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(formatAzPhone(e.target.value))}
              placeholder="50-123-45-67"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 font-mono text-sm text-white placeholder-[#5F6980] tabular-nums focus:border-[#22D3EE] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="seo-email" className="mb-1.5 block text-xs font-medium text-[#D6DCEB]">
              Gmail <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="seo-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="numune@gmail.com"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <OrderSummaryBar
        orderCode={orderCode}
        priceLabel={`${currentDomain.annualPrice} AZN / il`}
        whatsappMessage={whatsappMessage}
        validationError={validationError}
        isLoggedIn={Boolean(currentUser)}
        onRequireAuth={onRequireAuth}
        onRecordOrder={(actionType, whatsappUrl) => {
          onSaveOrder({
            id: `ord_${Date.now()}`,
            orderCode,
            userId: currentUser?.id,
            serviceId: 'seo-domain',
            serviceTitle: 'Google axtarış optimizasiyası',
            summary: `${previewDomain} (SpaceShip)`,
            amount: currentDomain.annualPrice,
            amountLabel: `${currentDomain.annualPrice} AZN / il`,
            actionType,
            status: actionType === 'payment' ? 'Ödəniş gözlənilir' : 'WhatsApp-a göndərildi',
            createdAt: new Date().toISOString(),
            whatsappUrl,
            details: {
              Domen: previewDomain,
              'İllik qiymət': `${currentDomain.annualPrice} AZN`,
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

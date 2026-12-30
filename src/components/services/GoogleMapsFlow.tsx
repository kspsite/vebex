import { useMemo, useState } from 'react';
import type { OrderRecord, UserAccount } from '../../types/vebex';
import {
  formatAzPhone,
  generateOrderCode,
  isValidAzPhone,
  isValidEmail,
} from '../../utils/formatters';
import { LeafletLocationPicker } from '../LeafletLocationPicker';
import { LogoUploader } from '../LogoUploader';
import { OrderSummaryBar } from '../OrderSummaryBar';

interface GoogleMapsFlowProps {
  currentUser: UserAccount | null;
  onRequireAuth: () => void;
  onSaveOrder: (order: OrderRecord) => void;
}

export function GoogleMapsFlow({
  currentUser,
  onRequireAuth,
  onSaveOrder,
}: GoogleMapsFlowProps) {
  const [orderCode] = useState(() => generateOrderCode());
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 40.4093,
    lng: 49.8671,
  });
  const [businessName, setBusinessName] = useState('');
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [logo, setLogo] = useState<{ name: string; size: number; dataUrl: string } | null>(null);

  const mapsLink = `https://maps.google.com/?q=${coords.lat},${coords.lng}`;

  const validationError = useMemo(() => {
    if (!businessName.trim()) return 'İşlətmə adını daxil edin.';
    if (!fullName.trim()) return 'Ad və soyadınızı daxil edin.';
    if (!isValidAzPhone(phone)) return 'Əlaqə nömrəsi XX-XXX-XX-XX formatında olmalıdır.';
    if (!isValidEmail(email)) return 'Düzgün Gmail ünvanı daxil edin.';
    if (!logo) return 'İşlətmə loqosunu yükləmək məcburidir.';
    return null;
  }, [businessName, fullName, phone, email, logo]);

  const whatsappMessage = useMemo(() => {
    return [
      `Salam, vebex! Google xəritəyə əlavə sifarişi:`,
      `Sifariş kodu: ${orderCode}`,
      `İşlətmə adı: ${businessName || '-'}`,
      `Konum (koordinat): ${coords.lat}, ${coords.lng}`,
      `Google Xəritə linki: ${mapsLink}`,
      `Loqo: ${logo?.name ?? '-'}`,
      `---`,
      `Ad Soyad: ${fullName || '-'}`,
      `Əlaqə nömrəsi: ${phone || '-'}`,
      `Gmail: ${email || '-'}`,
    ].join('\n');
  }, [orderCode, businessName, coords, mapsLink, logo, fullName, phone, email]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#222839] pb-4">
          <h3 className="font-display text-xl font-bold text-white">
            Xəritədə öz işlətmənizin konumunu qeyd edin
          </h3>
          <p className="mt-1 text-sm text-[#9BA3B8]">
            Xəritəni hərəkət etdirin, biznesinizin yerləşdiyi nöqtəyə klikləyin və ya marker işarəsini sürüşdürün.
          </p>
        </div>

        <LeafletLocationPicker lat={coords.lat} lng={coords.lng} onChange={setCoords} />
      </section>

      <section className="rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#222839] pb-4">
          <h3 className="font-display text-xl font-bold text-white">İşlətmə və əlaqə məlumatları</h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="gm-biz" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              İşlətmə adı <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="gm-biz"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Məs: Nizami Kafe"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="gm-name" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Ad və Soyad <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="gm-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Adınız və soyadınız"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="gm-phone" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Əlaqə nömrəsi <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="gm-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(formatAzPhone(e.target.value))}
              placeholder="50-123-45-67"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#5F6980] tabular-nums focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="gm-email" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Gmail <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="gm-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="numune@gmail.com"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>
        </div>

        <LogoUploader
          label="İşlətmə loqosu"
          required
          fileName={logo?.name ?? null}
          fileSize={logo?.size ?? null}
          previewUrl={logo?.dataUrl ?? null}
          onFileSelected={setLogo}
          onClear={() => setLogo(null)}
        />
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
            serviceId: 'google-maps',
            serviceTitle: 'Google xəritəyə əlavə',
            summary: `${businessName} · ${coords.lat}, ${coords.lng}`,
            amount: null,
            amountLabel: 'WhatsApp təsdiqi',
            actionType,
            status: actionType === 'payment' ? 'Ödəniş gözlənilir' : 'WhatsApp-a göndərildi',
            createdAt: new Date().toISOString(),
            whatsappUrl,
            details: {
              'İşlətmə adı': businessName,
              Koordinatlar: `${coords.lat}, ${coords.lng}`,
              Loqo: logo?.name ?? '-',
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

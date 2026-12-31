import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Lock } from 'lucide-react';
import { GUMROAD_QR_URL, QR_SHAPES } from '../../constants/catalog';
import type { OrderRecord, QrShapeId, UserAccount } from '../../types/vebex';
import {
  formatAzPhone,
  formatHexInput,
  generateOrderCode,
  isValidAzPhone,
  isValidEmail,
  isValidHex,
} from '../../utils/formatters';
import { renderQrPreviewThumbnail, renderQrToCanvas } from '../../utils/qrRenderer';
import { LogoUploader } from '../LogoUploader';
import { OrderSummaryBar } from '../OrderSummaryBar';

function ShapeThumbnail({
  shape,
  selected,
  onSelect,
  label,
}: {
  shape: QrShapeId;
  selected: boolean;
  onSelect: () => void;
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current) {
      renderQrPreviewThumbnail(canvasRef.current, shape, '#111827');
    }
  }, [shape]);

  return (
    <button
      type="button"
      onClick={onSelect}
      title={label}
      aria-label={label}
      className={`group flex cursor-pointer items-center justify-center rounded-xl border-2 bg-white p-1.5 transition-all ${
        selected
          ? 'border-[#22D3EE] ring-2 ring-[#22D3EE]/35 scale-[1.03]'
          : 'border-transparent hover:border-[#60A5FA]/70'
      }`}
    >
      <canvas ref={canvasRef} className="h-12 w-12 rounded-md" />
    </button>
  );
}

interface QrCodeFlowProps {
  currentUser: UserAccount | null;
  onRequireAuth: () => void;
  onSaveOrder: (order: OrderRecord) => void;
}

export function QrCodeFlow({ currentUser, onRequireAuth, onSaveOrder }: QrCodeFlowProps) {
  const [orderCode] = useState(() => generateOrderCode());
  const [siteUrl, setSiteUrl] = useState('');
  const [qrColor, setQrColor] = useState('#111827');
  const [hexDraft, setHexDraft] = useState('#111827');
  const [shape, setShape] = useState<QrShapeId>('square');
  const [withLogo, setWithLogo] = useState(false);
  const [logo, setLogo] = useState<{ name: string; size: number; dataUrl: string } | null>(null);

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [isPaid, setIsPaid] = useState(false);

  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const price = withLogo ? 6 : 4;
  const shapeObj = useMemo(() => QR_SHAPES.find((s) => s.id === shape) ?? QR_SHAPES[0], [shape]);

  useEffect(() => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    void renderQrToCanvas(canvas, {
      text: siteUrl || 'https://vebex.az',
      color: isValidHex(qrColor) ? qrColor : '#111827',
      shape,
      logoDataUrl: withLogo ? logo?.dataUrl ?? null : null,
      size: isPaid ? 640 : 320,
      blurPreview: !isPaid,
    });
  }, [siteUrl, qrColor, shape, withLogo, logo, isPaid]);

  const handleDownloadQr = () => {
    if (!isPaid) return;
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `vebex-qr-${orderCode.replace('#', '')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const validationError = useMemo(() => {
    if (!siteUrl.trim()) return 'QR kod üçün sayt adı və ya link daxil edin.';
    if (withLogo && !logo) return 'Loqolu QR kod seçmisiniz — zəhmət olmasa 1 şəkil əlavə edin.';
    if (!fullName.trim()) return 'Ad və soyadınızı daxil edin.';
    if (!isValidAzPhone(phone)) return 'Əlaqə nömrəsi XX-XXX-XX-XX formatında olmalıdır.';
    if (!isValidEmail(email)) return 'Düzgün Gmail ünvanı daxil edin.';
    return null;
  }, [siteUrl, withLogo, logo, fullName, phone, email]);

  const whatsappMessage = useMemo(() => {
    return [
      `Salam, vebex! Yeni QR kod sifarişi:`,
      `Sifariş kodu: ${orderCode}`,
      `Sayt adı / Link: ${siteUrl || '-'}`,
      `QR kod rəngi: ${qrColor}`,
      `QR kod forması: ${shapeObj.label}`,
      `Loqolu: ${withLogo ? `Bəli (${logo?.name ?? '-'})` : 'Xeyr'}`,
      `Qiymət: ${price} AZN`,
      `---`,
      `Ad Soyad: ${fullName || '-'}`,
      `Əlaqə nömrəsi: ${phone || '-'}`,
      `Gmail: ${email || '-'}`,
    ].join('\n');
  }, [orderCode, siteUrl, qrColor, shapeObj.label, withLogo, logo, price, fullName, phone, email]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Controls */}
        <section className="lg:col-span-7 rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-7 space-y-6">
          <div className="border-b border-[#222839] pb-4">
            <h3 className="font-display text-xl font-bold text-white">QR kod parametrləri</h3>
            <p className="mt-1 text-sm text-[#9BA3B8]">
              Standart QR kod <span className="text-white font-semibold tabular-nums">4 AZN</span>, loqolu QR kod <span className="text-white font-semibold tabular-nums">6 AZN</span> (+2 AZN).
            </p>
          </div>

          <div>
            <label htmlFor="qr-site" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Sayt adı və ya link <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="qr-site"
              type="text"
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="menimsaytim.com və ya https://..."
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          {/* Color picker */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#D6DCEB]">
              QR kodun rəngi
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="relative h-10 w-12 cursor-pointer overflow-hidden rounded-lg border border-[#2E364A] shrink-0">
                <input
                  type="color"
                  value={isValidHex(qrColor) ? qrColor : '#111827'}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    setQrColor(next);
                    setHexDraft(next);
                  }}
                  className="absolute -inset-2 h-16 w-16 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
              <input
                type="text"
                value={hexDraft}
                maxLength={7}
                onChange={(e) => {
                  const formatted = formatHexInput(e.target.value);
                  setHexDraft(formatted);
                  if (isValidHex(formatted)) setQrColor(formatted);
                }}
                onBlur={() => setHexDraft(qrColor)}
                className="w-32 rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 font-mono text-sm text-white uppercase focus:border-[#22D3EE] focus:outline-none"
              />
              <div className="flex items-center gap-1.5">
                {['#111827', '#1D4ED8', '#6D28D9', '#0891B2', '#BE123C', '#047857'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setQrColor(preset);
                      setHexDraft(preset);
                    }}
                    className={`h-7 w-7 cursor-pointer rounded-md border transition-transform hover:scale-105 ${
                      qrColor.toUpperCase() === preset ? 'border-white ring-2 ring-[#22D3EE]/50' : 'border-white/15'
                    }`}
                    style={{ backgroundColor: preset }}
                    aria-label={`Rəng ${preset}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* All 22 QR Shapes matching uploaded screenshot */}
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label className="text-sm font-medium text-[#D6DCEB]">QR kod forması</label>
              <span className="text-xs text-[#9BA3B8]">{shapeObj.label}</span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2 rounded-xl border border-[#222839] bg-[#0E1016] p-3">
              {QR_SHAPES.map((item) => (
                <ShapeThumbnail
                  key={item.id}
                  shape={item.id}
                  label={item.label}
                  selected={shape === item.id}
                  onSelect={() => setShape(item.id)}
                />
              ))}
            </div>
          </div>

          {/* Optional Logo Toggle (+2 AZN) */}
          <div className="rounded-xl border border-[#262C3D] bg-[#0E1016] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-white">QR koda loqo əlavə et</h4>
                <p className="mt-0.5 text-xs text-[#9BA3B8]">
                  Maksimum 1 şəkil · Əlavə <span className="text-[#22D3EE] font-semibold tabular-nums">+2 AZN</span> (cəmi 6 AZN)
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#141720] p-1 border border-[#23293A]">
                <button
                  type="button"
                  onClick={() => {
                    setWithLogo(false);
                    setLogo(null);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    !withLogo ? 'bg-[#262E44] text-white' : 'text-[#9BA3B8] hover:text-white'
                  }`}
                >
                  Loqosuz (4 AZN)
                </button>
                <button
                  type="button"
                  onClick={() => setWithLogo(true)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    withLogo ? 'bg-[#22D3EE]/20 text-[#67E8F9]' : 'text-[#9BA3B8] hover:text-white'
                  }`}
                >
                  Loqolu (6 AZN)
                </button>
              </div>
            </div>

            {withLogo && (
              <div className="mt-4">
                <LogoUploader
                  label="QR mərkəzi üçün loqo şəkli (max 1 şəkil)"
                  required
                  fileName={logo?.name ?? null}
                  fileSize={logo?.size ?? null}
                  previewUrl={logo?.dataUrl ?? null}
                  onFileSelected={setLogo}
                  onClear={() => setLogo(null)}
                />
              </div>
            )}
          </div>

          {/* Contact */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#222839] pt-5">
            <div>
              <label htmlFor="qr-name" className="mb-1.5 block text-xs font-medium text-[#D6DCEB]">
                Ad Soyad <span className="text-[#22D3EE]">*</span>
              </label>
              <input
                id="qr-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ad Soyad"
                className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="qr-phone" className="mb-1.5 block text-xs font-medium text-[#D6DCEB]">
                Əlaqə nömrəsi <span className="text-[#22D3EE]">*</span>
              </label>
              <input
                id="qr-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(formatAzPhone(e.target.value))}
                placeholder="50-123-45-67"
                className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 font-mono text-sm text-white placeholder-[#5F6980] tabular-nums focus:border-[#22D3EE] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="qr-email" className="mb-1.5 block text-xs font-medium text-[#D6DCEB]">
                Gmail <span className="text-[#22D3EE]">*</span>
              </label>
              <input
                id="qr-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="numune@gmail.com"
                className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3 py-2 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Live QR Preview (blurred until license verified) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-[#262C3D] bg-[#141720] p-6 text-center">
          <span className="text-xs text-[#9BA3B8]">
            {isPaid ? 'Hazır QR kod (ödəniş təsdiqləndi)' : 'Önizləmə (ödənişdən sonra açılacaq)'}
          </span>
          <div
            onContextMenu={(e) => {
              if (!isPaid) e.preventDefault();
            }}
            className="relative mx-auto mt-4 flex max-w-[300px] items-center justify-center overflow-hidden rounded-2xl bg-white p-4 shadow-lg select-none"
          >
            <canvas
              ref={qrCanvasRef}
              className={`h-auto w-full max-w-[268px] transition-all duration-300 ${
                isPaid ? '' : 'blur-[3px] pointer-events-none select-none'
              }`}
            />
            {!isPaid && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0E1016]/55 px-4 text-center backdrop-blur-[2px]">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0E1016]/85 text-[#22D3EE]">
                  <Lock className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-white">
                  Önizləmə bulanıqdır
                </p>
                <p className="mt-1 text-xs text-[#D6DCEB]">
                  Ödənişi təsdiqlədikdən sonra QR kod aydın açılacaq və yükləyə biləcəksiniz.
                </p>
              </div>
            )}
          </div>
          <p className="mt-4 truncate font-mono text-xs text-[#9BA3B8]">
            {siteUrl.trim() || 'https://vebex.az'}
          </p>
          <p className="mt-1 text-xs text-[#CBD2E4]">
            {shapeObj.label} · {withLogo ? 'Loqolu (6 AZN)' : 'Standart (4 AZN)'}
          </p>
          <button
            type="button"
            disabled={!isPaid}
            onClick={handleDownloadQr}
            className={`mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors ${
              isPaid
                ? 'vebex-primary-btn cursor-pointer'
                : 'cursor-not-allowed border border-[#2A3142] bg-[#0E1016] text-[#6B7489]'
            }`}
          >
            {isPaid ? <Download className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            {isPaid ? 'QR kodu PNG yüklə' : 'Ödənişdən sonra yüklə'}
          </button>
        </aside>
      </div>

      <OrderSummaryBar
        orderCode={orderCode}
        priceLabel={`${price} AZN`}
        whatsappMessage={whatsappMessage}
        gumroadUrl={GUMROAD_QR_URL}
        licenseServiceType="qr-generator"
        orderSummary={`${siteUrl} · ${shapeObj.label} · ${withLogo ? 'Loqolu' : 'Loqosuz'}`}
        orderDetails={{
          'Sayt / Link': siteUrl,
          Rəng: qrColor,
          Forma: shapeObj.label,
          Loqolu: withLogo ? 'Bəli' : 'Xeyr',
          'Ad Soyad': fullName,
          'Əlaqə nömrəsi': phone,
          Gmail: email,
        }}
        validationError={validationError}
        isLoggedIn={Boolean(currentUser)}
        onRequireAuth={onRequireAuth}
        onPaymentVerified={() => setIsPaid(true)}
        onRecordOrder={(actionType, whatsappUrl, extra) => {
          onSaveOrder({
            id: `ord_${Date.now()}`,
            orderCode,
            userId: currentUser?.id,
            serviceId: 'qr-generator',
            serviceTitle: 'QR kod yaradıcı',
            summary: `${siteUrl} · ${shapeObj.label} · ${withLogo ? 'Loqolu' : 'Loqosuz'}`,
            amount: price,
            amountLabel: `${price} AZN`,
            actionType,
            status:
              extra?.status ??
              (actionType === 'payment' ? 'Ödəniş gözlənilir' : 'WhatsApp-a göndərildi'),
            createdAt: new Date().toISOString(),
            whatsappUrl,
            paymentUrl: extra?.paymentUrl ?? GUMROAD_QR_URL,
            licenseKey: extra?.licenseKey,
            details: {
              'Sayt / Link': siteUrl,
              Rəng: qrColor,
              Forma: shapeObj.label,
              Loqolu: withLogo ? 'Bəli' : 'Xeyr',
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

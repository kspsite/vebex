import { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  BUSINESS_FONTS,
  DEFAULT_COLOR_PALETTE_STARTERS,
  GUMROAD_WEBSITE_URL,
  WEBSITE_TYPES,
} from '../../constants/catalog';
import type { OrderRecord, UserAccount } from '../../types/vebex';
import {
  formatAzPhone,
  generateOrderCode,
  isValidAzPhone,
  isValidEmail,
  sanitizeSiteName,
} from '../../utils/formatters';
import { ColorProgressivePicker } from '../ColorProgressivePicker';
import { LogoUploader } from '../LogoUploader';
import { OrderSummaryBar } from '../OrderSummaryBar';

interface WebsiteBuilderFlowProps {
  currentUser: UserAccount | null;
  onRequireAuth: () => void;
  onSaveOrder: (order: OrderRecord) => void;
}

export function WebsiteBuilderFlow({
  currentUser,
  onRequireAuth,
  onSaveOrder,
}: WebsiteBuilderFlowProps) {
  const [started, setStarted] = useState(false);
  const [orderCode] = useState(() => generateOrderCode());

  // Section 1: Sayt məlumatları
  const [siteType, setSiteType] = useState<string>(WEBSITE_TYPES[0]);
  const [customSiteType, setCustomSiteType] = useState('');
  const [siteName, setSiteName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [selectedFont, setSelectedFont] = useState<string>(BUSINESS_FONTS[0].name);
  const [colors, setColors] = useState<string[]>([...DEFAULT_COLOR_PALETTE_STARTERS]);
  const [colorCount, setColorCount] = useState<number>(0);
  const [logo, setLogo] = useState<{ name: string; size: number; dataUrl: string } | null>(null);

  // Section 2: İstifadəçi məlumatları
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [whatsapp, setWhatsapp] = useState('');

  const activeFont = useMemo(
    () => BUSINESS_FONTS.find((f) => f.name === selectedFont) ?? BUSINESS_FONTS[0],
    [selectedFont]
  );

  const selectedColors = useMemo(
    () => colors.slice(0, Math.min(4, Math.max(0, colorCount))),
    [colors, colorCount]
  );

  const resolvedType = siteType === 'Digər' ? customSiteType.trim() : siteType;

  const handleSelectColor = (index: number, hex: string) => {
    setColors((prev) => {
      const next = [...prev];
      next[index] = hex;
      return next;
    });
    if (index >= colorCount && colorCount < 4) {
      setColorCount(index + 1);
    }
  };

  const handleRemoveColor = (index: number) => {
    if (colorCount <= 1) return;
    setColors((prev) => {
      const next = [...prev];
      next.splice(index, 1);
      next.push(DEFAULT_COLOR_PALETTE_STARTERS[index % 4]);
      return next;
    });
    setColorCount((prev) => Math.max(1, prev - 1));
  };

  const validationError = useMemo(() => {
    if (siteType === 'Digər' && !customSiteType.trim()) {
      return 'Digər seçildiyi üçün saytınızın növünü qeyd edin.';
    }
    if (!siteName.trim()) return 'Saytınız üçün ad daxil edin (yalnız ingilis hərfləri və -).';
    if (!businessName.trim()) return 'İşlətmə adını daxil etmək məcburidir.';
    if (selectedColors.length === 0) return 'Ən azı 1 əsas rəng seçin.';
    if (!logo) return 'Sayt loqosunu yükləmək məcburidir.';
    if (!fullName.trim()) return 'Ad və soyadınızı daxil edin.';
    if (!isValidAzPhone(phone)) return 'Əlaqə nömrəsi XX-XXX-XX-XX formatında olmalıdır.';
    if (!isValidEmail(email)) return 'Düzgün Gmail ünvanı daxil edin.';
    if (!isValidAzPhone(whatsapp)) return 'WhatsApp nömrəsi XX-XXX-XX-XX formatında olmalıdır.';
    return null;
  }, [siteType, customSiteType, siteName, businessName, selectedColors, logo, fullName, phone, email, whatsapp]);

  const whatsappMessage = useMemo(() => {
    return [
      `Salam, vebex! Yeni Sayt yaradıcı sifarişi:`,
      `Sifariş kodu: ${orderCode}`,
      `Sayt növü: ${resolvedType || '-'}`,
      `Sayt adı: ${siteName || '-'}`,
      `İşlətmə adı: ${businessName || '-'}`,
      `Yazı tipi: ${selectedFont}`,
      `Əsas rənglər: ${selectedColors.length ? selectedColors.join(', ') : '-'}`,
      `Loqo: ${logo ? logo.name : 'Əlavə edilməyib'}`,
      `Qiymət: 10 AZN`,
      `---`,
      `Ad Soyad: ${fullName || '-'}`,
      `Əlaqə nömrəsi: ${phone || '-'}`,
      `Gmail: ${email || '-'}`,
      `WhatsApp: ${whatsapp || '-'}`,
    ].join('\n');
  }, [orderCode, resolvedType, siteName, businessName, selectedFont, selectedColors, logo, fullName, phone, email, whatsapp]);

  if (!started) {
    return (
      <div className="rounded-2xl border border-[#262C3D] bg-[#141720] p-8 sm:p-10">
        <div className="max-w-2xl">
          <span className="text-xs font-medium text-[#22D3EE]">01 · Sayt yaradıcı</span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
            Biznesiniz üçün fərdi veb-sayt hazırlayın
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#9BA3B8]">
            21 fərqli sayt növündən birini seçin, işlətmə adınızı, yazı tipinizi, rəng palitranızı və loqonuzu müəyyən edin. Bütün sayt növləri üçün vahid qiymət <span className="font-semibold text-white tabular-nums">10 AZN</span>.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-[#222839] pt-6 text-sm text-[#CBD2E4]">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#22D3EE] shrink-0" />
              <span>Mobil uyğun dizayn</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#22D3EE] shrink-0" />
              <span>4 rəngə qədər fərdi palitra</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#22D3EE] shrink-0" />
              <span>Vahid qiymət: 10 AZN</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStarted(true)}
            className="vebex-primary-btn mt-8 inline-flex cursor-pointer items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold"
          >
            Sayt yaradıcı üçün müraciət et
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Section 1: Sayt məlumatları */}
      <section className="rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-8">
        <div className="mb-6 border-b border-[#222839] pb-4">
          <h3 className="font-display text-xl font-bold text-white">Sayt məlumatları</h3>
          <p className="mt-1 text-sm text-[#9BA3B8]">
            Saytınızın növü, adı, rəngləri, yazı tipi və loqosunu qeyd edin.
          </p>
        </div>

        <div className="space-y-7">
          {/* Site type — NO numbers */}
          <div>
            <label className="mb-2.5 block text-sm font-medium text-[#D6DCEB]">
              Sayt növü <span className="text-[#22D3EE]">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {WEBSITE_TYPES.map((type) => {
                const active = siteType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSiteType(type)}
                    className={`cursor-pointer rounded-lg border px-3 py-2.5 text-left text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#22D3EE] bg-[#22D3EE]/12 text-white'
                        : 'border-[#262C3D] bg-[#0E1016] text-[#B3BCD0] hover:border-[#39435E] hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            {siteType === 'Digər' && (
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs text-[#9BA3B8]">
                  <label htmlFor="custom-site-type">Saytınızın növünü qeyd edin</label>
                  <span className="font-mono tabular-nums">{customSiteType.length}/50</span>
                </div>
                <input
                  id="custom-site-type"
                  type="text"
                  maxLength={50}
                  value={customSiteType}
                  onChange={(e) => setCustomSiteType(e.target.value.slice(0, 50))}
                  placeholder="Məs: Fitnes klubu və məşq proqramı saytı"
                  className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Site name (slug) */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="site-name" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
                Saytınıza ad qeyd edin <span className="text-[#22D3EE]">*</span>
              </label>
              <input
                id="site-name"
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(sanitizeSiteName(e.target.value))}
                placeholder="menim-saytim"
                className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-[#8D97AF]">
                Yalnız ingilis əlifbası və “-” istifadə edilə bilər. Boşluq avtomatik “-” olur, rəqəm və digər simvollar əlavə edilmir.
              </p>
            </div>

            {/* Business Name (mandatory) */}
            <div>
              <label htmlFor="business-name" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
                İşlətmə adı <span className="text-[#22D3EE]">*</span>
              </label>
              <input
                id="business-name"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Məs: Qızıl Çay Evi"
                style={{ fontFamily: activeFont.family }}
                className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-base text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-[#8D97AF]">
                Seçdiyiniz yazı tipi dərhal işlətmə adına tətbiq olunur.
              </p>
            </div>
          </div>

          {/* Font selector (optional) + live business name preview */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#D6DCEB]">
              Yazı tipi <span className="text-xs font-normal text-[#8D97AF]">(istəyə bağlı)</span>
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {BUSINESS_FONTS.map((font) => {
                const active = selectedFont === font.name;
                return (
                  <button
                    key={font.name}
                    type="button"
                    onClick={() => setSelectedFont(font.name)}
                    className={`cursor-pointer rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#22D3EE] bg-[#22D3EE]/12 text-white'
                        : 'border-[#262C3D] bg-[#0E1016] text-[#CBD2E4] hover:border-[#39435E]'
                    }`}
                  >
                    <span
                      className="block truncate text-sm font-semibold"
                      style={{ fontFamily: font.family }}
                    >
                      {font.name}
                    </span>
                    <span className="block text-[11px] text-[#8D97AF]">{font.category}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl border border-[#262C3D] bg-[#0E1016] px-5 py-4">
              <span className="block text-xs text-[#8D97AF]">İşlətmə adının görünüşü · {selectedFont}</span>
              <p
                className="mt-1 text-2xl sm:text-3xl font-bold text-white break-words"
                style={{ fontFamily: activeFont.family }}
              >
                {businessName.trim() || 'İşlətmə adınız burada görünəcək'}
              </p>
            </div>
          </div>

          {/* Progressive 1->4 color picker */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#D6DCEB]">
              Saytınızın əsas rənglərini seçin <span className="text-[#22D3EE]">*</span>
            </label>
            <ColorProgressivePicker
              colors={colors}
              selectedCount={colorCount}
              onSelectColor={handleSelectColor}
              onRemoveColor={handleRemoveColor}
            />
          </div>

          {/* Mandatory Logo Upload */}
          <LogoUploader
            label="Sayt loqosu əlavə edin"
            required
            fileName={logo?.name ?? null}
            fileSize={logo?.size ?? null}
            previewUrl={logo?.dataUrl ?? null}
            onFileSelected={setLogo}
            onClear={() => setLogo(null)}
          />
        </div>
      </section>

      {/* Section 2: İstifadəçi məlumatları */}
      <section className="rounded-2xl border border-[#262C3D] bg-[#141720] p-6 sm:p-8">
        <div className="mb-6 border-b border-[#222839] pb-4">
          <h3 className="font-display text-xl font-bold text-white">İstifadəçi məlumatları</h3>
          <p className="mt-1 text-sm text-[#9BA3B8]">
            Sifarişinizin təsdiqi və sizinlə əlaqə üçün aşağıdakı məlumatları doldurun.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="wb-fullname" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Ad və Soyad <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="wb-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Adınız və soyadınız"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wb-phone" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Əlaqə nömrəsi <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="wb-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(formatAzPhone(e.target.value))}
              placeholder="50-123-45-67"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#5F6980] tabular-nums focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wb-email" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              Gmail <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="wb-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="numune@gmail.com"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wb-whatsapp" className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
              WhatsApp nömrəsi <span className="text-[#22D3EE]">*</span>
            </label>
            <input
              id="wb-whatsapp"
              type="tel"
              inputMode="numeric"
              value={whatsapp}
              onChange={(e) => setWhatsapp(formatAzPhone(e.target.value))}
              placeholder="55-123-45-67"
              className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#5F6980] tabular-nums focus:border-[#22D3EE] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <OrderSummaryBar
        orderCode={orderCode}
        priceLabel="10 AZN"
        whatsappMessage={whatsappMessage}
        gumroadUrl={GUMROAD_WEBSITE_URL}
        licenseServiceType="website-builder"
        orderSummary={`${resolvedType} · ${siteName} · ${businessName}`}
        orderDetails={{
          'Sayt növü': resolvedType,
          'Sayt adı': siteName,
          'İşlətmə adı': businessName,
          'Yazı tipi': selectedFont,
          'Əsas rənglər': selectedColors.join(', '),
          Loqo: logo?.name ?? '-',
          'Ad Soyad': fullName,
          'Əlaqə nömrəsi': phone,
          Gmail: email,
          WhatsApp: whatsapp,
        }}
        validationError={validationError}
        isLoggedIn={Boolean(currentUser)}
        onRequireAuth={onRequireAuth}
        onRecordOrder={(actionType, whatsappUrl, extra) => {
          onSaveOrder({
            id: `ord_${Date.now()}`,
            orderCode,
            userId: currentUser?.id,
            serviceId: 'website-builder',
            serviceTitle: 'Sayt yaradıcı',
            summary: `${resolvedType} · ${siteName} · ${businessName}`,
            amount: 10,
            amountLabel: '10 AZN',
            actionType,
            status:
              extra?.status ??
              (actionType === 'payment' ? 'Ödəniş gözlənilir' : 'WhatsApp-a göndərildi'),
            createdAt: new Date().toISOString(),
            whatsappUrl,
            paymentUrl: extra?.paymentUrl ?? GUMROAD_WEBSITE_URL,
            licenseKey: extra?.licenseKey,
            details: {
              'Sayt növü': resolvedType,
              'Sayt adı': siteName,
              'İşlətmə adı': businessName,
              'Yazı tipi': selectedFont,
              'Əsas rənglər': selectedColors.join(', '),
              Loqo: logo?.name ?? '-',
              'Ad Soyad': fullName,
              'Əlaqə nömrəsi': phone,
              Gmail: email,
              WhatsApp: whatsapp,
            },
          });
        }}
      />
    </div>
  );
}

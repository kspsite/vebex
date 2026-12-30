import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CreditCard,
  Globe,
  Laptop,
  MapPin,
  QrCode,
  Search,
} from 'lucide-react';
import {
  SERVICES,
  VEBEX_LOGO_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER_RAW,
} from './constants/catalog';
import type { OrderRecord, ServiceId, UserAccount } from './types/vebex';
import {
  getCurrentUser,
  getUserOrders,
  logoutUser,
  saveOrder,
} from './utils/storage';
import { AuthProfileModal } from './components/AuthProfileModal';
import { VebexBrandMark, WhatsAppIcon } from './components/BrandMarks';
import { Navbar } from './components/Navbar';
import { ElectronicCardFlow } from './components/services/ElectronicCardFlow';
import { GoogleMapsFlow } from './components/services/GoogleMapsFlow';
import { OnlinePaymentFlow } from './components/services/OnlinePaymentFlow';
import { QrCodeFlow } from './components/services/QrCodeFlow';
import { SeoDomainFlow } from './components/services/SeoDomainFlow';
import { WebsiteBuilderFlow } from './components/services/WebsiteBuilderFlow';
import { WhatsAppOrderFlow } from './components/services/WhatsAppOrderFlow';

function ServiceIcon({ id, className = 'h-5 w-5' }: { id: ServiceId; className?: string }) {
  switch (id) {
    case 'website-builder':
      return <Laptop className={className} />;
    case 'qr-generator':
      return <QrCode className={className} />;
    case 'online-payment':
      return <CreditCard className={className} />;
    case 'google-maps':
      return <MapPin className={className} />;
    case 'electronic-card':
      return <Globe className={className} />;
    case 'whatsapp-order':
      return <WhatsAppIcon className={className} />;
    case 'seo-domain':
      return <Search className={className} />;
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => getCurrentUser());
  const [activeService, setActiveService] = useState<ServiceId | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null);
  const [userOrders, setUserOrders] = useState<OrderRecord[]>([]);

  const refreshOrders = useCallback((user: UserAccount | null) => {
    if (!user) {
      setUserOrders([]);
      return;
    }
    setUserOrders(getUserOrders(user.id));
  }, []);

  useEffect(() => {
    refreshOrders(currentUser);
  }, [currentUser, refreshOrders]);

  const activeServiceMeta = useMemo(
    () => SERVICES.find((s) => s.id === activeService) ?? null,
    [activeService]
  );

  const handleSelectService = (id: ServiceId) => {
    setActiveService(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackHome = () => {
    setActiveService(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId: string) => {
    if (activeService) {
      setActiveService(null);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenAuthForPayment = () => {
    setAuthPromptReason('Ödəniş etmək üçün əvvəlcə hesab yaradın və ya mövcud hesabınıza giriş edin.');
    setIsProfileOpen(true);
  };

  const handleOpenProfile = () => {
    setAuthPromptReason(null);
    setIsProfileOpen(true);
  };

  const handleSaveOrder = (order: OrderRecord) => {
    saveOrder(order);
    if (currentUser) {
      refreshOrders(currentUser);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E1016] text-[#F1F3F8]">
      <Navbar
        currentUser={currentUser}
        onLogoClick={handleBackHome}
        onOpenProfile={handleOpenProfile}
        onNavigateSection={handleNavigateSection}
      />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        {!activeService ? (
          <>
            {/* Focused Editorial Hero matching uploaded vebex identity */}
            <section className="grid grid-cols-1 items-center gap-10 pb-16 lg:grid-cols-12 lg:pb-20 border-b border-[#1E2433]">
              <div className="lg:col-span-7">
                <p className="text-sm font-medium text-[#22D3EE]">
                  Qlobal sayt yaradıcı platforma
                </p>
                <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] [text-wrap:balance]">
                  Rəqəmsal biznesinizi{' '}
                  <span className="vebex-gradient-text">vebex</span> ilə sürətli qurun
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#9BA3B8] sm:text-lg">
                  Veb-saytdan QR koda, onlayn ödənişdən domen qeydiyyatı və Google xəritə inteqrasiyasına qədər bütün xidmətlər bir platformada.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('xidmetler')}
                    className="vebex-primary-btn cursor-pointer rounded-xl px-6 py-3.5 text-sm font-semibold whitespace-nowrap"
                  >
                    Xidmətlərə bax
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectService('website-builder')}
                    className="cursor-pointer rounded-xl border border-[#2C344A] bg-[#141720] px-6 py-3.5 text-sm font-semibold text-white hover:border-[#22D3EE]/60 transition-colors whitespace-nowrap"
                  >
                    Sayt sifariş et · 10 AZN
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[360px] overflow-hidden rounded-3xl border border-[#23293A] bg-[#12141B] p-6">
                  <img
                    src={VEBEX_LOGO_URL}
                    alt="vebex loqosu"
                    referrerPolicy="no-referrer"
                    className="mx-auto aspect-square w-full rounded-2xl object-cover"
                  />
                </div>
              </div>
            </section>

            {/* Primary Services Section (Xidmətlərimiz) */}
            <section id="xidmetler" className="scroll-mt-20 pt-16 sm:pt-20">
              <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Xidmətlərimiz
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-[#9BA3B8] sm:text-base">
                    Ehtiyacınız olan xidməti seçin və sifarişinizi bir neçə dəqiqəyə tamamlayın.
                  </p>
                </div>
                <span className="text-xs text-[#8D97AF] tabular-nums">
                  7 əsas xidmət
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {SERVICES.map((service, idx) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => handleSelectService(service.id)}
                    className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-all ${
                      idx === 0
                        ? 'md:col-span-2 lg:col-span-2 border-[#2F3B5C] bg-[#151A26] hover:border-[#22D3EE]/70'
                        : 'border-[#23293A] bg-[#141720] hover:border-[#22D3EE]/60 hover:bg-[#181C27]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2B3347] bg-[#0E1016] text-[#22D3EE] transition-colors group-hover:border-[#22D3EE]/50">
                          <ServiceIcon id={service.id} className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xs text-[#7D879F] tabular-nums">
                          {service.index}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-xl font-bold text-white">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#9BA3B8]">
                        {service.shortDesc}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#202636] pt-4">
                      <span className="font-mono text-sm font-semibold text-[#D6DCEB] tabular-nums">
                        {service.priceLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-[#22D3EE] transition-transform group-hover:translate-x-0.5">
                        Seç
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Transparent Price Summary Table */}
            <section id="qiymetler" className="scroll-mt-20 pt-20">
              <div className="mb-8">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Şəffaf qiymətlər
                </h2>
                <p className="mt-2 text-sm text-[#9BA3B8]">
                  Əsas xidmətlər və illik domen tarifləri.
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#23293A] bg-[#141720]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#222839] text-xs text-[#8D97AF]">
                      <th className="px-6 py-4 font-medium">Xidmət</th>
                      <th className="px-6 py-4 font-medium">Qısa qeyd</th>
                      <th className="px-6 py-4 font-medium text-right">Qiymət</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E2433]">
                    <tr className="hover:bg-[#191D2A]/70 transition-colors">
                      <td className="px-6 py-4 font-medium text-white">Sayt yaradıcı</td>
                      <td className="px-6 py-4 text-[#9BA3B8]">Bütün 21 sayt növü üçün</td>
                      <td className="px-6 py-4 text-right font-mono font-semibold text-white tabular-nums">10 AZN</td>
                    </tr>
                    <tr className="hover:bg-[#191D2A]/70 transition-colors">
                      <td className="px-6 py-4 font-medium text-white">QR kod yaradıcı</td>
                      <td className="px-6 py-4 text-[#9BA3B8]">Standart / Loqolu (+2 AZN)</td>
                      <td className="px-6 py-4 text-right font-mono font-semibold text-white tabular-nums">4 AZN / 6 AZN</td>
                    </tr>
                    <tr className="hover:bg-[#191D2A]/70 transition-colors">
                      <td className="px-6 py-4 font-medium text-white">Onlayn ödəniş sistemi</td>
                      <td className="px-6 py-4 text-[#9BA3B8]">Gumroad inteqrasiyası (bütün saytlar)</td>
                      <td className="px-6 py-4 text-right font-mono font-semibold text-white tabular-nums">12 AZN</td>
                    </tr>
                    <tr className="hover:bg-[#191D2A]/70 transition-colors">
                      <td className="px-6 py-4 font-medium text-white">SpaceShip domenlər</td>
                      <td className="px-6 py-4 text-[#9BA3B8]">.xyz 25 · .org 30 · .net 35 · .com/.online 40 · .ai 180</td>
                      <td className="px-6 py-4 text-right font-mono font-semibold text-white tabular-nums">25 – 180 AZN / il</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <div>
            <button
              type="button"
              onClick={handleBackHome}
              className="mb-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#9BA3B8] hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Xidmətlərə qayıt
            </button>

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#1E2433] pb-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2B3347] bg-[#141720] text-[#22D3EE]">
                  <ServiceIcon id={activeService} className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-mono text-xs text-[#8D97AF] tabular-nums">
                    {activeServiceMeta?.index}
                  </span>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {activeServiceMeta?.title}
                  </h1>
                </div>
              </div>

              <span className="font-mono text-sm font-semibold text-[#22D3EE] tabular-nums">
                {activeServiceMeta?.priceLabel}
              </span>
            </div>

            {activeService === 'website-builder' && (
              <WebsiteBuilderFlow
                currentUser={currentUser}
                onRequireAuth={handleOpenAuthForPayment}
                onSaveOrder={handleSaveOrder}
              />
            )}
            {activeService === 'qr-generator' && (
              <QrCodeFlow
                currentUser={currentUser}
                onRequireAuth={handleOpenAuthForPayment}
                onSaveOrder={handleSaveOrder}
              />
            )}
            {activeService === 'online-payment' && (
              <OnlinePaymentFlow
                currentUser={currentUser}
                onRequireAuth={handleOpenAuthForPayment}
                onSaveOrder={handleSaveOrder}
              />
            )}
            {activeService === 'google-maps' && (
              <GoogleMapsFlow
                currentUser={currentUser}
                onRequireAuth={handleOpenAuthForPayment}
                onSaveOrder={handleSaveOrder}
              />
            )}
            {activeService === 'electronic-card' && (
              <ElectronicCardFlow
                currentUser={currentUser}
                onRequireAuth={handleOpenAuthForPayment}
                onSaveOrder={handleSaveOrder}
              />
            )}
            {activeService === 'whatsapp-order' && (
              <WhatsAppOrderFlow
                currentUser={currentUser}
                onRequireAuth={handleOpenAuthForPayment}
                onSaveOrder={handleSaveOrder}
              />
            )}
            {activeService === 'seo-domain' && (
              <SeoDomainFlow
                currentUser={currentUser}
                onRequireAuth={handleOpenAuthForPayment}
                onSaveOrder={handleSaveOrder}
              />
            )}
          </div>
        )}
      </main>

      <footer id="elaqe" className="border-t border-[#1E2433] bg-[#0B0D12]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <VebexBrandMark />
            <p className="mt-2 text-xs text-[#8D97AF]">
              Qlobal sayt yaradıcı və rəqəmsal xidmətlər platforması.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER_RAW}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono text-[#86EFAC] hover:text-white transition-colors tabular-nums"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp: {WHATSAPP_DISPLAY}
            </a>
            <span className="text-xs text-[#6B7489]">© {new Date().getFullYear()} vebex</span>
          </div>
        </div>
      </footer>

      <AuthProfileModal
        isOpen={isProfileOpen}
        onClose={() => {
          setIsProfileOpen(false);
          setAuthPromptReason(null);
        }}
        currentUser={currentUser}
        orders={userOrders}
        authPromptReason={authPromptReason}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          setAuthPromptReason(null);
          refreshOrders(user);
        }}
        onLogout={() => {
          logoutUser();
          setCurrentUser(null);
          setUserOrders([]);
        }}
      />
    </div>
  );
}

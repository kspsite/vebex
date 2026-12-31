import { useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, LogOut, User, X } from 'lucide-react';
import { GUMROAD_PAYMENT_URL } from '../constants/catalog';
import type { OrderRecord, UserAccount } from '../types/vebex';
import { loginUser, registerUser } from '../utils/storage';
import { WhatsAppIcon } from './BrandMarks';

interface AuthProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  orders: OrderRecord[];
  authPromptReason?: string | null;
  onAuthSuccess: (user: UserAccount) => void;
  onLogout: () => void;
}

export function AuthProfileModal({
  isOpen,
  onClose,
  currentUser,
  orders,
  authPromptReason,
  onAuthSuccess,
  onLogout,
}: AuthProfileModalProps) {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('register');
  const [profileTab, setProfileTab] = useState<'orders' | 'payments'>('orders');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const paymentOrders = orders.filter((o) => o.actionType === 'payment');

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (authTab === 'register') {
        const res = await registerUser({ firstName, lastName, email, password });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
        onAuthSuccess(res.user);
      } else {
        const res = await loginUser({ email, password });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        setEmail('');
        setPassword('');
        onAuthSuccess(res.user);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={currentUser ? 'Profil və sifarişlər' : 'Hesab yarat və ya giriş et'}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#283044] bg-[#141720]">
        <div className="flex items-center justify-between border-b border-[#23293A] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="font-display text-lg font-semibold text-white">
              {currentUser ? 'İstifadəçi profili' : 'vebex hesab'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#9BA3B8] hover:bg-[#1E2433] hover:text-white transition-colors"
            aria-label="Bağla"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          {!currentUser ? (
            <div>
              {authPromptReason && (
                <div className="mb-5 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-4 py-3 text-sm text-[#CFFAFE]">
                  {authPromptReason}
                </div>
              )}

              <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-[#0E1016] p-1 border border-[#222736]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setError(null);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    authTab === 'register'
                      ? 'bg-[#22283A] text-white'
                      : 'text-[#9BA3B8] hover:text-white'
                  }`}
                >
                  Hesab yarat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setError(null);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    authTab === 'login'
                      ? 'bg-[#22283A] text-white'
                      : 'text-[#9BA3B8] hover:text-white'
                  }`}
                >
                  Giriş et
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {authTab === 'register' && (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
                          Ad
                        </label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Məs: Əli"
                          className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
                          Soyad
                        </label>
                        <input
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Məs: Məmmədov"
                          className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
                        />
                      </div>
                    </div>
                    {(firstName.trim() || lastName.trim()) && (
                      <p className="text-xs text-[#9BA3B8]">
                        Hesab adı:{' '}
                        <span className="font-semibold text-white">
                          {[firstName.trim(), lastName.trim()].filter(Boolean).join(' ')}
                        </span>
                      </p>
                    )}
                  </>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
                    Gmail
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="numune@gmail.com"
                    className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
                    Şifrə
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ən azı 6 simvol"
                    className="w-full rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2.5 text-sm text-white placeholder-[#5F6980] focus:border-[#22D3EE] focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="vebex-primary-btn w-full cursor-pointer rounded-lg px-4 py-3 text-sm font-semibold disabled:opacity-60"
                >
                  {submitting
                    ? 'Yoxlanılır...'
                    : authTab === 'register'
                      ? 'Hesab yarat'
                      : 'Giriş et'}
                </button>
              </form>

              <p className="mt-4 text-xs text-[#808AA3]">
                Hesab məlumatlarınız və sifariş tarixçəniz bu brauzerin yerli yaddaşında saxlanılır.
              </p>
            </div>
          ) : (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#23293A] pb-5">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {currentUser.fullName}
                  </h3>
                  <p className="mt-0.5 text-sm text-[#9BA3B8]">{currentUser.email}</p>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#2A3142] bg-[#0E1016] px-3.5 py-2 text-xs font-medium text-[#D6DCEB] hover:border-rose-500/50 hover:text-rose-200 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Çıxış et
                </button>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-[#0E1016] p-1 border border-[#222736]">
                <button
                  type="button"
                  onClick={() => setProfileTab('orders')}
                  className={`cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    profileTab === 'orders'
                      ? 'bg-[#22283A] text-white'
                      : 'text-[#9BA3B8] hover:text-white'
                  }`}
                >
                  Sifarişlər ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setProfileTab('payments')}
                  className={`cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    profileTab === 'payments'
                      ? 'bg-[#22283A] text-white'
                      : 'text-[#9BA3B8] hover:text-white'
                  }`}
                >
                  Ödənişlər ({paymentOrders.length})
                </button>
              </div>

              {(() => {
                const list = profileTab === 'orders' ? orders : paymentOrders;
                if (list.length === 0) {
                  return (
                    <div className="rounded-xl border border-[#23293A] bg-[#0E1016] px-5 py-10 text-center">
                      <p className="text-sm text-[#9BA3B8]">
                        {profileTab === 'orders'
                          ? 'Hələ heç bir sifarişiniz yoxdur.'
                          : 'Hələ heç bir ödəniş əməliyyatınız yoxdur.'}
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-3">
                    {list.map((order) => (
                      <div
                        key={`${order.id}-${order.actionType}`}
                        className="rounded-xl border border-[#262C3D] bg-[#0E1016] p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-[#9BA3B8]">
                              <span className="font-mono font-semibold text-[#22D3EE] tabular-nums">
                                {order.orderCode}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(order.orderCode)}
                                className="cursor-pointer inline-flex items-center gap-1 text-[#9BA3B8] hover:text-white"
                                aria-label="Sifariş kodunu kopyala"
                              >
                                {copiedCode === order.orderCode ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {new Date(order.createdAt).toLocaleDateString('az-AZ')}
                              </span>
                            </div>
                            <h4 className="mt-1 font-display text-sm font-semibold text-white">
                              {order.serviceTitle}
                            </h4>
                            <p className="mt-0.5 text-xs text-[#9BA3B8]">{order.summary}</p>
                          </div>
                          <div className="text-right">
                            <span className="block font-mono text-sm font-semibold text-white tabular-nums">
                              {order.amountLabel}
                            </span>
                            <span
                              className={`block mt-0.5 text-xs ${
                                order.status === 'Ödəniş təsdiqləndi'
                                  ? 'text-emerald-400 font-medium'
                                  : 'text-[#A78BFA]'
                              }`}
                            >
                              {order.status}
                            </span>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#1E2332] pt-3">
                          <a
                            href={order.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4ADE80] hover:underline"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                            WhatsApp-da aç
                          </a>
                          {order.actionType === 'payment' && (
                            <a
                              href={order.paymentUrl || GUMROAD_PAYMENT_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#22D3EE] hover:underline"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Ödəniş linkinə keç
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

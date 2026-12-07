import React, { useMemo, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Banknote,
  Smartphone,
  Building2,
  CreditCard,
  Receipt,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import {
  BIKE_ASPECT,
  EGYPT_GOVERNORATES,
  formatEgp,
  FREE_SHIPPING_EGP,
  getBikeSpriteStyle,
  getWheelSpriteStyle,
} from '../pliko/data';
import { PlikoCartItem } from './ShopOverlay';

type PaymentMethodId = 'cod' | 'wallet' | 'instapay' | 'card' | 'fawry_valu';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  items: PlikoCartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onBrowseShop: () => void;
}

interface CompletedOrder {
  orderNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  eta: string;
  paymentLabel: string;
  paymentRef?: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  items: PlikoCartItem[];
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onBrowseShop,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // Shipping form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState(EGYPT_GOVERNORATES[0].name);
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState('');

  // Local Egyptian payment options
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cod');
  const [walletProvider, setWalletProvider] = useState('فودافون كاش');
  const [walletNumber, setWalletNumber] = useState('');
  const [instapayHandle, setInstapayHandle] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installmentPlan, setInstallmentPlan] = useState<'fawry' | 'valu6' | 'valu12' | 'valu24'>(
    'valu12'
  );

  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.priceEgp * i.quantity, 0),
    [items]
  );

  const discount = promoApplied === 'PLIKO10' ? Math.round(subtotal * 0.1) : 0;
  const govObj =
    EGYPT_GOVERNORATES.find((g) => g.name === governorate) ?? EGYPT_GOVERNORATES[0];
  const shipping =
    subtotal === 0
      ? 0
      : subtotal - discount >= FREE_SHIPPING_EGP
        ? 0
        : govObj.shippingEgp;
  const total = Math.max(0, subtotal - discount + shipping);
  const remainingForFree = Math.max(0, FREE_SHIPPING_EGP - (subtotal - discount));

  const detectedCardNetwork = useMemo(() => {
    const clean = cardNumber.replace(/\s+/g, '');
    if (clean.startsWith('5078')) return 'بطاقة ميزة المصرية (Meeza)';
    if (clean.startsWith('4')) return 'فيزا (Visa)';
    if (clean.startsWith('5') || clean.startsWith('2')) return 'ماستركارد (Mastercard)';
    return 'ميزة / فيزا / ماستركارد';
  }, [cardNumber]);

  if (!open) return null;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'PLIKO10' || code === 'بليكو10') {
      setPromoApplied('PLIKO10');
      setPromoError('');
    } else {
      setPromoError('الكود غير صحيح. جرّب الكود: PLIKO10 لخصم ١٠٪');
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (fullName.trim().length < 3) {
      setFormError('يُرجى إدخال الاسم الكامل بشكل صحيح.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setFormError('يُرجى إدخال رقم هاتف مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015 (١١ رقماً).');
      return;
    }
    if (address.trim().length < 6) {
      setFormError('يُرجى إدخال عنوان التوصيل التفصيلي.');
      return;
    }

    let paymentLabel = 'الدفع عند الاستلام (نقدي أو بالبطاقة مع المندوب)';
    let paymentRef: string | undefined;

    if (paymentMethod === 'wallet') {
      const cleanWallet = walletNumber.replace(/\s+/g, '');
      if (!/^01[0125]\d{8}$/.test(cleanWallet)) {
        setFormError('يُرجى إدخال رقم المحفظة الإلكترونية المكون من ١١ رقماً.');
        return;
      }
      paymentLabel = `محفظة إلكترونية (${walletProvider})`;
      paymentRef = `WLT-${Math.floor(100000 + Math.random() * 900000)}`;
    } else if (paymentMethod === 'instapay') {
      if (instapayHandle.trim().length < 3) {
        setFormError('يُرجى كتابة عنوان حساب إنستا باي أو رقم العملية.');
        return;
      }
      paymentLabel = 'تحويل لحظي عبر إنستا باي (InstaPay)';
      paymentRef = `IPN-${Math.floor(1000000 + Math.random() * 8999999)}`;
    } else if (paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      if (cleanCard.length < 16 || cardExpiry.trim().length < 4 || cardCvv.trim().length < 3) {
        setFormError('يُرجى استكمال بيانات البطاقة البنكية أو بطاقة ميزة بشكل صحيح.');
        return;
      }
      paymentLabel = `${detectedCardNetwork} تنتهي بـ ${cleanCard.slice(-4)}`;
      paymentRef = `AUTH-${Math.floor(100000 + Math.random() * 900000)}`;
    } else if (paymentMethod === 'fawry_valu') {
      if (installmentPlan === 'fawry') {
        paymentLabel = 'فوري باي (Fawry Pay) — كود دفع مرجعي';
        paymentRef = `789${Math.floor(1000000 + Math.random() * 8999999)}`;
      } else if (installmentPlan === 'valu6') {
        paymentLabel = `تقسيط فاليو / سهولة ٦ أشهر بدون فوائد (${formatEgp(Math.ceil(total / 6))} / شهرياً)`;
        paymentRef = `VALU-${Math.floor(100000 + Math.random() * 900000)}`;
      } else if (installmentPlan === 'valu12') {
        paymentLabel = `تقسيط فاليو ١٢ شهراً (${formatEgp(Math.ceil((total * 1.06) / 12))} / شهرياً)`;
        paymentRef = `VALU-${Math.floor(100000 + Math.random() * 900000)}`;
      } else {
        paymentLabel = `تقسيط فاليو ٢٤ شهراً (${formatEgp(Math.ceil((total * 1.14) / 24))} / شهرياً)`;
        paymentRef = `VALU-${Math.floor(100000 + Math.random() * 900000)}`;
      }
    }

    setCompletedOrder({
      orderNumber: `PLK-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: fullName.trim(),
      phone: cleanPhone,
      governorate,
      eta: govObj.eta,
      paymentLabel,
      paymentRef,
      subtotal,
      discount,
      shipping,
      total,
      items: [...items],
    });
    onClearCart();
    setStep('confirmed');
  };

  const resetAndClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setCompletedOrder(null);
    }
    onClose();
  };

  const paymentOptions: {
    id: PaymentMethodId;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'cod',
      title: 'الدفع عند الاستلام',
      subtitle: 'ادفع نقداً أو بالفيزا عند استلام الدراجة أو القطع',
      icon: <Banknote size={18} />,
    },
    {
      id: 'wallet',
      title: 'فودافون كاش والمحافظ الإلكترونية',
      subtitle: 'Vodafone / Orange / Etisalat / WE Pay',
      icon: <Smartphone size={18} />,
    },
    {
      id: 'instapay',
      title: 'إنستا باي (InstaPay)',
      subtitle: 'تحويل بنكي لحظي بالجنيه المصري بدون مصاريف',
      icon: <Building2 size={18} />,
    },
    {
      id: 'card',
      title: 'بطاقة ميزة / فيزا / ماستركارد',
      subtitle: 'يدعم جميع البطاقات البنكية المصرية والمحلية',
      icon: <CreditCard size={18} />,
    },
    {
      id: 'fawry_valu',
      title: 'فوري باي أو تقسيط فاليو / سهولة',
      subtitle: 'قسط دراجتك حتى ٢٤ شهراً بالجنيه المصري أو ادفع عبر فوري',
      icon: <Receipt size={18} />,
    },
  ];

  return (
    <div
      dir="rtl"
      data-overlay="true"
      className="fixed inset-0 z-50 flex justify-end bg-[#0E1426]/45"
      role="dialog"
      aria-modal="true"
      aria-label="حقيبة التسوق والدفع"
    >
      <div className="flex-1" onClick={resetAndClose} />

      <aside className="flex h-full w-full max-w-xl flex-col bg-[#EFF1F4] text-[#0E1426] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFE3EC] bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFE3EC] text-[#0E1426] hover:bg-[#0E1426] hover:text-white cursor-pointer"
                aria-label="العودة للحقيبة"
              >
                <ArrowRight size={16} />
              </button>
            )}
            <h3 className="font-ruqaa text-2xl text-[#0E1426]">
              {step === 'cart' && 'حقيبة التسوق'}
              {step === 'checkout' && 'إتمام الطلب والدفع (ج.م)'}
              {step === 'confirmed' && 'تم تأكيد طلبك'}
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFE3EC] text-[#0E1426] hover:bg-[#0E1426] hover:text-white cursor-pointer"
            aria-label="إغلاق"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="pliko-scroll flex-1 overflow-y-auto px-6 py-5">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#DFE3EC] bg-white text-[#0E1426]">
                    <ShoppingBag size={24} />
                  </div>
                  <p className="font-ruqaa text-2xl text-[#0E1426]">الحقيبة فارغة حالياً</p>
                  <p className="font-numeric mt-2 max-w-xs text-xs leading-relaxed text-[#5B6070]">
                    اضغط على زر «+» لإضافة دراجتك المخصّصة مباشرة أو تصفح المتجر لاختيار العجلات والإكسسوارات.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBrowseShop();
                    }}
                    className="mt-6 rounded-full bg-[var(--accent)] px-6 py-2.5 font-ruqaa text-lg text-white hover:opacity-90 cursor-pointer"
                  >
                    تصفح متجر بليكو مصر
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Free Shipping Bar */}
                  <div className="rounded-xl border border-[#DFE3EC] bg-white p-4">
                    <div className="font-numeric mb-2 text-xs text-[#0E1426]">
                      {remainingForFree === 0
                        ? 'مبروك! طلبك مؤهّل للشحن المجاني والتركيب حتى باب المنزل في مصر.'
                        : `أضف منتجات بقيمة ${formatEgp(remainingForFree)} للحصول على شحن مجاني.`}
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E7EE]">
                      <div
                        className="h-full bg-[var(--accent)] transition-all duration-300"
                        style={{
                          width: `${Math.min(100, ((subtotal - discount) / FREE_SHIPPING_EGP) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.key}
                        className="flex gap-3.5 rounded-xl border border-[#DFE3EC] bg-white p-3.5"
                      >
                        <div
                          className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg p-1.5"
                          style={{ backgroundColor: item.bikePanelBg ?? '#F4F6F9' }}
                        >
                          {item.kind === 'bike' && item.bikeCell !== undefined && (
                            <div
                              className="w-full bg-no-repeat"
                              style={{
                                aspectRatio: `${BIKE_ASPECT}`,
                                ...getBikeSpriteStyle(item.bikeCell),
                              }}
                            />
                          )}
                          {item.kind === 'wheel' && item.wheelBox && (
                            <div
                              className="h-full aspect-square bg-no-repeat"
                              style={getWheelSpriteStyle(item.wheelBox)}
                            />
                          )}
                          {item.kind === 'accessory' && item.image && (
                            <img
                              src={item.image}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full rounded object-cover"
                            />
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-ruqaa text-lg leading-snug text-[#0E1426]">
                                {item.title}
                              </div>
                              <div className="font-numeric text-[11px] text-[#5B6070]">
                                {item.subtitle}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              className="p-1 text-[#8A90A0] hover:text-[#0E1426] cursor-pointer"
                              aria-label="إزالة"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-[#DFE3EC] bg-[#EFF1F4]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                className="flex h-7 w-7 items-center justify-center text-[#0E1426] cursor-pointer"
                                aria-label="تقليل"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="font-numeric w-7 text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                className="flex h-7 w-7 items-center justify-center text-[#0E1426] cursor-pointer"
                                aria-label="زيادة"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                            <div className="font-numeric text-sm font-bold text-[#0E1426]">
                              {formatEgp(item.priceEgp * item.quantity)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Promo Code */}
                  <div className="rounded-xl border border-[#DFE3EC] bg-white p-4 space-y-2">
                    <label className="font-numeric block text-xs text-[#5B6070]">
                      كود الخصم (جرّب <span className="font-bold text-[#0E1426]">PLIKO10</span> لخصم ١٠٪)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="أدخل كود الخصم"
                        className="font-numeric h-10 flex-1 rounded-lg border border-[#DFE3EC] bg-[#EFF1F4] px-3 text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="rounded-lg bg-[#0E1426] px-4 font-numeric text-xs font-semibold text-white hover:opacity-90 cursor-pointer whitespace-nowrap"
                      >
                        تطبيق
                      </button>
                    </div>
                    {promoApplied && (
                      <div className="font-numeric text-xs font-medium text-[var(--accent)]">
                        تم تطبيق خصم ١٠٪ ({formatEgp(discount)}) بنجاح.
                      </div>
                    )}
                    {promoError && (
                      <div className="font-numeric text-xs text-red-600">{promoError}</div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="pliko-checkout-form" onSubmit={handleSubmitOrder} className="space-y-5">
              {/* Customer Shipping Details */}
              <div className="rounded-xl border border-[#DFE3EC] bg-white p-5 space-y-3.5">
                <h4 className="font-ruqaa text-xl text-[#0E1426]">بيانات التوصيل في مصر</h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="font-numeric mb-1 block text-xs text-[#5B6070]">
                      الاسم الكامل
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: كريم سامح عبد الله"
                      className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-numeric mb-1 block text-xs text-[#5B6070]">
                      رقم الموبايل المصري
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-left text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="font-numeric mb-1 block text-xs text-[#5B6070]">
                      المحافظة
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g.name} value={g.name}>
                          {g.name} ({g.eta})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-numeric mb-1 block text-xs text-[#5B6070]">
                      العنوان التفصيلي
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="المنطقة، الشارع، رقم العمارة"
                      className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-2.5">
                <h4 className="font-ruqaa text-xl text-[#0E1426]">
                  اختر طريقة الدفع بالعملة المحلية (ج.م)
                </h4>

                {paymentOptions.map((opt) => {
                  const active = paymentMethod === opt.id;
                  return (
                    <div
                      key={opt.id}
                      className={`rounded-xl border transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-white shadow-sm'
                          : 'border-[#DFE3EC] bg-white/80 hover:border-[#0E1426]/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-right cursor-pointer"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                            active
                              ? 'bg-[var(--accent)] text-white'
                              : 'bg-[#EFF1F4] text-[#0E1426]'
                          }`}
                        >
                          {opt.icon}
                        </span>
                        <div className="flex-1">
                          <div className="font-numeric text-sm font-bold text-[#0E1426]">
                            {opt.title}
                          </div>
                          <div className="font-numeric text-xs text-[#5B6070]">
                            {opt.subtitle}
                          </div>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent)]'
                              : 'border-[#C5CBD8]'
                          }`}
                        />
                      </button>

                      {active && opt.id === 'wallet' && (
                        <div className="space-y-3 border-t border-[#E8EBF2] px-4 py-3.5">
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {['فودافون كاش', 'أورنج كاش', 'اتصالات كاش', 'WE Pay'].map((w) => (
                              <button
                                key={w}
                                type="button"
                                onClick={() => setWalletProvider(w)}
                                className={`rounded-lg border px-2 py-1.5 font-numeric text-xs cursor-pointer ${
                                  walletProvider === w
                                    ? 'border-[var(--accent)] bg-[var(--tint)] font-bold text-[#0E1426]'
                                    : 'border-[#DFE3EC] text-[#5B6070]'
                                }`}
                              >
                                {w}
                              </button>
                            ))}
                          </div>
                          <input
                            type="tel"
                            dir="ltr"
                            value={walletNumber}
                            onChange={(e) => setWalletNumber(e.target.value)}
                            placeholder="010xxxxxxxx"
                            className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-left text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                          />
                        </div>
                      )}

                      {active && opt.id === 'instapay' && (
                        <div className="space-y-2.5 border-t border-[#E8EBF2] px-4 py-3.5">
                          <div className="rounded-lg bg-[#EFF1F4] p-3 font-numeric text-xs text-[#0E1426]">
                            حساب إنستا باي الرسمي:{' '}
                            <span dir="ltr" className="font-bold">
                              pliko.eg@instapay
                            </span>
                          </div>
                          <input
                            type="text"
                            dir="ltr"
                            value={instapayHandle}
                            onChange={(e) => setInstapayHandle(e.target.value)}
                            placeholder="yourname@instapay"
                            className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-left text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                          />
                        </div>
                      )}

                      {active && opt.id === 'card' && (
                        <div className="space-y-3 border-t border-[#E8EBF2] px-4 py-3.5">
                          <div className="font-numeric text-xs text-[#5B6070]">
                            الشبكة: <span className="font-bold text-[#0E1426]">{detectedCardNetwork}</span>
                          </div>
                          <input
                            type="text"
                            dir="ltr"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="5078 0000 0000 0000"
                            className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-left text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                          />
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              type="text"
                              dir="ltr"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="MM/YY"
                              className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-left text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                            />
                            <input
                              type="password"
                              dir="ltr"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              placeholder="CVV"
                              className="font-numeric h-10 w-full rounded-lg border border-[#DFE3EC] bg-[#F7F8FA] px-3 text-left text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none"
                            />
                          </div>
                        </div>
                      )}

                      {active && opt.id === 'fawry_valu' && (
                        <div className="space-y-2 border-t border-[#E8EBF2] px-4 py-3.5">
                          {[
                            {
                              id: 'fawry' as const,
                              label: 'كود دفع فوري باي (صالح ٤٨ ساعة)',
                              sub: formatEgp(total),
                            },
                            {
                              id: 'valu6' as const,
                              label: 'فاليو / سهولة — ٦ أشهر بدون فوائد',
                              sub: `${formatEgp(Math.ceil(total / 6))} / شهر`,
                            },
                            {
                              id: 'valu12' as const,
                              label: 'فاليو / سهولة — ١٢ شهراً',
                              sub: `${formatEgp(Math.ceil((total * 1.06) / 12))} / شهر`,
                            },
                            {
                              id: 'valu24' as const,
                              label: 'فاليو / سهولة — ٢٤ شهراً',
                              sub: `${formatEgp(Math.ceil((total * 1.14) / 24))} / شهر`,
                            },
                          ].map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setInstallmentPlan(p.id)}
                              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 font-numeric text-xs cursor-pointer ${
                                installmentPlan === p.id
                                  ? 'border-[var(--accent)] bg-[var(--tint)] font-semibold text-[#0E1426]'
                                  : 'border-[#DFE3EC] text-[#5B6070]'
                              }`}
                            >
                              <span>{p.label}</span>
                              <span className="font-bold text-[#0E1426]">{p.sub}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 font-numeric text-xs text-red-700">
                  {formError}
                </div>
              )}
            </form>
          )}

          {step === 'confirmed' && completedOrder && (
            <div className="space-y-5 py-4">
              <div className="flex flex-col items-center text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent)]">
                  <CheckCircle2 size={28} />
                </div>
                <h4 className="font-ruqaa text-3xl text-[#0E1426]">تم استلام طلبك بنجاح</h4>
                <p className="font-numeric mt-1 text-xs text-[#5B6070]">
                  رقم الطلب:{' '}
                  <span className="font-bold text-[#0E1426]">{completedOrder.orderNumber}</span>
                </p>
              </div>

              <div className="space-y-2.5 rounded-xl border border-[#DFE3EC] bg-white p-5 font-numeric text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5B6070]">الاسم</span>
                  <span className="font-semibold text-[#0E1426]">{completedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6070]">الموبايل</span>
                  <span dir="ltr" className="font-semibold text-[#0E1426]">
                    {completedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6070]">التوصيل</span>
                  <span className="font-semibold text-[#0E1426]">
                    {completedOrder.governorate} ({completedOrder.eta})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6070]">وسيلة الدفع</span>
                  <span className="font-semibold text-[#0E1426]">{completedOrder.paymentLabel}</span>
                </div>
                {completedOrder.paymentRef && (
                  <div className="flex justify-between border-t border-[#E8EBF2] pt-2.5">
                    <span className="text-[#5B6070]">الرقم المرجعي</span>
                    <span dir="ltr" className="font-bold text-[var(--accent)]">
                      {completedOrder.paymentRef}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2 rounded-xl border border-[#DFE3EC] bg-white p-5 font-numeric text-xs">
                <div className="mb-2 font-bold text-[#0E1426]">ملخص الفاتورة بالجنيه المصري</div>
                {completedOrder.items.map((it) => (
                  <div key={it.key} className="flex justify-between text-[#5B6070]">
                    <span>
                      {it.title} × {it.quantity}
                    </span>
                    <span className="font-semibold text-[#0E1426]">
                      {formatEgp(it.priceEgp * it.quantity)}
                    </span>
                  </div>
                ))}
                <div className="mt-3 space-y-1.5 border-t border-[#E8EBF2] pt-3">
                  <div className="flex justify-between text-[#5B6070]">
                    <span>الشحن</span>
                    <span>
                      {completedOrder.shipping === 0 ? 'مجاني' : formatEgp(completedOrder.shipping)}
                    </span>
                  </div>
                  {completedOrder.discount > 0 && (
                    <div className="flex justify-between text-[var(--accent)]">
                      <span>الخصم</span>
                      <span>-{formatEgp(completedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-[#0E1426]">
                    <span>الإجمالي</span>
                    <span>{formatEgp(completedOrder.total)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full rounded-full bg-[var(--accent)] py-3 font-ruqaa text-xl text-white hover:opacity-90 cursor-pointer"
              >
                العودة لاستعراض الدراجات
              </button>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="border-t border-[#DFE3EC] bg-white px-6 py-4 space-y-3">
            <div className="space-y-1 font-numeric text-xs">
              <div className="flex justify-between text-[#5B6070]">
                <span>المجموع الفرعي</span>
                <span>{formatEgp(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[var(--accent)]">
                  <span>خصم PLIKO10</span>
                  <span>-{formatEgp(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5B6070]">
                <span>الشحن ({governorate})</span>
                <span>{shipping === 0 ? 'مجاني' : formatEgp(shipping)}</span>
              </div>
              <div className="flex justify-between pt-1.5 text-base font-bold text-[#0E1426]">
                <span>الإجمالي النهائي</span>
                <span>{formatEgp(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-full bg-[var(--accent)] py-3 font-ruqaa text-xl text-white transition-opacity hover:opacity-90 cursor-pointer"
              >
                متابعة للدفع ({formatEgp(total)})
              </button>
            ) : (
              <button
                type="submit"
                form="pliko-checkout-form"
                className="w-full rounded-full bg-[var(--accent)] py-3 font-ruqaa text-xl text-white transition-opacity hover:opacity-90 cursor-pointer"
              >
                تأكيد الطلب الآن · {formatEgp(total)}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};

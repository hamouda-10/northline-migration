import React, { useMemo, useState } from 'react';
import {
  X,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Plus,
  Check,
  Wrench,
} from 'lucide-react';
import {
  BIKE_ASPECT,
  formatEgp,
  FREE_SHIPPING_EGP,
  getBikeSpriteStyle,
  getWheelSpriteStyle,
  PLIKO_ACCESSORIES,
  PLIKO_BIKES,
  WHEEL_OPTIONS,
} from '../pliko/data';

export interface PlikoCartItem {
  key: string;
  kind: 'bike' | 'wheel' | 'accessory';
  title: string;
  subtitle: string;
  priceEgp: number;
  quantity: number;
  bikeCell?: number;
  bikePanelBg?: string;
  wheelBox?: [number, number, number, number];
  image?: string;
}

type ShopFilter = 'all' | 'bikes' | 'wheels' | 'accessories';

interface ShopOverlayProps {
  open: boolean;
  initialFilter?: ShopFilter;
  onClose: () => void;
  onAddItem: (item: Omit<PlikoCartItem, 'quantity'>) => void;
  onOpenConfiguratorForBike: (bikeIndex: number) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const ShopOverlay: React.FC<ShopOverlayProps> = ({
  open,
  initialFilter = 'all',
  onClose,
  onAddItem,
  onOpenConfiguratorForBike,
  cartCount,
  onOpenCart,
}) => {
  const [filter, setFilter] = useState<ShopFilter>(initialFilter);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setFilter(initialFilter);
    }
  }, [open, initialFilter]);

  const unifiedItems = useMemo(() => {
    type UnifiedEntry = {
      id: string;
      kind: 'bike' | 'wheel' | 'accessory';
      categoryLabel: string;
      name: string;
      desc: string;
      basePrice: number;
      bikeIndex?: number;
      bikeCell?: number;
      bikePanel?: string;
      wheelBox?: [number, number, number, number];
      image?: string;
      variants: { id: string; label: string; priceEgp: number }[];
    };

    const list: UnifiedEntry[] = [];

    for (const b of PLIKO_BIKES) {
      list.push({
        id: b.id,
        kind: 'bike',
        categoryLabel: 'دراجات كهربائية قابلة للطي',
        name: `دراجة بليكو ${b.fullNameAr}`,
        desc: `${b.tagline} (${b.rangeKm} · ${b.weightKg})`,
        basePrice: b.priceEgp,
        bikeIndex: b.index,
        bikeCell: b.cell,
        bikePanel: b.tint,
        variants: [
          { id: 'std', label: `البطارية القياسية (${b.rangeKm})`, priceEgp: b.priceEgp },
          { id: 'ext', label: 'بطارية ممتدة (+٣٠ كم إضافية)', priceEgp: b.priceEgp + 7500 },
        ],
      });
    }

    for (const w of WHEEL_OPTIONS) {
      list.push({
        id: `wheel-${w.id}`,
        kind: 'wheel',
        categoryLabel: 'أطقم عجلات أصلية',
        name: `طقم عجلات بليكو — ${w.label}`,
        desc: w.desc,
        basePrice: w.standalonePriceEgp,
        wheelBox: w.box,
        variants: [
          { id: 'pair', label: 'طقم كامل (أمامي + خلفي)', priceEgp: w.standalonePriceEgp },
          { id: 'single', label: 'عجلة واحدة مع إطار تان', priceEgp: Math.round(w.standalonePriceEgp * 0.56) },
        ],
      });
    }

    for (const a of PLIKO_ACCESSORIES) {
      list.push({
        id: a.id,
        kind: 'accessory',
        categoryLabel: a.categoryLabel,
        name: a.name,
        desc: a.shortDesc,
        basePrice: a.variants[0].priceEgp,
        image: a.image,
        variants: a.variants,
      });
    }

    const q = search.trim().toLowerCase();
    const filtered = list.filter((item) => {
      if (filter === 'bikes' && item.kind !== 'bike') return false;
      if (filter === 'wheels' && item.kind !== 'wheel') return false;
      if (filter === 'accessories' && item.kind !== 'accessory') return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });

    if (sort === 'price-asc') {
      return [...filtered].sort((a, b) => a.basePrice - b.basePrice);
    }
    if (sort === 'price-desc') {
      return [...filtered].sort((a, b) => b.basePrice - a.basePrice);
    }
    return filtered;
  }, [filter, search, sort]);

  if (!open) return null;

  const tabs: { id: ShopFilter; label: string; count: number }[] = [
    {
      id: 'all',
      label: 'الكل',
      count: PLIKO_BIKES.length + WHEEL_OPTIONS.length + PLIKO_ACCESSORIES.length,
    },
    { id: 'bikes', label: 'الدراجات القابلة للطي', count: PLIKO_BIKES.length },
    { id: 'wheels', label: 'العجلات الأصلية', count: WHEEL_OPTIONS.length },
    { id: 'accessories', label: 'القطع والإكسسوارات', count: PLIKO_ACCESSORIES.length },
  ];

  return (
    <div
      dir="rtl"
      data-overlay="true"
      className="fixed inset-0 z-30 flex flex-col bg-[#EFF1F4] text-[#0E1426]"
      role="dialog"
      aria-modal="true"
      aria-label="متجر بليكو مصر"
    >
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-4 border-b border-[#DFE3EC] bg-white px-5 py-4 md:px-10">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0E1426]/20 text-[#0E1426] transition-colors hover:bg-[#0E1426] hover:text-white cursor-pointer"
            aria-label="إغلاق المتجر"
          >
            <X size={18} />
          </button>
          <div>
            <h2 className="font-ruqaa text-2xl leading-tight text-[#0E1426] md:text-3xl">
              متجر بليكو مصر — الدراجات والقطع
            </h2>
            <p className="font-numeric text-xs text-[#5B6070]">
              جميع الأسعار بالجنيه المصري (ج.م) · شحن مجاني فوق {formatEgp(FREE_SHIPPING_EGP)} · ضمان سنتين داخل مصر
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-full border border-[#0E1426] bg-[#0E1426] px-4 py-2 text-sm text-white transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag size={16} />
            <span className="font-ruqaa text-base">الحقيبة</span>
            <span className="font-numeric inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-[#0E1426]">
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      {/* Scrollable Catalog */}
      <div className="pliko-scroll flex-1 overflow-y-auto px-5 py-7 md:px-10">
        <div className="mx-auto max-w-6xl">
          {/* Controls Header */}
          <div className="mb-7 flex flex-col justify-between gap-5 border-b border-[#DFE3EC] pb-6 md:flex-row md:items-end">
            <div className="space-y-1.5">
              <div className="font-numeric text-xs font-medium text-[#5B6070]">
                ٥ موديلات دراجات كهربائية · ٤ أطقم عجلات · إكسسوارات بليكو الأصلية
              </div>
              <h3 className="font-ruqaa text-3xl text-[#0E1426] md:text-4xl">
                اختر دراجتك أو أضف قطعاً أصلية لرحلتك
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-60 sm:flex-none">
                <Search
                  size={15}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5B6070]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث عن فولد، عجلات، بطارية..."
                  className="font-numeric h-10 w-full rounded-full border border-[#DFE3EC] bg-white pr-10 pl-4 text-sm text-[#0E1426] placeholder-[#8A90A0] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="relative flex items-center">
                <SlidersHorizontal
                  size={14}
                  className="pointer-events-none absolute right-3 text-[#5B6070]"
                />
                <select
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as 'featured' | 'price-asc' | 'price-desc')
                  }
                  aria-label="ترتيب المنتجات"
                  className="font-numeric h-10 rounded-full border border-[#DFE3EC] bg-white pr-9 pl-4 text-sm text-[#0E1426] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
                >
                  <option value="featured">الأكثر تميزاً</option>
                  <option value="price-asc">السعر: من الأقل للأعلى</option>
                  <option value="price-desc">السعر: من الأعلى للأقل</option>
                </select>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mb-7 flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[#DFE3EC] bg-white text-[#0E1426] hover:border-[var(--accent)]'
                  }`}
                >
                  <span className="font-ruqaa text-base">{tab.label}</span>
                  <span className="font-numeric text-xs opacity-75">({tab.count})</span>
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {unifiedItems.length === 0 ? (
            <div className="rounded-2xl border border-[#DFE3EC] bg-white py-16 text-center">
              <p className="font-ruqaa text-2xl text-[#0E1426]">لم نجد منتجات مطابقة لبحثك</p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setSearch('');
                }}
                className="mt-4 rounded-full border border-[#0E1426] px-5 py-2 font-ruqaa text-base text-[#0E1426] hover:bg-[#0E1426] hover:text-white cursor-pointer"
              >
                عرض جميع المنتجات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {unifiedItems.map((item) => {
                const chosenVarId = selectedVariants[item.id] ?? item.variants[0].id;
                const activeVar =
                  item.variants.find((v) => v.id === chosenVarId) ?? item.variants[0];
                const addKey = `${item.id}-${activeVar.id}`;
                const wasAdded = justAddedKey === addKey;

                return (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#DFE3EC] bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* Visual Stage (4:3 uniform) */}
                    <div
                      className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden p-5"
                      style={{
                        backgroundColor:
                          item.kind === 'bike'
                            ? item.bikePanel ?? '#EFF1F4'
                            : '#F4F6F9',
                      }}
                    >
                      {item.kind === 'bike' && item.bikeCell !== undefined && (
                        <div
                          className="w-[88%] bg-no-repeat"
                          style={{
                            aspectRatio: `${BIKE_ASPECT}`,
                            ...getBikeSpriteStyle(item.bikeCell),
                          }}
                          aria-label={item.name}
                        />
                      )}

                      {item.kind === 'wheel' && item.wheelBox && (
                        <div
                          className="h-[78%] aspect-square bg-no-repeat"
                          style={getWheelSpriteStyle(item.wheelBox)}
                          aria-label={item.name}
                        />
                      )}

                      {item.kind === 'accessory' && item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full rounded-xl object-cover"
                        />
                      )}
                    </div>

                    {/* Details & Variant Picker */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div className="space-y-2">
                        <div className="font-numeric text-xs text-[#5B6070]">
                          {item.categoryLabel}
                        </div>
                        <h4 className="font-ruqaa text-2xl leading-snug text-[#0E1426]">
                          {item.name}
                        </h4>
                        <p className="font-numeric text-xs leading-relaxed text-[#5B6070]">
                          {item.desc}
                        </p>

                        {/* Variant Options */}
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {item.variants.map((v) => {
                            const selected = v.id === activeVar.id;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({ ...prev, [item.id]: v.id }))
                                }
                                className={`rounded-lg border px-2.5 py-1 font-numeric text-[11px] transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-[var(--accent)] bg-[var(--tint)] font-semibold text-[#0E1426]'
                                    : 'border-[#E4E7EE] bg-white text-[#5B6070] hover:border-[#0E1426]/40'
                                }`}
                              >
                                {v.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8EBF2] pt-4">
                        <div className="font-numeric text-lg font-bold text-[#0E1426]">
                          {formatEgp(activeVar.priceEgp)}
                        </div>

                        <div className="flex items-center gap-2">
                          {item.kind === 'bike' && item.bikeIndex !== undefined && (
                            <button
                              type="button"
                              onClick={() => onOpenConfiguratorForBike(item.bikeIndex!)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#DFE3EC] bg-[#EFF1F4] px-3 py-2 font-ruqaa text-sm text-[#0E1426] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
                              title="تخصيص العجلات والمقعد والمقود والسلة"
                            >
                              <Wrench size={13} />
                              <span>خصّص</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              onAddItem({
                                key: addKey,
                                kind: item.kind,
                                title: item.name,
                                subtitle: activeVar.label,
                                priceEgp: activeVar.priceEgp,
                                bikeCell: item.bikeCell,
                                bikePanelBg: item.bikePanel,
                                wheelBox: item.wheelBox,
                                image: item.image,
                              });
                              setJustAddedKey(addKey);
                              window.setTimeout(() => {
                                setJustAddedKey((curr) => (curr === addKey ? null : curr));
                              }, 1300);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm transition-colors cursor-pointer whitespace-nowrap ${
                              wasAdded
                                ? 'bg-[#0E1426] text-white'
                                : 'bg-[var(--accent)] text-white hover:opacity-90'
                            }`}
                          >
                            {wasAdded ? (
                              <>
                                <Check size={14} />
                                <span className="font-numeric text-xs font-semibold">أُضيف</span>
                              </>
                            ) : (
                              <>
                                <Plus size={14} />
                                <span className="font-ruqaa text-base">أضف للحقيبة</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

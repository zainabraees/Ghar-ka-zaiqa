import { useEffect, useMemo, useState } from 'react';
import { Filter, Search, ShieldCheck, Utensils } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr, t } from '../i18n/translations.ts';
import { ChefCard } from '../components/ChefCard.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';

interface ExploreChefsPageProps {
  initialCityId?: string;
  initialAreaId?: string;
  initialCultureId?: string;
  initialQuery?: string;
}

export function ExploreChefsPage({
  initialCityId = '',
  initialAreaId = '',
  initialCultureId = '',
  initialQuery = '',
}: ExploreChefsPageProps) {
  const { lang, cities, cultures, menuCategories, chefs, addToCart, navigate } = useMarketplace();

  const [cityId, setCityId] = useState(initialCityId);
  const [areaId, setAreaId] = useState(initialAreaId);
  const [cultureId, setCultureId] = useState(initialCultureId);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [query, setQuery] = useState(initialQuery);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    setCityId(initialCityId);
    setAreaId(initialAreaId);
    setCultureId(initialCultureId);
    setQuery(initialQuery);
  }, [initialCityId, initialAreaId, initialCultureId, initialQuery]);

  const areasForCity = useMemo(() => {
    const city = cities.find((c) => c.id === cityId);
    return city ? city.neighborhoods : [];
  }, [cities, cityId]);

  const approvedChefs = useMemo(() => chefs.filter((c) => c.status === 'approved'), [chefs]);

  const filteredChefs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return approvedChefs.filter((chef) => {
      if (cityId && chef.cityId !== cityId) return false;
      if (areaId && chef.neighborhoodId !== areaId) return false;
      if (cultureId && chef.cultureId !== cultureId) return false;
      if (verifiedOnly && !chef.isVerifiedChef) return false;
      if (categoryFilter && !chef.menu.some((m) => m.category === categoryFilter)) return false;
      if (vegOnly && !chef.menu.some((m) => m.isVegetarian)) return false;
      if (q) {
        const hay = [
          chef.fullName,
          chef.fullNameUr,
          chef.specialDishEn,
          chef.specialDishUr,
          chef.shortIntroEn,
          ...chef.canCookDishes,
          ...chef.menu.flatMap((m) => [m.nameEn, m.nameUr, m.descriptionEn]),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [approvedChefs, areaId, categoryFilter, cityId, cultureId, query, vegOnly, verifiedOnly]);

  const matchingDishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return filteredChefs
      .flatMap((chef) =>
        chef.menu
          .filter((item) => {
            if (!item.isAvailable) return false;
            if (categoryFilter && item.category !== categoryFilter) return false;
            if (vegOnly && !item.isVegetarian) return false;
            if (q && !`${item.nameEn} ${item.nameUr} ${item.descriptionEn}`.toLowerCase().includes(q)) {
              return false;
            }
            return true;
          })
          .map((item) => ({ item, chef }))
      )
      .slice(0, 12);
  }, [categoryFilter, filteredChefs, query, vegOnly]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          {lang === 'ur' ? 'پاکستان بھر کے تصدیق شدہ ہوم شیفس' : 'Explore Verified Pakistani Home Chefs'}
        </h1>
        <p className="text-sm text-stone-600">
          {lang === 'ur'
            ? 'شہر، علاقے، ثقافتی کھانے اور مینو کے لحاظ سے تلاش کریں۔'
            : 'Filter by city, neighborhood, cultural cuisine, menu category, or dish name.'}
        </p>
      </div>

      {/* Filters Panel */}
      <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-stone-700">
          <Filter className="w-4 h-4 text-emerald-700" />
          <span>{lang === 'ur' ? 'تلاش اور فلٹرز' : 'Search & Filter Kitchens'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute start-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'searchFood')}
              className="w-full ps-9 pe-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
            />
          </div>

          <select
            value={cityId}
            onChange={(e) => {
              setCityId(e.target.value);
              setAreaId('');
            }}
            className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
          >
            <option value="">{t(lang, 'allCities')}</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'ur' ? c.nameUr : c.nameEn}
              </option>
            ))}
          </select>

          <select
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            disabled={!cityId}
            className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg disabled:opacity-50"
          >
            <option value="">{t(lang, 'allAreas')}</option>
            {areasForCity.map((a) => (
              <option key={a.id} value={a.id}>
                {lang === 'ur' ? a.nameUr : `${a.nameEn} (${a.nameUr})`}
              </option>
            ))}
          </select>

          <select
            value={cultureId}
            onChange={(e) => setCultureId(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
          >
            <option value="">{t(lang, 'allCultures')}</option>
            {cultures.map((cu) => (
              <option key={cu.id} value={cu.id}>
                {lang === 'ur' ? cu.nameUr : cu.nameEn}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
          >
            <option value="">{lang === 'ur' ? 'تمام مینو اقسام' : 'All Menu Categories'}</option>
            {menuCategories.map((cat) => (
              <option key={cat.id} value={cat.nameEn}>
                {lang === 'ur' ? cat.nameUr : cat.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4 text-xs text-stone-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded border-stone-300 text-emerald-700"
              />
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>{lang === 'ur' ? 'صرف تصدیق شدہ شیفس' : 'Verified Chefs Only'}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="rounded border-stone-300 text-emerald-700"
              />
              <span>{lang === 'ur' ? 'صرف سبزی اور دالیں' : 'Vegetarian Options Available'}</span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              setCityId('');
              setAreaId('');
              setCultureId('');
              setCategoryFilter('');
              setQuery('');
              setVerifiedOnly(false);
              setVegOnly(false);
            }}
            className="text-xs font-medium text-orange-700 hover:underline cursor-pointer"
          >
            {lang === 'ur' ? 'فلٹرز صاف کریں' : 'Reset Filters'}
          </button>
        </div>
      </div>

      {/* Chefs Results */}
      <div className="space-y-4">
        <p className="text-sm font-medium text-stone-600 tabular-nums">
          {filteredChefs.length} {lang === 'ur' ? 'ہوم شیفس دستیاب ہیں' : 'Home Chefs found'}
        </p>

        {filteredChefs.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-10 text-center space-y-3">
            <Utensils className="w-8 h-8 text-stone-400 mx-auto" />
            <h2 className="font-display text-lg font-semibold text-stone-900">
              {lang === 'ur' ? 'اس فلٹر کے مطابق کوئی شیف نہیں ملا' : 'No matching Home Chefs in this selection yet'}
            </h2>
            <p className="text-sm text-stone-600 max-w-md mx-auto">
              {lang === 'ur'
                ? 'آپ کسٹم فوڈ ریکویسٹ بھیج سکتے ہیں یا فلٹرز تبدیل کر کے دیگر شہروں کے کھانے دیکھ سکتے ہیں۔'
                : 'Try broadening your city/area filter or submit a custom homemade food request.'}
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate({ page: 'packages' })}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
              >
                {lang === 'ur' ? 'کسٹم آرڈر کی درخواست دیں' : 'Request Custom Dish'}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChefs.map((chef) => (
              <ChefCard key={chef.id} chef={chef} />
            ))}
          </div>
        )}
      </div>

      {/* Matching Dishes */}
      {matchingDishes.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-stone-200">
          <h2 className="font-display text-2xl font-bold text-stone-900">
            {lang === 'ur' ? 'تلاش کے مطابق دستیاب پکوان' : 'Matching Homemade Dishes'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {matchingDishes.map(({ item, chef }) => (
              <div key={item.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-stone-100">
                  <ResilientImage
                    src={item.imageUrl || chef.profileImageUrl}
                    alt={item.nameEn}
                    className="w-full h-full object-cover"
                    fallbackLabel={item.nameEn}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'chef', chefId: chef.id })}
                      className="text-xs font-medium text-emerald-800 hover:underline cursor-pointer"
                    >
                      {lang === 'ur' ? chef.fullNameUr : chef.fullName}
                    </button>
                    <h3 className="text-sm font-semibold text-stone-900 mt-1">
                      {lang === 'ur' ? item.nameUr : item.nameEn}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">{item.category} · {item.portionSize}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                    <span className="text-sm font-bold text-stone-900 tabular-nums">
                      {formatPkr(item.pricePkr)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(item, chef)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
                    >
                      {t(lang, 'addToCart')}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

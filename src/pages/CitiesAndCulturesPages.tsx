import { ArrowLeft, MapPin, Utensils } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr, t } from '../i18n/translations.ts';
import { ChefCard } from '../components/ChefCard.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';

export function CitiesDirectoryPage() {
  const { lang, cities, chefs, navigate } = useMarketplace();
  const approvedChefs = chefs.filter((c) => c.status === 'approved');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-stone-900">
          {t(lang, 'exploreCitiesTitle')}
        </h1>
        <p className="text-sm text-stone-600 mt-1">{t(lang, 'exploreCitiesSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cities.map((city) => {
          const count = approvedChefs.filter((c) => c.cityId === city.id).length;
          return (
            <div key={city.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/9] bg-stone-100">
                <ResilientImage
                  src={city.imageUrl}
                  alt={city.nameEn}
                  className="w-full h-full object-cover"
                  fallbackLabel={city.nameEn}
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-stone-900">
                      {lang === 'ur' ? `${city.nameUr} (${city.nameEn})` : city.nameEn}
                    </h2>
                    <span className="text-xs font-medium text-emerald-800">{city.province}</span>
                  </div>
                  <p className="text-sm text-stone-600">
                    {lang === 'ur' ? city.descriptionUr : city.descriptionEn}
                  </p>
                  <p className="text-xs text-stone-500 tabular-nums">
                    {city.neighborhoods.length} {lang === 'ur' ? 'علاقے' : 'Neighborhoods'} · {count} {lang === 'ur' ? 'ہوم شیفس' : 'Active Chefs'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'city', cityId: city.id })}
                  className="w-full px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                >
                  {lang === 'ur' ? `${city.nameUr} کے علاقے اور شیفس دیکھیں` : `Explore ${city.nameEn} Kitchens`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CityDetailPage({ cityId, areaId }: { cityId: string; areaId?: string }) {
  const { lang, cities, chefs, navigate, addToCart } = useMarketplace();
  const city = cities.find((c) => c.id === cityId);

  if (!city) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-stone-600">City not found.</p>
        <button type="button" onClick={() => navigate({ page: 'cities' })} className="text-sm font-semibold text-emerald-700 underline cursor-pointer">
          {t(lang, 'exploreCitiesTitle')}
        </button>
      </div>
    );
  }

  const activeArea = city.neighborhoods.find((n) => n.id === areaId);
  const cityChefs = chefs.filter(
    (c) => c.status === 'approved' && c.cityId === city.id && (!areaId || c.neighborhoodId === areaId)
  );
  const cityMenus = cityChefs.flatMap((chef) => chef.menu.filter((m) => m.isAvailable).map((item) => ({ item, chef })));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => navigate({ page: 'cities' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{lang === 'ur' ? 'تمام شہر' : 'All Cities'}</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-800">{city.province}</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mt-1">
              {lang === 'ur' ? `${city.nameUr} کے گھریلو کھانے` : `${city.nameEn} Homemade Food & Kitchens`}
            </h1>
            <p className="text-sm text-stone-600 mt-2 max-w-2xl">
              {lang === 'ur' ? city.descriptionUr : city.descriptionEn}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'join-chef' })}
            className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg whitespace-nowrap cursor-pointer"
          >
            {lang === 'ur' ? `${city.nameUr} میں بطور شیف رجسٹر ہوں` : `Register as a Chef in ${city.nameEn}`}
          </button>
        </div>
      </div>

      {/* Clickable Neighborhood Cards */}
      <div className="bg-stone-50 border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-stone-900">
              {city.id === 'quetta'
                ? t(lang, 'quettaSpotlightTitle')
                : lang === 'ur'
                ? `${city.nameUr} کے علاقے`
                : `${city.nameEn} Neighborhoods`}
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              {lang === 'ur' ? 'کسی بھی علاقے پر کلک کر کے وہاں کے شیفس دیکھیں' : 'Select a neighborhood to filter registered home chefs'}
            </p>
          </div>
          {areaId && (
            <button
              type="button"
              onClick={() => navigate({ page: 'city', cityId: city.id })}
              className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
            >
              {lang === 'ur' ? `تمام ${city.nameUr} دیکھیں` : `Show All ${city.nameEn} Areas`}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {city.neighborhoods.map((area) => {
            const count = chefs.filter((c) => c.status === 'approved' && c.neighborhoodId === area.id).length;
            const isSelected = area.id === areaId;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() =>
                  navigate({ page: 'city', cityId: city.id, areaId: isSelected ? undefined : area.id })
                }
                className={`text-start p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white border-stone-200 hover:border-emerald-600 text-stone-900'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <p className="text-sm font-semibold">{area.nameEn}</p>
                  <MapPin className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isSelected ? 'text-white' : 'text-emerald-700'}`} />
                </div>
                <p className={`font-urdu text-sm mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-emerald-800'}`} dir="rtl">
                  {area.nameUr}
                </p>
                <p className={`text-[11px] mt-1.5 tabular-nums ${isSelected ? 'text-emerald-100' : 'text-stone-500'}`}>
                  {count} {lang === 'ur' ? 'شیفس' : 'chefs'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chefs in City / Area */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-stone-900">
          {activeArea
            ? lang === 'ur'
              ? `${activeArea.nameUr} (${activeArea.nameEn}) کے ہوم شیفس`
              : `Home Chefs in ${activeArea.nameEn} (${activeArea.nameUr})`
            : lang === 'ur'
            ? `${city.nameUr} کے تمام ہوم شیفس`
            : `All Home Chefs in ${city.nameEn}`}
        </h2>

        {cityChefs.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-10 text-center space-y-3">
            <p className="text-sm text-stone-600">
              {lang === 'ur'
                ? 'اس علاقے میں ابھی کوئی ہوم شیف رجسٹرڈ نہیں۔ کیا آپ یہاں سے گھریلو کھانے فراہم کرنا چاہتی ہیں؟'
                : 'No approved home chefs are currently listed in this neighborhood yet.'}
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'join-chef' })}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
            >
              {t(lang, 'joinAsChef')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cityChefs.map((chef) => (
              <ChefCard key={chef.id} chef={chef} />
            ))}
          </div>
        )}
      </div>

      {/* Available Dishes in this City */}
      {cityMenus.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-stone-200">
          <h2 className="font-display text-2xl font-bold text-stone-900">
            {lang === 'ur' ? `${city.nameUr} کے دستیاب مینو آئٹمز` : `Popular Homemade Menus in ${city.nameEn}`}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cityMenus.map(({ item, chef }) => (
              <div key={item.id} className="bg-white border border-stone-200 rounded-xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-emerald-800 font-medium">
                    {lang === 'ur' ? chef.fullNameUr : chef.fullName}
                  </p>
                  <h3 className="text-sm font-semibold text-stone-900">
                    {lang === 'ur' ? item.nameUr : item.nameEn}
                  </h3>
                  <p className="text-xs text-stone-500">{item.category} · {item.portionSize}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                  <span className="text-sm font-bold text-stone-900 tabular-nums">{formatPkr(item.pricePkr)}</span>
                  <button
                    type="button"
                    onClick={() => addToCart(item, chef)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
                  >
                    {t(lang, 'addToCart')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function CulturesDirectoryPage() {
  const { lang, cultures, chefs, navigate } = useMarketplace();
  const approvedChefs = chefs.filter((c) => c.status === 'approved');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-stone-900">
          {t(lang, 'exploreCulturesTitle')}
        </h1>
        <p className="text-sm text-stone-600 mt-1">{t(lang, 'exploreCulturesSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cultures.map((culture) => {
          const count = approvedChefs.filter((c) => c.cultureId === culture.id).length;
          return (
            <div key={culture.id} className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-stone-900">
                    {lang === 'ur' ? culture.nameUr : culture.nameEn}
                  </h2>
                  <span className="text-xs text-stone-500 tabular-nums">{count} {lang === 'ur' ? 'شیفس' : 'chefs'}</span>
                </div>
                <p className="font-urdu text-sm text-emerald-800" dir="rtl">{culture.nameUr}</p>
                <p className="text-sm text-stone-600">
                  {lang === 'ur' ? culture.descriptionUr : culture.descriptionEn}
                </p>
                <p className="text-xs text-stone-500 pt-1">
                  {culture.signatureDishes.join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'culture', cultureId: culture.id })}
                className="self-start px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
              >
                {lang === 'ur' ? 'شیفس اور مینو دیکھیں' : 'View Chefs & Menus'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CultureDetailPage({ cultureId }: { cultureId: string }) {
  const { lang, cultures, chefs, navigate, addToCart } = useMarketplace();
  const culture = cultures.find((c) => c.id === cultureId);

  if (!culture) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-stone-600">Culture not found.</p>
      </div>
    );
  }

  const matchingChefs = chefs.filter((c) => c.status === 'approved' && c.cultureId === culture.id);
  const matchingDishes = matchingChefs.flatMap((chef) =>
    chef.menu.filter((m) => m.isAvailable).map((item) => ({ item, chef }))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => navigate({ page: 'cultures' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t(lang, 'exploreCulturesTitle')}</span>
        </button>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900">
          {lang === 'ur' ? culture.nameUr : culture.nameEn}
        </h1>
        <p className="font-urdu text-xl text-emerald-800" dir="rtl">{culture.nameUr}</p>
        <p className="text-base text-stone-600 max-w-3xl">
          {lang === 'ur' ? culture.descriptionUr : culture.descriptionEn}
        </p>
        <p className="text-xs text-stone-500">
          <Utensils className="w-3.5 h-3.5 inline me-1 text-orange-600" />
          {culture.signatureDishes.join(' · ')}
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-stone-900">
          {lang === 'ur' ? 'اس ثقافت کی ماہر ہوم شیفس' : `Home Chefs Specializing in ${culture.nameEn}`}
        </h2>
        {matchingChefs.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-stone-600">
              {lang === 'ur'
                ? 'اس کیٹیگری میں مزید ہوم شیفس جلد شامل ہو رہی ہیں۔ آپ کسٹم آرڈر بھیج سکتے ہیں۔'
                : 'New verified home chefs are onboarding for this cuisine. Submit a custom food request anytime.'}
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'packages' })}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
            >
              {lang === 'ur' ? 'کسٹم آرڈر کی درخواست' : 'Request Custom Dish'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchingChefs.map((chef) => (
              <ChefCard key={chef.id} chef={chef} />
            ))}
          </div>
        )}
      </div>

      {matchingDishes.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-stone-200">
          <h2 className="font-display text-2xl font-bold text-stone-900">
            {lang === 'ur' ? 'دستیاب گھریلو مینو' : `${culture.nameEn} Menu Items`}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {matchingDishes.map(({ item, chef }) => (
              <div key={item.id} className="bg-white border border-stone-200 rounded-xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-emerald-800 font-medium">{lang === 'ur' ? chef.fullNameUr : chef.fullName}</p>
                  <h3 className="text-sm font-semibold text-stone-900">{lang === 'ur' ? item.nameUr : item.nameEn}</h3>
                  <p className="text-xs text-stone-500">{item.portionSize} · {item.prepTimeMinutes} min</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                  <span className="text-sm font-bold text-stone-900 tabular-nums">{formatPkr(item.pricePkr)}</span>
                  <button
                    type="button"
                    onClick={() => addToCart(item, chef)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
                  >
                    {t(lang, 'addToCart')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ArrowRight, Award, Calendar, MapPin, Search, ShieldCheck, Sparkles, Utensils } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr, t } from '../i18n/translations.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { ChefCard } from '../components/ChefCard.tsx';

export function HomePage() {
  const { lang, cities, cultures, chefs, stories, config, navigate, addToCart } = useMarketplace();

  const [selectedCity, setSelectedCity] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedCulture, setSelectedCulture] = useState('');
  const [foodQuery, setFoodQuery] = useState('');

  const approvedChefs = useMemo(() => chefs.filter((c) => c.status === 'approved'), [chefs]);
  const quettaCity = cities.find((c) => c.id === 'quetta');
  const availableAreas = useMemo(() => {
    const city = cities.find((c) => c.id === selectedCity);
    return city ? city.neighborhoods : [];
  }, [cities, selectedCity]);

  const chefOfMonth = approvedChefs.find((c) => c.isChefOfMonth) || approvedChefs[0];
  const featuredChefs = approvedChefs.filter((c) => c.isFeatured).slice(0, 6);
  const dailySpecials = approvedChefs
    .flatMap((c) => c.menu.filter((m) => m.isDailySpecial && m.isAvailable).map((m) => ({ item: m, chef: c })))
    .slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      page: 'explore',
      cityId: selectedCity || undefined,
      areaId: selectedArea || undefined,
      cultureId: selectedCulture || undefined,
      query: foodQuery.trim() || undefined,
    });
  };

  return (
    <div className="space-y-20">
      {/* Main Hero Section */}
      <section className="bg-stone-50 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-wide text-emerald-800">
                  {lang === 'ur'
                    ? 'تصدیق شدہ پاکستانی خواتین ہوم شیفس · خالص گھریلو کھانے'
                    : 'Verified Pakistani Women Home Chefs · Fresh Daily Kitchens'}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-stone-900 leading-tight text-balance">
                  {t(lang, 'heroTitleEn')}
                </h1>
                <p className="font-urdu text-xl sm:text-2xl font-semibold text-emerald-800 leading-loose" dir="rtl">
                  {t(lang, 'heroTitleUr')}
                </p>
                <p className="text-base text-stone-600 max-w-2xl leading-relaxed">
                  {t(lang, 'heroSubtitle')}
                </p>
              </div>

              {/* 4-Criteria Marketplace Search Form */}
              <form
                onSubmit={handleSearchSubmit}
                className="bg-white border border-stone-200 rounded-xl p-4 shadow-sm space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-500 mb-1">
                      {t(lang, 'searchCity')}
                    </label>
                    <select
                      value={selectedCity}
                      onChange={(e) => {
                        setSelectedCity(e.target.value);
                        setSelectedArea('');
                      }}
                      className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="">{t(lang, 'allCities')}</option>
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {lang === 'ur' ? `${c.nameUr} (${c.nameEn})` : c.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-stone-500 mb-1">
                      {t(lang, 'searchArea')}
                    </label>
                    <select
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      disabled={!selectedCity}
                      className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-800 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="">{t(lang, 'allAreas')}</option>
                      {availableAreas.map((a) => (
                        <option key={a.id} value={a.id}>
                          {lang === 'ur' ? a.nameUr : `${a.nameEn} (${a.nameUr})`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-stone-500 mb-1">
                      {t(lang, 'searchCulture')}
                    </label>
                    <select
                      value={selectedCulture}
                      onChange={(e) => setSelectedCulture(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="">{t(lang, 'allCultures')}</option>
                      {cultures.map((cu) => (
                        <option key={cu.id} value={cu.id}>
                          {lang === 'ur' ? cu.nameUr : cu.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-stone-500 mb-1">
                      {lang === 'ur' ? 'کھانے کا نام' : 'Food Name'}
                    </label>
                    <input
                      type="text"
                      value={foodQuery}
                      onChange={(e) => setFoodQuery(e.target.value)}
                      placeholder={t(lang, 'searchFood')}
                      className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
                    <span>{cities.length} {lang === 'ur' ? 'شہر' : 'Cities'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{cultures.length} {lang === 'ur' ? 'ثقافتی کھانے' : 'Regional Cuisines'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{approvedChefs.length} {lang === 'ur' ? 'تصدیق شدہ ہوم شیفس' : 'Active Home Chefs'}</span>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>{t(lang, 'findChefsBtn')}</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-stone-200 bg-white">
                <ResilientImage
                  src="/src/assets/images/hero_pakistani_feast_1797277184524.jpg"
                  alt="Authentic Pakistani homemade dastarkhwan feast"
                  className="w-full h-full object-cover"
                  fallbackLabel="Pakistani Homemade Dastarkhwan"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Special Spotlights: Chef of the Month + Traditional Food of the Week + Daily Specials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {chefOfMonth && (
            <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col sm:flex-row gap-5 items-center">
              <ResilientImage
                src={chefOfMonth.profileImageUrl}
                alt={chefOfMonth.fullName}
                className="w-28 h-28 rounded-xl object-cover shrink-0 border border-stone-200"
                fallbackLabel={chefOfMonth.fullName}
              />
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <Award className="w-4 h-4 text-orange-600" />
                  <span>{t(lang, 'chefOfMonth')}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-stone-900">
                  {lang === 'ur' ? chefOfMonth.fullNameUr : chefOfMonth.fullName}
                </h2>
                <p className="text-sm text-stone-600">
                  {lang === 'ur' ? chefOfMonth.shortIntroUr : chefOfMonth.shortIntroEn}
                </p>
                <div className="pt-1 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'chef', chefId: chefOfMonth.id })}
                    className="text-xs font-semibold text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{t(lang, 'viewProfile')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs text-stone-500 tabular-nums">
                    {chefOfMonth.completedOrders} {t(lang, 'ordersCompleted')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {config?.traditionalFoodOfWeek && (
            <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col sm:flex-row gap-5 items-center">
              <ResilientImage
                src={config.traditionalFoodOfWeek.imageUrl}
                alt={config.traditionalFoodOfWeek.titleEn}
                className="w-28 h-28 rounded-xl object-cover shrink-0 border border-stone-200"
                fallbackLabel={config.traditionalFoodOfWeek.titleEn}
              />
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-700">
                  <Sparkles className="w-4 h-4" />
                  <span>{t(lang, 'foodOfWeek')}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-stone-900">
                  {lang === 'ur' ? config.traditionalFoodOfWeek.titleUr : config.traditionalFoodOfWeek.titleEn}
                </h2>
                <p className="text-sm text-stone-600">
                  {lang === 'ur' ? config.traditionalFoodOfWeek.descriptionUr : config.traditionalFoodOfWeek.descriptionEn}
                </p>
                <div className="pt-1 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'chef', chefId: config.traditionalFoodOfWeek.chefId })}
                    className="text-xs font-semibold text-orange-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{lang === 'ur' ? 'آرڈر کریں' : 'Order from Chef'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'packages' })}
                    className="text-xs font-medium text-stone-600 hover:text-stone-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{lang === 'ur' ? 'ہفتہ وار اور ماہانہ پیکیجز' : 'Meal Subscriptions & Catering'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Daily Special Menu Strip */}
        {dailySpecials.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-stone-900">
                {lang === 'ur' ? 'آج کا خاص گھریلو مینو' : 'Daily Special Homemade Menu'}
              </h2>
              <button
                type="button"
                onClick={() => navigate({ page: 'packages' })}
                className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
              >
                {lang === 'ur' ? 'تمام پیکیجز اور کیٹرنگ دیکھیں' : 'View Meal Packages & Catering'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {dailySpecials.map(({ item, chef }) => (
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
                      <p className="text-xs text-stone-500">
                        {lang === 'ur' ? chef.fullNameUr : chef.fullName} · {item.portionSize}
                      </p>
                      <h3 className="text-sm font-semibold text-stone-900 mt-1 line-clamp-1">
                        {lang === 'ur' ? item.nameUr : item.nameEn}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                      <span className="text-sm font-bold text-stone-900 tabular-nums">
                        {formatPkr(item.pricePkr)}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(item, chef)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors cursor-pointer"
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
      </section>

      {/* Explore Cities Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
              {t(lang, 'exploreCitiesTitle')}
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              {t(lang, 'exploreCitiesSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'cities' })}
            className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap cursor-pointer"
          >
            {lang === 'ur' ? 'تمام شہر دیکھیں' : 'View All Cities'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {cities.map((city) => {
            const count = approvedChefs.filter((c) => c.cityId === city.id).length;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => navigate({ page: 'city', cityId: city.id })}
                className="text-start bg-white border border-stone-200 hover:border-emerald-600 rounded-xl p-4 transition-all hover:shadow-sm cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-stone-900 group-hover:text-emerald-800">
                      {lang === 'ur' ? city.nameUr : city.nameEn}
                    </h3>
                    <p className="text-xs text-stone-500">
                      {lang === 'ur' ? city.nameEn : city.nameUr} · {city.province}
                    </p>
                  </div>
                  <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                </div>
                <p className="text-xs text-stone-600 mt-3 tabular-nums">
                  {city.neighborhoods.length} {lang === 'ur' ? 'علاقے' : 'areas'} · {count} {lang === 'ur' ? 'شیفس' : 'chefs'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quetta Location Dedicated Section */}
      {quettaCity && (
        <section className="bg-stone-50 border-y border-stone-200 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-orange-700 mb-1">
                  {lang === 'ur' ? 'کوئٹہ، بلوچستان' : 'Quetta, Balochistan'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
                  {t(lang, 'quettaSpotlightTitle')}
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  {t(lang, 'quettaSpotlightSubtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'city', cityId: 'quetta' })}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap cursor-pointer"
              >
                {lang === 'ur' ? 'کوئٹہ کا مکمل صفحہ کھولیں' : 'Open Quetta Page'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {quettaCity.neighborhoods.map((area) => {
                const areaChefs = approvedChefs.filter((c) => c.neighborhoodId === area.id).length;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => navigate({ page: 'city', cityId: 'quetta', areaId: area.id })}
                    className="text-start bg-white border border-stone-200 hover:border-orange-500 rounded-lg p-3.5 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-stone-900">{area.nameEn}</p>
                    <p className="font-urdu text-sm text-emerald-800 mt-0.5" dir="rtl">
                      {area.nameUr}
                    </p>
                    <p className="text-[11px] text-stone-500 mt-2 tabular-nums">
                      {areaChefs} {lang === 'ur' ? 'ہوم شیفس دستیاب' : 'home chefs'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Explore Food Cultures */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
              {t(lang, 'exploreCulturesTitle')}
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              {t(lang, 'exploreCulturesSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'cultures' })}
            className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap cursor-pointer"
          >
            {lang === 'ur' ? 'تمام ثقافتی کھانے دیکھیں' : 'View All 10 Cultures'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {cultures.map((culture) => (
            <button
              key={culture.id}
              type="button"
              onClick={() => navigate({ page: 'culture', cultureId: culture.id })}
              className="text-start bg-white border border-stone-200 hover:border-emerald-600 rounded-xl p-4 flex flex-col justify-between gap-3 transition-all hover:shadow-sm cursor-pointer"
            >
              <div className="space-y-1.5">
                <Utensils className="w-4 h-4 text-orange-600" />
                <h3 className="font-semibold text-sm text-stone-900">
                  {lang === 'ur' ? culture.nameUr : culture.nameEn}
                </h3>
                <p className="text-xs text-stone-500">
                  {lang === 'ur' ? culture.nameEn : culture.nameUr}
                </p>
              </div>
              <p className="text-xs text-stone-600 line-clamp-2">
                {culture.signatureDishes.slice(0, 3).join(' · ')}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Home Chefs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
              {t(lang, 'featuredChefsTitle')}
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              {t(lang, 'featuredChefsSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'explore' })}
            className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap cursor-pointer"
          >
            {lang === 'ur' ? 'تمام شیفس دیکھیں' : 'Browse All Chefs'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredChefs.map((chef) => (
            <ChefCard key={chef.id} chef={chef} />
          ))}
        </div>
      </section>

      {/* Women Success Stories & Trust Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-stone-50 border border-stone-200 rounded-2xl p-8 lg:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-800 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>{lang === 'ur' ? 'خواتین کی معاشی خودمختاری' : 'Women Empowerment Initiative'}</span>
              </p>
              <h2 className="font-display text-2xl font-bold text-stone-900">
                {t(lang, 'successStoriesTitle')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'join-chef' })}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap cursor-pointer"
            >
              {t(lang, 'joinAsChef')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stories.map((story) => (
              <div key={story.id} className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col sm:flex-row gap-5">
                <ResilientImage
                  src={story.imageUrl}
                  alt={story.chefName}
                  className="w-24 h-24 rounded-xl object-cover shrink-0"
                  fallbackLabel={story.chefName}
                />
                <div className="space-y-2">
                  <p className="text-xs font-medium text-orange-700">
                    {story.chefName} · {lang === 'ur' ? story.cityUr : story.cityEn}
                  </p>
                  <h3 className="font-semibold text-base text-stone-900">
                    {lang === 'ur' ? story.titleUr : story.titleEn}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {lang === 'ur' ? story.storyUr : story.storyEn}
                  </p>
                  <p className="text-xs font-medium text-emerald-800 pt-1 tabular-nums">
                    {story.monthlyIncomeGrowth} · {story.ordersCompleted} {t(lang, 'ordersCompleted')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

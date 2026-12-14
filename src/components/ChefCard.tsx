import { Heart, MessageCircle, ShieldCheck, Star } from 'lucide-react';
import type { HomeChef } from '../types/marketplace.ts';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { t } from '../i18n/translations.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ChefCardProps {
  chef: HomeChef;
}

export function ChefCard({ chef }: ChefCardProps) {
  const { lang, cities, cultures, user, navigate, toggleFavoriteChef } = useMarketplace();

  const city = cities.find((c) => c.id === chef.cityId);
  const area = city?.neighborhoods.find((n) => n.id === chef.neighborhoodId);
  const culture = cultures.find((cu) => cu.id === chef.cultureId);
  const isFav = user?.favoriteChefIds?.includes(chef.id);

  const cityLabel = city ? (lang === 'ur' ? city.nameUr : city.nameEn) : chef.cityId;
  const areaLabel = area ? (lang === 'ur' ? area.nameUr : area.nameEn) : '';
  const cultureLabel = culture ? (lang === 'ur' ? culture.nameUr : culture.nameEn) : '';
  const dishImage = chef.menu[0]?.imageUrl || chef.kitchenGallery[0]?.url || chef.profileImageUrl;

  return (
    <article className="group bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
        <ResilientImage
          src={dishImage}
          alt={lang === 'ur' ? chef.specialDishUr : chef.specialDishEn}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          fallbackLabel={chef.specialDishEn}
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute bottom-3 inset-x-3 flex items-end justify-between gap-2 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <ResilientImage
              src={chef.profileImageUrl}
              alt={chef.fullName}
              className="w-10 h-10 rounded-full object-cover border-2 border-white shrink-0"
              fallbackLabel={chef.fullName}
            />
            <div className="min-w-0">
              <h3 className="font-semibold text-sm truncate">
                {lang === 'ur' ? chef.fullNameUr : chef.fullName}
              </h3>
              <p className="text-xs text-stone-200 truncate">
                {areaLabel ? `${areaLabel}, ${cityLabel}` : cityLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavoriteChef(chef.id);
            }}
            className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors shrink-0 cursor-pointer"
            aria-label="Save favorite chef"
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-orange-500 text-orange-500' : 'text-white'}`} />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Clean unboxed metadata row */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
            <span className="font-medium text-emerald-800">{cultureLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-stone-800 font-medium tabular-nums">
              <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
              {chef.rating.toFixed(1)} ({chef.reviewCount})
            </span>
            {chef.isVerifiedChef && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t(lang, 'verifiedChef')}
                </span>
              </>
            )}
          </div>

          <p className="text-sm font-semibold text-stone-900">
            {lang === 'ur' ? chef.specialDishUr : chef.specialDishEn}
          </p>

          <p className="text-sm text-stone-600 line-clamp-2 leading-relaxed">
            {lang === 'ur' ? chef.shortIntroUr : chef.shortIntroEn}
          </p>

          {chef.isSampleData && (
            <p className="text-[11px] text-stone-400">
              {t(lang, 'sampleTag')}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate({ page: 'chef', chefId: chef.id })}
            className="flex-1 px-3 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {t(lang, 'viewProfile')}
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'chef', chefId: chef.id, initialTab: 'contact' })}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-orange-700 border border-orange-200 hover:bg-orange-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{t(lang, 'contactChef')}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

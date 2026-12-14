import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { t } from '../i18n/translations.ts';

export function Footer() {
  const { lang, navigate } = useMarketplace();

  return (
    <footer className="bg-stone-50 border-t border-stone-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-display font-bold">
                {lang === 'ur' ? 'غ' : 'G'}
              </span>
              <span className="font-display text-lg font-bold text-stone-900">
                {t(lang, 'brandName')}
              </span>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              {lang === 'ur'
                ? 'پاکستان بھر میں تصدیق شدہ خواتین ہوم شیفس اور خالص گھریلو کھانوں کے شوقین خاندانوں کو جوڑنے والا پلیٹ فارم۔'
                : 'Connecting Pakistani women home chefs with families seeking hygienic, traditional, and regional homemade food.'}
            </p>
            <div className="flex items-center gap-4 pt-2 text-xs font-medium text-stone-600">
              <a href="#facebook" onClick={(e) => { e.preventDefault(); navigate({ page: 'contact' }); }} className="hover:text-emerald-700">Facebook</a>
              <span aria-hidden="true">·</span>
              <a href="#instagram" onClick={(e) => { e.preventDefault(); navigate({ page: 'contact' }); }} className="hover:text-emerald-700">Instagram</a>
              <span aria-hidden="true">·</span>
              <a href="#youtube" onClick={(e) => { e.preventDefault(); navigate({ page: 'contact' }); }} className="hover:text-emerald-700">YouTube</a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-stone-900 mb-4">
              {lang === 'ur' ? 'مارکیٹ پلیس' : 'Marketplace'}
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-600">
              <li><button type="button" onClick={() => navigate({ page: 'about' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'navAbout')}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'contact' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'navContact')}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'join-chef' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'joinAsChef')}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'cities' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'exploreCitiesTitle')}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'cultures' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'exploreCulturesTitle')}</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-stone-900 mb-4">
              {lang === 'ur' ? 'خصوصی سہولیات' : 'Special Programs'}
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-600">
              <li><button type="button" onClick={() => navigate({ page: 'city', cityId: 'quetta' })} className="hover:text-emerald-800 cursor-pointer">{lang === 'ur' ? 'کوئٹہ کے ہوم شیفس' : 'Quetta Neighborhood Kitchens'}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'packages' })} className="hover:text-emerald-800 cursor-pointer">{lang === 'ur' ? 'ہفتہ وار اور ماہانہ میل پیکیجز' : 'Weekly & Monthly Meal Packages'}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'packages' })} className="hover:text-emerald-800 cursor-pointer">{lang === 'ur' ? 'شادی اور ایونٹ کیٹرنگ' : 'Wedding & Event Catering'}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'about' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'successStoriesTitle')}</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-stone-900 mb-4">
              {lang === 'ur' ? 'پالیسیاں اور رہنمائی' : 'Policies & Support'}
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-600">
              <li><button type="button" onClick={() => navigate({ page: 'policy', section: 'faq' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'faqTitle')}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'policy', section: 'food-safety' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'foodSafetyTitle')}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'policy', section: 'privacy' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'privacyTitle')}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'policy', section: 'terms' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'termsTitle')}</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'policy', section: 'refund' })} className="hover:text-emerald-800 cursor-pointer">{t(lang, 'refundTitle')}</button></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            © {new Date().getFullYear()} GharKaZaiqa Pakistan. {lang === 'ur' ? 'خواتین کی خودمختاری اور خالص گھریلو ذائقوں کا فروغ۔' : 'Empowering Pakistani women home chefs.'}
          </p>
          <p>
            {lang === 'ur' ? 'رازداری کے لیے شیف کا مکمل رہائشی پتہ عوامی طور پر ظاہر نہیں کیا جاتا۔' : 'Chef privacy protected · Exact home addresses are never publicly listed.'}
          </p>
        </div>
      </div>
    </footer>
  );
}

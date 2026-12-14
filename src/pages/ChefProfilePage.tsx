import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Send,
  ShieldCheck,
  Star,
  Truck,
  Video,
  XCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr, t } from '../i18n/translations.ts';
import type { ChatMessage, CookingVideo } from '../types/marketplace.ts';
import { apiFetch, uploadMediaFile } from '../utils/api.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';

function VideoPlayerCard({ video, lang }: { video: CookingVideo; lang: 'en' | 'ur' }) {
  const isNativeVideo =
    video.videoUrl.startsWith('/uploads/') ||
    video.videoUrl.startsWith('data:video/') ||
    video.videoUrl.startsWith('blob:');

  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!playing || isNativeVideo) return;
    const id = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= video.durationSec) {
          setPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isNativeVideo, playing, video.durationSec]);

  const progressPct = Math.min(100, Math.round((elapsed / Math.max(1, video.durationSec)) * 100));

  return (
    <div className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col">
      {isNativeVideo ? (
        <video
          controls
          poster={video.posterUrl}
          src={video.videoUrl}
          className="w-full aspect-video bg-stone-900 object-cover"
        />
      ) : (
        <div className="relative aspect-video bg-stone-900 overflow-hidden">
          <ResilientImage
            src={video.posterUrl}
            alt={video.titleEn}
            className={`w-full h-full object-cover transition-transform duration-1000 ${
              playing ? 'scale-105' : 'scale-100'
            }`}
            fallbackLabel={video.titleEn}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20 flex flex-col justify-between p-4 text-white">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium capitalize">{video.category.replace('_', ' ')}</span>
              <span className="tabular-nums">
                0:{String(elapsed).padStart(2, '0')} / 0:{String(video.durationSec).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="w-12 h-12 rounded-full bg-white/90 text-stone-900 hover:bg-white flex items-center justify-center transition-transform cursor-pointer"
                aria-label={playing ? 'Pause video' : 'Play video'}
              >
                {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ms-0.5" />}
              </button>
            </div>

            <div className="space-y-2">
              {playing && (
                <p className="text-xs text-emerald-200 font-medium">
                  {lang === 'ur'
                    ? 'باورچی خانے کی صفائی، تازہ مصالحہ جات اور پکانے کا اصل عمل جاری ہے...'
                    : 'Showing kitchen hygiene check, fresh whole spices & slow-cooked preparation...'}
                </p>
              )}
              <div className="w-full h-1.5 bg-white/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="p-4">
        <p className="text-sm font-semibold text-stone-900">
          {lang === 'ur' ? video.titleUr : video.titleEn}
        </p>
        <p className="text-xs text-stone-500 mt-1">
          {lang === 'ur' ? 'گھریلو باورچی خانے کی ویڈیو' : 'Home Kitchen Preparation Video'} · {video.durationSec}s
        </p>
      </div>
    </div>
  );
}

export function ChefProfilePage({ chefId, initialTab }: { chefId: string; initialTab?: string }) {
  const {
    lang,
    chefs,
    cities,
    cultures,
    menuCategories,
    reviews,
    user,
    navigate,
    addToCart,
    toggleFavoriteChef,
    refreshData,
    showToast,
  } = useMarketplace();

  const chef = chefs.find((c) => c.id === chefId);
  const [activeTab, setActiveTab] = useState(initialTab || 'menu');
  const [selectedMenuCategory, setSelectedMenuCategory] = useState('All');

  // Website chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatText, setChatText] = useState('');
  const [chatName, setChatName] = useState(user?.name || '');

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotoUrl, setReviewPhotoUrl] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Order inquiry modal state
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryText, setInquiryText] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState(user?.phone || '');
  const [inquiryName, setInquiryName] = useState(user?.name || '');

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!chef) return;
    apiFetch<{ messages: ChatMessage[] }>(`/api/chats/${chef.id}`)
      .then((res) => setChatMessages(res.messages))
      .catch(() => {});
  }, [chef]);

  if (!chef) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-stone-600">Home Chef profile not found.</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'explore' })}
          className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
        >
          {t(lang, 'navChefs')}
        </button>
      </div>
    );
  }

  const city = cities.find((c) => c.id === chef.cityId);
  const area = city?.neighborhoods.find((n) => n.id === chef.neighborhoodId);
  const culture = cultures.find((cu) => cu.id === chef.cultureId);
  const chefReviews = reviews.filter((r) => r.chefId === chef.id);
  const isFav = user?.favoriteChefIds?.includes(chef.id);

  const filteredMenu = useMemo(() => {
    if (selectedMenuCategory === 'All') return chef.menu;
    return chef.menu.filter((m) => m.category === selectedMenuCategory);
  }, [chef.menu, selectedMenuCategory]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    try {
      const res = await apiFetch<{ message: ChatMessage }>(`/api/chats/${chef.id}`, {
        method: 'POST',
        body: JSON.stringify({
          text: chatText,
          customerName: chatName || user?.name || 'Customer',
          senderRole: user?.id === chef.userId ? 'chef' : 'customer',
        }),
      });
      setChatMessages((prev) => [...prev, res.message]);
      setChatText('');
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await apiFetch('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          chefId: chef.id,
          customerName: user?.name || 'Customer',
          rating: reviewRating,
          comment: reviewComment,
          foodPhotoUrl: reviewPhotoUrl || undefined,
        }),
      });
      setReviewComment('');
      setReviewPhotoUrl('');
      await refreshData();
      showToast(lang === 'ur' ? 'آپ کا تبصرہ محفوظ ہو گیا' : 'Thank you! Your review has been published.');
    } catch (err) {
      showToast((err as Error).message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleOrderInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryText.trim() || !inquiryPhone.trim()) return;
    try {
      await apiFetch('/api/support', {
        method: 'POST',
        body: JSON.stringify({
          name: inquiryName || user?.name || 'Customer',
          contact: inquiryPhone,
          category: 'chef_inquiry',
          subject: `Order Inquiry for ${chef.fullName}`,
          message: inquiryText,
        }),
      });
      setInquiryOpen(false);
      setInquiryText('');
      showToast(lang === 'ur' ? 'آپ کی انکوائری شیف کو بھیج دی گئی ہے۔' : 'Order inquiry sent! Chef will respond via WhatsApp/chat.');
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  const tabs = [
    { id: 'menu', label: lang === 'ur' ? 'مکمل فوڈ مینو' : 'Complete Food Menu' },
    { id: 'about', label: lang === 'ur' ? 'شیف کے بارے میں' : 'About the Chef' },
    { id: 'gallery', label: lang === 'ur' ? 'کچن گیلری' : 'Kitchen Gallery' },
    { id: 'videos', label: lang === 'ur' ? 'کوکنگ ویڈیوز' : 'Cooking Videos' },
    { id: 'specialties', label: lang === 'ur' ? 'خصوصیات اور عدم دستیابی' : 'Specialties & Unavailable' },
    { id: 'reviews', label: `${lang === 'ur' ? 'کسٹمر ریویوز' : 'Reviews'} (${chefReviews.length})` },
    { id: 'availability', label: lang === 'ur' ? 'اوقات اور آرڈرز' : 'Availability & Orders' },
    { id: 'contact', label: lang === 'ur' ? 'رابطہ اور چیٹ' : 'Contact & Chat' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <button
        type="button"
        onClick={() => navigate({ page: 'explore' })}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{t(lang, 'navChefs')}</span>
      </button>

      {/* Chef Profile Header Card */}
      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
            <ResilientImage
              src={chef.profileImageUrl}
              alt={chef.fullName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-stone-200 shrink-0"
              fallbackLabel={chef.fullName}
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
                {chef.isVerifiedChef && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                    <ShieldCheck className="w-4 h-4" />
                    {t(lang, 'verifiedChef')}
                  </span>
                )}
                {chef.isVerifiedKitchen && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t(lang, 'verifiedKitchen')}
                    </span>
                  </>
                )}
                {chef.isChefOfMonth && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-orange-700">{t(lang, 'chefOfMonth')}</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
                {lang === 'ur' ? chef.fullNameUr : chef.fullName}
              </h1>

              <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  {area ? (lang === 'ur' ? area.nameUr : area.nameEn) : ''}, {city ? (lang === 'ur' ? city.nameUr : city.nameEn) : ''}
                </span>
                <span aria-hidden="true">·</span>
                <span>{culture ? (lang === 'ur' ? culture.nameUr : culture.nameEn) : ''}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-stone-900 tabular-nums">
                  <Star className="w-4 h-4 fill-orange-500 text-orange-500" />
                  {chef.rating.toFixed(1)} ({chef.reviewCount} {t(lang, 'reviewsLabel')})
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{chef.completedOrders} {t(lang, 'ordersCompleted')}</span>
              </div>

              <p className="text-sm text-stone-600 max-w-2xl">
                {lang === 'ur' ? chef.shortIntroUr : chef.shortIntroEn}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={`https://wa.me/${chef.whatsapp}?text=${encodeURIComponent(`Assalam-o-Alaikum ${chef.fullName}, I found your kitchen on GharKaZaiqa and would like to inquire about ordering.`)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`tel:${chef.mobile}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-stone-800 bg-white border border-stone-300 hover:bg-stone-100 rounded-lg transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>{lang === 'ur' ? 'کال کریں' : 'Call Chef'}</span>
            </a>
            <button
              type="button"
              onClick={() => toggleFavoriteChef(chef.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-stone-100 rounded-lg cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-orange-500 text-orange-500' : ''}`} />
              <span>{isFav ? (lang === 'ur' ? 'محفوظ' : 'Saved') : (lang === 'ur' ? 'محفوظ کریں' : 'Save')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-stone-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-emerald-700 text-white'
                : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: Complete Food Menu */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedMenuCategory('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                selectedMenuCategory === 'All'
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
              }`}
            >
              {lang === 'ur' ? 'تمام اقسام' : 'All Categories'}
            </button>
            {menuCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedMenuCategory(cat.nameEn)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  selectedMenuCategory === cat.nameEn
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                }`}
              >
                {lang === 'ur' ? cat.nameUr : cat.nameEn}
              </button>
            ))}
          </div>

          {filteredMenu.length === 0 ? (
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-8 text-center text-sm text-stone-600">
              {lang === 'ur' ? 'اس کیٹیگری میں ابھی کوئی ڈش موجود نہیں۔' : 'No menu items listed under this category yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredMenu.map((item) => (
                <div key={item.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col sm:flex-row">
                  <div className="sm:w-44 aspect-[4/3] sm:aspect-auto bg-stone-100 shrink-0">
                    <ResilientImage
                      src={item.imageUrl || chef.profileImageUrl}
                      alt={item.nameEn}
                      className="w-full h-full object-cover"
                      fallbackLabel={item.nameEn}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500">
                        <span className="font-semibold text-emerald-800">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.isAvailable ? 'Available' : 'Unavailable'}</span>
                      </div>

                      <h3 className="text-base font-bold text-stone-900">
                        {lang === 'ur' ? item.nameUr : item.nameEn}
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {lang === 'ur' ? item.descriptionUr : item.descriptionEn}
                      </p>

                      <div className="text-xs text-stone-500 space-y-0.5 pt-1">
                        <p>
                          <strong className="text-stone-700">{lang === 'ur' ? 'مقدار:' : 'Portion:'}</strong> {item.portionSize} ·{' '}
                          <strong className="text-stone-700">{lang === 'ur' ? 'کم از کم آرڈر:' : 'Min Order:'}</strong> {item.minOrderQty} ·{' '}
                          <strong className="text-stone-700">{lang === 'ur' ? 'تیاری:' : 'Prep:'}</strong> {item.prepTimeMinutes}m
                        </p>
                        {item.ingredients.length > 0 && (
                          <p className="line-clamp-1">
                            <strong className="text-stone-700">{lang === 'ur' ? 'اجزاء:' : 'Ingredients:'}</strong>{' '}
                            {item.ingredients.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                      <span className="text-base font-bold text-stone-900 tabular-nums">
                        {formatPkr(item.pricePkr)}
                      </span>
                      <button
                        type="button"
                        disabled={!item.isAvailable}
                        onClick={() => addToCart(item, chef)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:bg-stone-300 rounded-lg cursor-pointer"
                      >
                        {item.isAvailable ? t(lang, 'addToCart') : (lang === 'ur' ? 'دستیاب نہیں' : 'Out of Stock')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: About the Chef */}
      {activeTab === 'about' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-stone-900">
              {lang === 'ur' ? 'شیف کا تعارف اور تجربہ' : 'About the Home Chef'}
            </h2>
            <p className="text-sm text-stone-700 leading-relaxed">
              {lang === 'ur' ? chef.aboutUr : chef.aboutEn}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-100 text-sm">
              <div>
                <p className="text-xs text-stone-500">{lang === 'ur' ? 'پکانے کا تجربہ' : 'Cooking Experience'}</p>
                <p className="font-semibold text-stone-900 mt-0.5 tabular-nums">{chef.experienceYears} {lang === 'ur' ? 'سال' : 'Years'}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">{lang === 'ur' ? 'بولی جانے والی زبانیں' : 'Languages Spoken'}</p>
                <p className="font-semibold text-stone-900 mt-0.5">{chef.languagesSpoken.join(', ')}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">{lang === 'ur' ? 'علاقہ اور عمومی مقام' : 'City & General Area'}</p>
                <p className="font-semibold text-stone-900 mt-0.5">{chef.generalLocation}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">{lang === 'ur' ? 'خصوصی مہارت' : 'Special Cooking Skills'}</p>
                <p className="font-semibold text-stone-900 mt-0.5">{chef.specialSkills.join(' · ')}</p>
              </div>
            </div>
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-base text-stone-900">
              {lang === 'ur' ? 'تصدیق اور معیار' : 'Verification & Trust'}
            </h3>
            <ul className="space-y-3 text-sm text-stone-700">
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{chef.isVerifiedChef ? 'Identity verified by GharKaZaiqa admin team' : 'Verification under review'}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{chef.isVerifiedKitchen ? 'Home kitchen hygiene & packaging inspected' : 'Kitchen check scheduled'}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <span>{lang === 'ur' ? 'رازداری کے لیے گھر کا عین پتہ خفیہ رکھا جاتا ہے۔' : 'Exact residential street address kept private for family safety.'}</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB: Kitchen Gallery */}
      {activeTab === 'gallery' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-stone-900">
            {lang === 'ur' ? 'کچن، صفائی، آلات اور پیکنگ کی تصاویر' : 'Kitchen Hygiene, Cooking Area & Packaging Gallery'}
          </h2>
          {chef.kitchenGallery.length === 0 ? (
            <p className="text-sm text-stone-600">No kitchen gallery photos uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {chef.kitchenGallery.map((photo) => (
                <div key={photo.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                  <div className="aspect-[4/3] bg-stone-100">
                    <ResilientImage
                      src={photo.url}
                      alt={photo.captionEn}
                      className="w-full h-full object-cover"
                      fallbackLabel={photo.captionEn}
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold text-emerald-800 capitalize">{photo.category.replace('_', ' ')}</p>
                    <p className="text-sm text-stone-800 mt-1">{lang === 'ur' ? photo.captionUr : photo.captionEn}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Cooking Videos */}
      {activeTab === 'videos' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-stone-900">
              {lang === 'ur' ? 'کوکنگ اور کچن کی ویڈیوز' : 'Home Kitchen & Cooking Videos'}
            </h2>
            <span className="text-xs text-stone-500 inline-flex items-center gap-1">
              <Video className="w-4 h-4 text-orange-600" />
              {chef.cookingVideos.length} {lang === 'ur' ? 'ویڈیوز' : 'videos'}
            </span>
          </div>
          {chef.cookingVideos.length === 0 ? (
            <p className="text-sm text-stone-600">No cooking videos uploaded by this chef yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {chef.cookingVideos.map((vid) => (
                <VideoPlayerCard key={vid.id} video={vid} lang={lang} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Specialties ("What Can I Cook?") & "Currently Not Available" */}
      {activeTab === 'specialties' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-stone-900">
              {lang === 'ur' ? 'میں کیا پکا سکتی ہوں؟ (میری مہارتیں)' : 'My Cooking Specialties (What I Can Cook)'}
            </h2>
            <ul className="space-y-2.5">
              {chef.canCookDishes.map((dish) => (
                <li key={dish} className="flex items-center gap-2.5 text-sm text-stone-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{dish}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-stone-900">
              {lang === 'ur' ? 'فی الحال دستیاب نہیں (جو میں نہیں بناتی)' : 'Currently Not Available (What I Cannot Cook)'}
            </h2>
            <p className="text-xs text-stone-500">
              {lang === 'ur'
                ? 'شیف اپنے اسٹوڈیو سے اس فہرست کو کسی بھی وقت تبدیل کر سکتی ہیں۔'
                : 'Editable directly by the chef from her Chef Studio.'}
            </p>
            <ul className="space-y-2.5">
              {chef.cannotCookDishes.length === 0 ? (
                <li className="text-sm text-stone-500">No restrictions listed.</li>
              ) : (
                chef.cannotCookDishes.map((dish) => (
                  <li key={dish} className="flex items-center gap-2.5 text-sm text-stone-700">
                    <XCircle className="w-4 h-4 text-stone-400 shrink-0" />
                    <span>{dish}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}

      {/* TAB: Customer Reviews */}
      {activeTab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-display text-xl font-bold text-stone-900">
              {lang === 'ur' ? 'کسٹمر کی آراء اور تصاویر' : 'Customer Reviews & Photos'}
            </h2>
            {chefReviews.length === 0 ? (
              <p className="text-sm text-stone-600">No reviews yet. Be the first to review after ordering!</p>
            ) : (
              chefReviews.map((rev) => (
                <div key={rev.id} className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{rev.customerName}</p>
                      <p className="text-xs text-stone-500">
                        {new Date(rev.createdAt).toLocaleDateString()}
                        {rev.verifiedPurchase && (
                          <>
                            {' · '}
                            <span className="text-emerald-700 font-medium">Verified Purchase</span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-orange-500 text-sm font-bold tabular-nums">
                      <Star className="w-4 h-4 fill-orange-500" />
                      <span>{rev.rating}.0</span>
                    </div>
                  </div>
                  <p className="text-sm text-stone-700">{rev.comment}</p>
                  {rev.foodPhotoUrl && (
                    <ResilientImage
                      src={rev.foodPhotoUrl}
                      alt="Customer dish photo"
                      className="w-40 h-28 rounded-lg object-cover border border-stone-200"
                      fallbackLabel="Customer Order"
                    />
                  )}
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSubmitReview} className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-4 h-fit">
            <h3 className="font-semibold text-base text-stone-900">
              {lang === 'ur' ? 'اپنا تبصرہ اور ریٹنگ دیں' : 'Leave a Rating & Review'}
            </h3>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Rating</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Your Review</label>
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share taste, hygiene, packaging, and delivery experience..."
                className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Food Photo (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await uploadMediaFile(file);
                    setReviewPhotoUrl(url);
                  }
                }}
                className="text-xs text-stone-600"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      )}

      {/* TAB: Availability & Orders */}
      {activeTab === 'availability' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div className="space-y-1">
            <p className="text-xs text-stone-500 flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-emerald-700" /> Available Days</p>
            <p className="font-semibold text-stone-900">{chef.availableDays.join(', ')}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-stone-500 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emerald-700" /> Timings</p>
            <p className="font-semibold text-stone-900">{chef.availableTimings}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-stone-500">Daily Order Capacity</p>
            <p className="font-semibold text-stone-900 tabular-nums">{chef.dailyCapacity} orders / day</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-stone-500 flex items-center gap-1"><Truck className="w-3.5 h-3.5 text-orange-600" /> Fulfillment</p>
            <p className="font-semibold text-stone-900">
              {chef.deliveryAvailable ? `Delivery (${formatPkr(chef.deliveryFeePkr)})` : 'No Delivery'} ·{' '}
              {chef.pickupAvailable ? 'Pickup Available' : 'Delivery Only'}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-stone-500">Advance Booking</p>
            <p className="font-semibold text-stone-900">{chef.advanceBooking ? 'Supported (1–7 days ahead)' : 'Same-day only'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-stone-500">Custom Food Orders</p>
            <p className="font-semibold text-stone-900">{chef.customOrders ? 'Yes, custom spice & dietary requests' : 'Menu only'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-stone-500">Event & Catering Orders</p>
            <p className="font-semibold text-stone-900">{chef.cateringOrders ? 'Yes, small & family events' : 'Individual meals only'}</p>
          </div>
        </div>
      )}

      {/* TAB: Contact Information & Website Chat */}
      {activeTab === 'contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-stone-900">
              {lang === 'ur' ? 'شیف سے براہِ راست رابطہ' : 'Direct Contact & Order Inquiry'}
            </h2>
            <p className="text-sm text-stone-600">
              {lang === 'ur'
                ? 'شیف کی حفاظت اور رازداری کے پیشِ نظر گھر کا عین پتہ صرف آرڈر کنفرم ہونے کے بعد فراہم کیا جاتا ہے۔'
                : 'For home chef privacy, only the general neighborhood is displayed publicly.'}
            </p>
            <div className="space-y-2 text-sm">
              <p><strong>General Location:</strong> {chef.generalLocation}</p>
              <p><strong>Mobile:</strong> {chef.mobile}</p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`https://wa.me/${chef.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Chef</span>
              </a>
              <a
                href={`tel:${chef.mobile}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-stone-800 border border-stone-300 rounded-lg hover:bg-stone-50"
              >
                <Phone className="w-4 h-4" />
                <span>Call {chef.mobile}</span>
              </a>
              <button
                type="button"
                onClick={() => setInquiryOpen((v) => !v)}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
              >
                Send Order Inquiry
              </button>
            </div>

            {inquiryOpen && (
              <form onSubmit={handleOrderInquiry} className="pt-4 border-t border-stone-200 space-y-3">
                <input
                  type="text"
                  required
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  placeholder="Your Mobile / WhatsApp"
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                />
                <textarea
                  rows={3}
                  required
                  value={inquiryText}
                  onChange={(e) => setInquiryText(e.target.value)}
                  placeholder="Describe dish, guest count, preferred date..."
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </form>
            )}
          </div>

          {/* Live Website Chat */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-6 flex flex-col justify-between gap-4">
            <h3 className="font-semibold text-base text-stone-900">
              {lang === 'ur' ? 'ویب سائٹ چیٹ' : 'Website Chat with Chef'}
            </h3>
            <div className="bg-white border border-stone-200 rounded-lg p-4 h-64 overflow-y-auto space-y-3">
              {chatMessages.length === 0 ? (
                <p className="text-xs text-stone-500">Start a conversation with {chef.fullName}.</p>
              ) : (
                chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-lg text-xs max-w-[85%] ${
                      msg.senderRole === 'chef'
                        ? 'bg-emerald-50 text-stone-900 me-auto'
                        : 'bg-orange-50 text-stone-900 ms-auto'
                    }`}
                  >
                    <p className="font-semibold text-[11px] text-stone-500 mb-0.5">
                      {msg.senderRole === 'chef' ? chef.fullName : msg.customerName}
                    </p>
                    <p>{msg.text}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendChat} className="space-y-2">
              {!user && (
                <input
                  type="text"
                  value={chatName}
                  onChange={(e) => setChatName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg"
                />
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder={lang === 'ur' ? 'شیف کو پیغام لکھیں...' : 'Ask about spice level, timings, or custom dishes...'}
                  className="flex-1 px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

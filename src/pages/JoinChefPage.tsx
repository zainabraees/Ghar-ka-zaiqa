import { useMemo, useState } from 'react';
import { CheckCircle2, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import type { CookingVideo, KitchenPhoto, MenuItem } from '../types/marketplace.ts';
import { apiFetch, uploadMediaFile } from '../utils/api.ts';

interface DraftMenuItem {
  nameEn: string;
  nameUr: string;
  descriptionEn: string;
  category: string;
  pricePkr: number;
  portionSize: string;
  ingredients: string;
  prepTimeMinutes: number;
  minOrderQty: number;
  isVegetarian: boolean;
  imageUrl: string;
}

export function JoinChefPage() {
  const { lang, cities, cultures, menuCategories, loginWithToken, navigate, showToast } = useMarketplace();

  const [fullName, setFullName] = useState('');
  const [fullNameUr, setFullNameUr] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cityId, setCityId] = useState('quetta');
  const [neighborhoodId, setNeighborhoodId] = useState('qta-brewery');
  const [generalLocation, setGeneralLocation] = useState('');
  const [cultureId, setCultureId] = useState('balochi');
  const [experienceYears, setExperienceYears] = useState(5);
  const [shortIntroEn, setShortIntroEn] = useState('');
  const [canCookText, setCanCookText] = useState('Balochi Sajji, Biryani, Karahi, Homemade Roti');
  const [cannotCookText, setCannotCookText] = useState('Fast food burgers, Bakery fondant cakes');
  const [availableDays, setAvailableDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [availableTimings, setAvailableTimings] = useState('11:00 AM – 8:30 PM');
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [pickupAvailable, setPickupAvailable] = useState(true);
  const [deliveryFeePkr, setDeliveryFeePkr] = useState(150);

  const [profileImageUrl, setProfileImageUrl] = useState('');
  const [kitchenGallery, setKitchenGallery] = useState<KitchenPhoto[]>([]);
  const [cookingVideos, setCookingVideos] = useState<CookingVideo[]>([]);
  const [idVerificationDocUrl, setIdVerificationDocUrl] = useState('');

  const [menuDrafts, setMenuDrafts] = useState<DraftMenuItem[]>([
    {
      nameEn: '',
      nameUr: '',
      descriptionEn: '',
      category: 'Traditional Food',
      pricePkr: 950,
      portionSize: 'Serves 2–3',
      ingredients: 'Fresh Chicken, Basmati Rice, Homemade Spices',
      prepTimeMinutes: 45,
      minOrderQty: 1,
      isVegetarian: false,
      imageUrl: '',
    },
  ]);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedChefId, setSubmittedChefId] = useState<string | null>(null);

  const areas = useMemo(() => {
    return cities.find((c) => c.id === cityId)?.neighborhoods || [];
  }, [cities, cityId]);

  const handleCityChange = (nextCity: string) => {
    setCityId(nextCity);
    const firstArea = cities.find((c) => c.id === nextCity)?.neighborhoods[0]?.id || '';
    setNeighborhoodId(firstArea);
  };

  const handleToggleDay = (day: string) => {
    setAvailableDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const handleUploadProfile = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadMediaFile(file);
      setProfileImageUrl(url);
      showToast('Profile picture uploaded');
    } catch (err) {
      showToast((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleUploadKitchenPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded: KitchenPhoto[] = [];
      for (const f of Array.from(files)) {
        const url = await uploadMediaFile(f);
        uploaded.push({
          id: `kg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url,
          category: 'kitchen',
          captionEn: f.name.replace(/\.[^.]+$/, ''),
          captionUr: 'گھریلو باورچی خانے کی تصویر',
        });
      }
      setKitchenGallery((prev) => [...prev, ...uploaded]);
      showToast(`${uploaded.length} kitchen photo(s) uploaded`);
    } catch (err) {
      showToast((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleUploadCookingVideo = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file);
      setCookingVideos((prev) => [
        ...prev,
        {
          id: `vid-${Date.now()}`,
          titleEn: file.name.replace(/\.[^.]+$/, ''),
          titleUr: 'گھریلو کوکنگ ویڈیو',
          category: 'cooking',
          videoUrl: url,
          durationSec: 15,
        },
      ]);
      showToast('Cooking video uploaded');
    } catch (err) {
      showToast((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const validMenu: Partial<MenuItem>[] = menuDrafts
        .filter((m) => m.nameEn.trim())
        .map((m, idx) => ({
          id: `menu-new-${idx + 1}`,
          nameEn: m.nameEn.trim(),
          nameUr: m.nameUr.trim() || m.nameEn.trim(),
          descriptionEn: m.descriptionEn.trim() || 'Freshly prepared homemade dish.',
          descriptionUr: m.descriptionEn.trim() || 'گھر کا بنا تازہ کھانا۔',
          category: m.category,
          pricePkr: Number(m.pricePkr) || 800,
          portionSize: m.portionSize || 'Serves 2',
          ingredients: m.ingredients.split(',').map((s) => s.trim()).filter(Boolean),
          prepTimeMinutes: Number(m.prepTimeMinutes) || 45,
          isAvailable: true,
          minOrderQty: Number(m.minOrderQty) || 1,
          isVegetarian: m.isVegetarian,
          imageUrl: m.imageUrl || undefined,
        }));

      const res = await apiFetch<{
        chef: { id: string };
        token: string;
        user: Parameters<typeof loginWithToken>[1];
      }>('/api/chefs/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          fullNameUr: fullNameUr || fullName,
          mobile,
          whatsapp: whatsapp || mobile,
          email: email || undefined,
          password: password || undefined,
          cityId,
          neighborhoodId,
          generalLocation,
          cultureId,
          experienceYears,
          shortIntroEn,
          shortIntroUr: shortIntroEn,
          profileImageUrl: profileImageUrl || undefined,
          kitchenGallery,
          cookingVideos,
          idVerificationDocUrl: idVerificationDocUrl || 'uploaded-id-doc',
          canCookDishes: canCookText.split(',').map((s) => s.trim()).filter(Boolean),
          cannotCookDishes: cannotCookText.split(',').map((s) => s.trim()).filter(Boolean),
          availableDays,
          availableTimings,
          deliveryAvailable,
          pickupAvailable,
          deliveryFeePkr,
          specialDishEn: validMenu[0]?.nameEn || 'Traditional Homemade Meal',
          menu: validMenu,
        }),
      });

      await loginWithToken(res.token, res.user);
      setSubmittedChefId(res.chef.id);
      showToast('Registration submitted! Pending admin approval.');
    } catch (err) {
      showToast((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedChefId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-5">
        <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
        <h1 className="font-display text-3xl font-bold text-stone-900">
          {lang === 'ur' ? 'رجسٹریشن کامیابی سے موصول ہو گئی!' : 'Home Chef Application Submitted!'}
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          {lang === 'ur'
            ? 'آپ کی پروفائل فی الحال ایڈمن کی منظوری کی منتظر ہے۔ منظوری کے بعد آپ کا کچن شہری فہرست میں شائع ہو جائے گا۔'
            : 'Your profile is currently pending verification and approval by our Admin team. You can still manage your menu and kitchen gallery in Chef Studio right now.'}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'chef-studio' })}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
          >
            Open Chef Studio
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="px-5 py-2.5 text-sm font-semibold text-stone-700 border border-stone-300 rounded-lg cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>{lang === 'ur' ? 'خواتین ہوم شیف رجسٹریشن' : 'Women Home Chef Registration'}</span>
        </p>
        <h1 className="font-display text-3xl font-bold text-stone-900">
          {lang === 'ur' ? 'اپنے گھریلو باورچی خانے سے روزگار شروع کریں' : 'Register Your Home Kitchen on GharKaZaiqa'}
        </h1>
        <p className="text-sm text-stone-600">
          {lang === 'ur'
            ? 'اپنی معلومات، کچن کی تصاویر، ویڈیوز اور مینو اپ لوڈ کریں۔ ایڈمن کی تصدیق کے بعد آپ کی پروفائل لائیو ہو جائے گی۔'
            : 'Complete your profile, upload kitchen & food photos, cooking videos, and menu prices. Profiles remain pending until approved by Admin.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 1. Personal & Location */}
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-stone-900">1. Personal & Location Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Full Name (English) *</label>
              <input required type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g., Zainab Baloch" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Full Name (Urdu - Optional)</label>
              <input type="text" value={fullNameUr} onChange={(e) => setFullNameUr(e.target.value)} placeholder="مثلاً زینب بلوچ" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" dir="rtl" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Mobile Number *</label>
              <input required type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="03xx-xxxxxxx" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">WhatsApp Number *</label>
              <input required type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="923xx-xxxxxxx" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Email (Optional)</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="chef@example.pk" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Account Password *</label>
              <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">City *</label>
              <select value={cityId} onChange={(e) => handleCityChange(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg">
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.nameEn} ({c.nameUr})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Area / Neighborhood *</label>
              <select value={neighborhoodId} onChange={(e) => setNeighborhoodId(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg">
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>{a.nameEn} ({a.nameUr})</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-stone-700 mb-1">General Location (Privacy-Safe Landmark Only) *</label>
              <input required type="text" value={generalLocation} onChange={(e) => setGeneralLocation(e.target.value)} placeholder="e.g., Near Brewery Road Main Stop, Quetta (Exact home address stays private)" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Primary Food Culture *</label>
              <select value={cultureId} onChange={(e) => setCultureId(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg">
                {cultures.map((cu) => (
                  <option key={cu.id} value={cu.id}>{cu.nameEn} ({cu.nameUr})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Cooking Experience (Years) *</label>
              <input type="number" min={1} max={60} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-stone-700 mb-1">Short Introduction *</label>
              <textarea required rows={3} value={shortIntroEn} onChange={(e) => setShortIntroEn(e.target.value)} placeholder="Describe your homemade cooking background, hygiene standards, and signature dishes..." className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
          </div>
        </div>

        {/* 2. Photos, Kitchen Gallery, Videos & Verification Docs */}
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-stone-900">2. Photos, Kitchen Gallery, Cooking Videos & ID Verification</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div className="border border-stone-200 rounded-lg p-4 space-y-2">
              <label className="block text-xs font-semibold text-stone-800">Profile Picture</label>
              <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleUploadProfile(e.target.files[0])} className="text-xs text-stone-600" />
              {profileImageUrl && <p className="text-xs text-emerald-700">Uploaded: {profileImageUrl}</p>}
            </div>

            <div className="border border-stone-200 rounded-lg p-4 space-y-2">
              <label className="block text-xs font-semibold text-stone-800">Identity Verification Document (CNIC - Admin Only)</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setUploading(true);
                    const url = await uploadMediaFile(file);
                    setIdVerificationDocUrl(url);
                    setUploading(false);
                  }
                }}
                className="text-xs text-stone-600"
              />
              {idVerificationDocUrl && <p className="text-xs text-emerald-700">Verification document attached securely.</p>}
            </div>

            <div className="border border-stone-200 rounded-lg p-4 space-y-2">
              <label className="block text-xs font-semibold text-stone-800 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-emerald-700" />
                <span>Kitchen & Cleanliness Pictures (Multiple)</span>
              </label>
              <input type="file" accept="image/*" multiple onChange={(e) => handleUploadKitchenPhotos(e.target.files)} className="text-xs text-stone-600" />
              <p className="text-xs text-stone-500">{kitchenGallery.length} photo(s) uploaded</p>
            </div>

            <div className="border border-stone-200 rounded-lg p-4 space-y-2">
              <label className="block text-xs font-semibold text-stone-800 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-orange-600" />
                <span>Cooking & Kitchen Videos (MP4 / WebM)</span>
              </label>
              <input type="file" accept="video/*" onChange={(e) => handleUploadCookingVideo(e.target.files?.[0])} className="text-xs text-stone-600" />
              <p className="text-xs text-stone-500">{cookingVideos.length} video(s) uploaded</p>
            </div>
          </div>
          {uploading && <p className="text-xs text-orange-700">Uploading media file...</p>}
        </div>

        {/* 3. Specialties, Unavailable & Schedule */}
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-stone-900">3. Cooking Specialties, Unavailable Dishes & Availability</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">My Cooking Specialties (comma separated)</label>
              <textarea rows={2} value={canCookText} onChange={(e) => setCanCookText(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Currently Not Available / Cannot Cook (comma separated)</label>
              <textarea rows={2} value={cannotCookText} onChange={(e) => setCannotCookText(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Available Days</label>
              <div className="flex flex-wrap gap-1.5">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleToggleDay(d)}
                    className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
                      availableDays.includes(d)
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-stone-600 border-stone-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Available Timings</label>
              <input type="text" value={availableTimings} onChange={(e) => setAvailableTimings(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
            <div className="flex items-center gap-4 text-xs text-stone-700">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={deliveryAvailable} onChange={(e) => setDeliveryAvailable(e.target.checked)} />
                <span>Home Delivery Available</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={pickupAvailable} onChange={(e) => setPickupAvailable(e.target.checked)} />
                <span>Pickup Available</span>
              </label>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Delivery Fee (PKR)</label>
              <input type="number" min={0} value={deliveryFeePkr} onChange={(e) => setDeliveryFeePkr(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            </div>
          </div>
        </div>

        {/* 4. Menu Builder */}
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-stone-900">4. Initial Food Menu & Prices (PKR)</h2>
            <button
              type="button"
              onClick={() =>
                setMenuDrafts((prev) => [
                  ...prev,
                  {
                    nameEn: '',
                    nameUr: '',
                    descriptionEn: '',
                    category: 'Traditional Food',
                    pricePkr: 850,
                    portionSize: 'Serves 2',
                    ingredients: '',
                    prepTimeMinutes: 45,
                    minOrderQty: 1,
                    isVegetarian: false,
                    imageUrl: '',
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-800 border border-emerald-200 rounded-lg hover:bg-emerald-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Dish</span>
            </button>
          </div>

          <div className="space-y-4">
            {menuDrafts.map((item, idx) => (
              <div key={idx} className="bg-stone-50 border border-stone-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-700">Dish #{idx + 1}</span>
                  {menuDrafts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setMenuDrafts((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required={idx === 0}
                    type="text"
                    value={item.nameEn}
                    onChange={(e) => setMenuDrafts((prev) => prev.map((m, i) => (i === idx ? { ...m, nameEn: e.target.value } : m)))}
                    placeholder="Dish Name (English) *"
                    className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
                  />
                  <select
                    value={item.category}
                    onChange={(e) => setMenuDrafts((prev) => prev.map((m, i) => (i === idx ? { ...m, category: e.target.value } : m)))}
                    className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
                  >
                    {menuCategories.map((cat) => (
                      <option key={cat.id} value={cat.nameEn}>{cat.nameEn}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={50}
                    value={item.pricePkr}
                    onChange={(e) => setMenuDrafts((prev) => prev.map((m, i) => (i === idx ? { ...m, pricePkr: Number(e.target.value) } : m)))}
                    placeholder="Price PKR"
                    className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={item.portionSize}
                    onChange={(e) => setMenuDrafts((prev) => prev.map((m, i) => (i === idx ? { ...m, portionSize: e.target.value } : m)))}
                    placeholder="Portion Size"
                    className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={item.ingredients}
                    onChange={(e) => setMenuDrafts((prev) => prev.map((m, i) => (i === idx ? { ...m, ingredients: e.target.value } : m)))}
                    placeholder="Key Ingredients"
                    className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
                  />
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={item.descriptionEn}
                      onChange={(e) => setMenuDrafts((prev) => prev.map((m, i) => (i === idx ? { ...m, descriptionEn: e.target.value } : m)))}
                      placeholder="Short description..."
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await uploadMediaFile(file);
                          setMenuDrafts((prev) => prev.map((m, i) => (i === idx ? { ...m, imageUrl: url } : m)));
                        }
                      }}
                      className="text-xs text-stone-600 w-full"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || uploading}
          className="w-full py-3.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-400 rounded-xl transition-colors cursor-pointer"
        >
          {submitting ? 'Submitting Registration...' : 'Submit Home Chef Registration for Admin Approval'}
        </button>
      </form>
    </div>
  );
}

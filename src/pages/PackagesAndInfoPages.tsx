import { useState } from 'react';
import { Calendar, CheckCircle2, MessageCircle, ShieldCheck, Utensils } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { formatPkr, t } from '../i18n/translations.ts';
import { apiFetch } from '../utils/api.ts';
import { ResilientImage } from '../components/ResilientImage.tsx';

export function PackagesPage() {
  const { lang, packages, cities, cultures, navigate, showToast } = useMarketplace();
  const [filterType, setFilterType] = useState<'all' | 'weekly' | 'monthly' | 'family' | 'catering'>('all');

  // Custom Food Request Form
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cityId, setCityId] = useState('quetta');
  const [cultureId, setCultureId] = useState('balochi');
  const [dishTitle, setDishTitle] = useState('');
  const [servings, setServings] = useState(10);
  const [eventType, setEventType] = useState<'daily_meal' | 'family_gathering' | 'wedding_catering' | 'dietary_special'>('family_gathering');
  const [preferredDate, setPreferredDate] = useState(new Date().toISOString().slice(0, 10));
  const [budgetPkr, setBudgetPkr] = useState(8000);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const visiblePackages = packages.filter((p) => filterType === 'all' || p.type === filterType);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/custom-requests', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerPhone,
          cityId,
          cultureId,
          dishTitle,
          servings,
          eventType,
          preferredDate,
          budgetPkr,
          details,
        }),
      });
      setSubmitted(true);
      setDishTitle('');
      setDetails('');
      showToast('Custom food / catering request submitted!');
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900">
          {t(lang, 'packagesTitle')}
        </h1>
        <p className="text-sm text-stone-600 max-w-2xl">
          {lang === 'ur'
            ? 'روزانہ، ہفتہ وار ٹفن، ماہانہ فیملی سبسکرپشن، شادی بیاہ کیٹرنگ اور خصوصی کھانوں کی فرمائش۔'
            : 'Choose from Weekly Meal Packages, Monthly Family Subscriptions, Family Feasts, and Wedding & Event Catering.'}
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All Packages' },
          { id: 'weekly', label: 'Weekly Meal Packages' },
          { id: 'monthly', label: 'Monthly Subscriptions' },
          { id: 'family', label: 'Family Meal Packages' },
          { id: 'catering', label: 'Wedding & Event Catering' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id as typeof filterType)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              filterType === tab.id ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visiblePackages.map((pkg) => (
          <div key={pkg.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col sm:flex-row">
            <div className="sm:w-48 aspect-[4/3] sm:aspect-auto bg-stone-100 shrink-0">
              <ResilientImage
                src={pkg.imageUrl}
                alt={pkg.titleEn}
                className="w-full h-full object-cover"
                fallbackLabel={pkg.titleEn}
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-emerald-800 uppercase">{pkg.type} · {pkg.cityName}</p>
                <h2 className="font-display text-lg font-bold text-stone-900">
                  {lang === 'ur' ? pkg.titleUr : pkg.titleEn}
                </h2>
                <p className="text-xs text-stone-600">
                  {lang === 'ur' ? pkg.descriptionUr : pkg.descriptionEn}
                </p>
                <ul className="space-y-1 text-xs text-stone-600 pt-1">
                  {pkg.includes.map((inc) => (
                    <li key={inc} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                <div>
                  <p className="text-base font-bold text-stone-900 tabular-nums">{formatPkr(pkg.pricePkr)}</p>
                  <p className="text-[11px] text-stone-500">{pkg.servingsLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'chef', chefId: pkg.chefId, initialTab: 'contact' })}
                  className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
                >
                  Book with {pkg.chefName}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Food Requests & Event Catering Form */}
      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-semibold text-orange-700 flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>Custom Food Requests & Catering</span>
          </p>
          <h2 className="font-display text-2xl font-bold text-stone-900">
            Request a Custom Homemade Menu or Event Catering
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Need sugar-free or low-oil meals, regional specialties for guests, or home-cooked wedding & mehndi trays? Submit your request and our verified home chefs in your city will prepare a custom quote.
          </p>
        </div>

        <form onSubmit={handleRequestSubmit} className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          {submitted && (
            <div className="p-3 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
              Request received! Our team and matching home chefs will reach out to you shortly.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your Full Name *" className="px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            <input required type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="Mobile / WhatsApp *" className="px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            <select value={cityId} onChange={(e) => setCityId(e.target.value)} className="px-3 py-2 text-sm border border-stone-200 rounded-lg">
              {cities.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
            </select>
            <select value={cultureId} onChange={(e) => setCultureId(e.target.value)} className="px-3 py-2 text-sm border border-stone-200 rounded-lg">
              {cultures.map((cu) => <option key={cu.id} value={cu.id}>{cu.nameEn}</option>)}
            </select>
            <input required type="text" value={dishTitle} onChange={(e) => setDishTitle(e.target.value)} placeholder="Requested Dishes / Menu *" className="sm:col-span-2 px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            <select value={eventType} onChange={(e) => setEventType(e.target.value as typeof eventType)} className="px-3 py-2 text-sm border border-stone-200 rounded-lg">
              <option value="daily_meal">Daily / Weekly Meal</option>
              <option value="family_gathering">Family Gathering</option>
              <option value="wedding_catering">Wedding / Mehndi Catering</option>
              <option value="dietary_special">Dietary / Elderly Care Meal</option>
            </select>
            <input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className="px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            <input type="number" min={1} value={servings} onChange={(e) => setServings(Number(e.target.value))} placeholder="Guest Count" className="px-3 py-2 text-sm border border-stone-200 rounded-lg" />
            <input type="number" min={500} value={budgetPkr} onChange={(e) => setBudgetPkr(Number(e.target.value))} placeholder="Approx Budget (PKR)" className="px-3 py-2 text-sm border border-stone-200 rounded-lg" />
          </div>
          <textarea rows={3} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Spice preferences, delivery neighborhood, allergies..." className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
          <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer">
            Submit Custom Request
          </button>
        </form>
      </div>
    </div>
  );
}

export function AboutPage() {
  const { lang, stories, navigate } = useMarketplace();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-3">
        <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>About GharKaZaiqa Pakistan</span>
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900">
          {lang === 'ur'
            ? 'پاکستانی خواتین ہوم شیفس اور خالص گھریلو ذائقوں کا سنگم'
            : 'Empowering Pakistani Women Through Authentic Home Cooking'}
        </h1>
        <p className="text-base text-stone-600 leading-relaxed">
          GharKaZaiqa was created to give talented Pakistani women a dignified, safe, and trusted digital marketplace to share their regional culinary heritage—from Balochi Sajji in Quetta and Hazaragi Mantu to Lahori Karahi and Sindhi Biryani—directly from their own verified home kitchens.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Hygiene & Identity Screening', desc: 'Every home chef submits kitchen cleanliness photos, preparation videos, and CNIC verification reviewed by our admin team before going live.' },
          { title: 'Privacy-First Kitchens', desc: 'Exact residential addresses are never publicly displayed; only general neighborhood landmarks are shared.' },
          { title: 'Cultural Preservation', desc: 'Celebrating 10 distinct Pakistani regional and community cuisines across 12+ cities.' },
        ].map((item) => (
          <div key={item.title} className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-2">
            <Utensils className="w-5 h-5 text-orange-600" />
            <h2 className="font-semibold text-base text-stone-900">{item.title}</h2>
            <p className="text-sm text-stone-600">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-stone-900">{t(lang, 'successStoriesTitle')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stories.map((story) => (
            <div key={story.id} className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
              <p className="text-xs font-semibold text-orange-700">{story.chefName} · {story.cityEn}</p>
              <h3 className="font-semibold text-lg text-stone-900">{lang === 'ur' ? story.titleUr : story.titleEn}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{lang === 'ur' ? story.storyUr : story.storyEn}</p>
              <p className="text-xs font-medium text-emerald-800 tabular-nums">{story.monthlyIncomeGrowth} · {story.ordersCompleted} orders</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-emerald-700 text-white rounded-2xl p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-bold">Ready to share your family recipes?</h3>
          <p className="text-sm text-emerald-100 mt-1">Join hundreds of Pakistani women earning independently from home.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ page: 'join-chef' })}
          className="px-5 py-3 text-sm font-semibold text-emerald-900 bg-white hover:bg-stone-100 rounded-xl whitespace-nowrap cursor-pointer"
        >
          {t(lang, 'joinAsChef')}
        </button>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { lang, showToast } = useMarketplace();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [category, setCategory] = useState<'support' | 'complaint' | 'order_issue'>('support');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/support', {
        method: 'POST',
        body: JSON.stringify({ name, contact, category, subject, message }),
      });
      setSent(true);
      setSubject('');
      setMessage('');
      showToast('Support ticket submitted');
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-4">
        <h1 className="font-display text-3xl font-bold text-stone-900">{t(lang, 'navContact')}</h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          Have a question about an order, chef verification, or partnership? Reach our Pakistan Customer Support desk directly.
        </p>
        <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-3 text-sm">
          <p><strong>Quetta Office:</strong> Jinnah Town, Quetta, Balochistan</p>
          <p><strong>Support Helpline:</strong> +92 300 8100001</p>
          <p><strong>Email:</strong> support@gharkazaiqa.pk</p>
          <a
            href="https://wa.me/923008100001"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg mt-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Support Desk</span>
          </a>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-stone-900">Customer Support & Complaint Form</h2>
        {sent && (
          <div className="p-3 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
            Your message has been logged with our Admin Support team.
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name *" className="px-3 py-2 text-sm border border-stone-200 rounded-lg" />
          <input required type="text" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Phone or Email *" className="px-3 py-2 text-sm border border-stone-200 rounded-lg" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg">
          <option value="support">General Customer Support</option>
          <option value="order_issue">Order Issue / Delay</option>
          <option value="complaint">File a Complaint</option>
        </select>
        <input required type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject *" className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
        <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your question or issue..." className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg" />
        <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer">
          Send Message
        </button>
      </form>
    </div>
  );
}

export function PolicyPage({ section }: { section: 'faq' | 'privacy' | 'terms' | 'food-safety' | 'refund' }) {
  const content: Record<typeof section, { title: string; items: Array<{ q: string; a: string }> }> = {
    faq: {
      title: 'Frequently Asked Questions',
      items: [
        { q: 'How are Home Chefs verified?', a: 'Every woman applying to cook on GharKaZaiqa submits CNIC verification, kitchen cleanliness photos, and food preparation videos reviewed manually by our Admin team before activation.' },
        { q: 'Is my home chef address public?', a: 'No. For family privacy and safety, only the general neighborhood (such as Brewery Road or Hazara Town) is displayed publicly.' },
        { q: 'What payment methods are accepted?', a: 'Cash on Delivery (COD), EasyPaisa, JazzCash, and Bank Transfer are supported across Pakistan.' },
      ],
    },
    'food-safety': {
      title: 'Food Safety & Kitchen Hygiene Policy',
      items: [
        { q: 'Kitchen Cleanliness Standards', a: 'Verified kitchens must demonstrate clean marble/steel preparation counters, covered spice storage, clean cookware, and food-grade sealed packaging.' },
        { q: 'Fresh-to-Order Cooking', a: 'Home chefs prepare dishes fresh using halal ingredients and clearly list allergens or unavailable items.' },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      items: [
        { q: 'Home Chef Residential Privacy', a: 'Exact house numbers and personal CNIC verification documents are stored securely for admin moderation and never exposed on public chef profiles.' },
        { q: 'Customer Contact Protection', a: 'Customer phone numbers and delivery addresses are shared solely with the assigned home chef for order fulfillment.' },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      items: [
        { q: 'Marketplace Role', a: 'GharKaZaiqa connects independent Pakistani women home chefs with local customers. Chefs set their own menus, portions, and advance notice windows.' },
        { q: 'Account Conduct', a: 'Accounts engaging in fraudulent orders, harassment, or policy violations may be suspended by platform administrators.' },
      ],
    },
    refund: {
      title: 'Refund & Cancellation Policy',
      items: [
        { q: 'Order Cancellation Window', a: 'Orders may be cancelled before the home chef moves the order into Preparing status. Advance catering bookings require 24 hours notice.' },
        { q: 'Quality Assurance Refunds', a: 'If a meal arrives damaged or incomplete, file a ticket via Contact Us within 4 hours with photo evidence for resolution.' },
      ],
    },
  };

  const active = content[section];
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="font-display text-3xl font-bold text-stone-900">{active.title}</h1>
      <div className="space-y-4">
        {active.items.map((item) => (
          <div key={item.q} className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
            <h2 className="font-semibold text-base text-stone-900">{item.q}</h2>
            <p className="text-sm text-stone-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

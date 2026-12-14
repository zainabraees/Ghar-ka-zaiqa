import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { createInitialDatabase, hashPassword, verifyPassword } from './src/data/seedData.ts';
import type {
  ChefReview,
  City,
  CustomFoodRequest,
  FoodCulture,
  HomeChef,
  MarketplaceDatabase,
  MarketplaceOrder,
  MenuCategory,
  MenuItem,
  Neighborhood,
  OrderStatus,
  SupportTicket,
  UserAccount,
} from './src/types/marketplace.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '.data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'marketplace.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const TOKEN_SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update(__dirname + 'gharkazaiqa-secret').digest('hex');

function loadDatabase(): MarketplaceDatabase {
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as MarketplaceDatabase;
  } catch {
    const initial = createInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

let db: MarketplaceDatabase = loadDatabase();

function saveDatabase() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function signToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ userId, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as { userId?: string };
    return parsed.userId || null;
  } catch {
    return null;
  }
}

function sanitizeUser(u: MarketplaceDatabase['users'][number]): UserAccount {
  const { passwordHash: _ignored, ...rest } = u;
  return rest;
}

function sanitizeChefPublic(chef: HomeChef, includePrivateId = false): HomeChef {
  if (includePrivateId) return chef;
  const { idVerificationDocUrl: _doc, ...rest } = chef;
  return rest;
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

function getAuthUser(req: express.Request): MarketplaceDatabase['users'][number] | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  const userId = verifyToken(token);
  if (!userId) return null;
  const user = db.users.find((u) => u.id === userId);
  if (!user || user.suspended) return null;
  return user;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '25mb' }));
  app.use('/uploads', express.static(UPLOAD_DIR));

  // Public bootstrap data
  app.get('/api/bootstrap', (req, res) => {
    const authUser = getAuthUser(req);
    const isAdmin = authUser?.role === 'admin';
    const approvedChefs = db.chefs
      .filter((c) => isAdmin || c.status === 'approved' || (authUser && c.userId === authUser.id))
      .map((c) => sanitizeChefPublic(c, isAdmin || (authUser ? c.userId === authUser.id : false)));

    res.json({
      cities: db.cities,
      cultures: db.cultures,
      menuCategories: db.menuCategories,
      chefs: approvedChefs,
      reviews: db.reviews,
      packages: db.packages,
      stories: db.stories,
      config: db.config,
    });
  });

  // Upload image or video as base64 dataUrl
  app.post('/api/upload', (req, res) => {
    try {
      const { filename, dataUrl } = req.body as { filename?: string; dataUrl?: string };
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.includes(',')) {
        res.status(400).json({ error: 'Invalid upload payload' });
        return;
      }
      const [meta, base64Data] = dataUrl.split(',');
      const mimeMatch = meta.match(/^data:([a-zA-Z0-9/+.-]+);base64$/);
      const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
      const allowedExtMap: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/gif': 'gif',
        'video/mp4': 'mp4',
        'video/webm': 'webm',
        'video/quicktime': 'mov',
        'application/pdf': 'pdf',
      };
      const ext = allowedExtMap[mime] || (filename?.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6) || 'bin');
      const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const targetPath = path.join(UPLOAD_DIR, safeName);
      fs.writeFileSync(targetPath, Buffer.from(base64Data, 'base64'));
      res.json({ url: `/uploads/${safeName}` });
    } catch {
      res.status(500).json({ error: 'Upload failed' });
    }
  });

  // Auth routes
  app.post('/api/auth/register', (req, res) => {
    const { name, email, phone, password, cityId } = req.body as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      cityId?: string;
    };
    if (!name?.trim() || !phone?.trim() || !password || password.length < 6) {
      res.status(400).json({ error: 'Name, phone number, and password (min 6 characters) are required.' });
      return;
    }
    const normalizedEmail = (email || `${phone.replace(/\D/g, '')}@gharkazaiqa.pk`).trim().toLowerCase();
    const exists = db.users.find((u) => u.email === normalizedEmail || u.phone === phone.trim());
    if (exists) {
      res.status(409).json({ error: 'An account with this email or phone already exists.' });
      return;
    }
    const newUser: MarketplaceDatabase['users'][number] = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      role: 'customer',
      cityId: cityId || 'quetta',
      favoriteChefIds: [],
      suspended: false,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };
    db.users.push(newUser);
    saveDatabase();
    res.json({ token: signToken(newUser.id), user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { identifier, password } = req.body as { identifier?: string; password?: string };
    if (!identifier?.trim() || !password) {
      res.status(400).json({ error: 'Email/phone and password are required.' });
      return;
    }
    const norm = identifier.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === norm || u.phone === identifier.trim());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }
    if (user.suspended) {
      res.status(403).json({ error: 'Account has been suspended by administrator.' });
      return;
    }
    res.json({ token: signToken(user.id), user: sanitizeUser(user) });
  });

  app.post('/api/auth/demo-login', (req, res) => {
    const { role } = req.body as { role?: 'customer' | 'chef' | 'admin' };
    const target = db.users.find((u) => u.role === role && !u.suspended);
    if (!target) {
      res.status(404).json({ error: 'Demo user not found.' });
      return;
    }
    res.json({ token: signToken(target.id), user: sanitizeUser(target) });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = getAuthUser(req);
    if (!user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    const chefProfile = db.chefs.find((c) => c.userId === user.id) || null;
    const customerOrders = db.orders.filter((o) => o.customerId === user.id);
    const chefOrders = chefProfile ? db.orders.filter((o) => o.chefId === chefProfile.id) : [];
    res.json({
      user: sanitizeUser(user),
      chefProfile,
      customerOrders,
      chefOrders,
    });
  });

  // Toggle favorite chef
  app.post('/api/users/favorites', (req, res) => {
    const user = getAuthUser(req);
    if (!user) {
      res.status(401).json({ error: 'Please sign in to save favorite chefs.' });
      return;
    }
    const { chefId } = req.body as { chefId?: string };
    if (!chefId) {
      res.status(400).json({ error: 'chefId required' });
      return;
    }
    if (user.favoriteChefIds.includes(chefId)) {
      user.favoriteChefIds = user.favoriteChefIds.filter((id) => id !== chefId);
    } else {
      user.favoriteChefIds.push(chefId);
    }
    saveDatabase();
    res.json({ favoriteChefIds: user.favoriteChefIds });
  });

  // Home Chef Registration (starts as pending until admin approves)
  app.post('/api/chefs/register', (req, res) => {
    const authUser = getAuthUser(req);
    const body = req.body as Partial<HomeChef> & { password?: string };

    if (!body.fullName?.trim() || !body.mobile?.trim() || !body.cityId || !body.neighborhoodId || !body.cultureId) {
      res.status(400).json({ error: 'Required fields missing: Full Name, Mobile, City, Area, and Food Culture.' });
      return;
    }

    let linkedUser = authUser;
    if (!linkedUser) {
      const email = (body.email || `${body.mobile.replace(/\D/g, '')}@chef.gharkazaiqa.pk`).trim().toLowerCase();
      const existing = db.users.find((u) => u.email === email || u.phone === body.mobile?.trim());
      if (existing) {
        linkedUser = existing;
        linkedUser.role = existing.role === 'admin' ? 'admin' : 'chef';
      } else {
        linkedUser = {
          id: `user-${Date.now()}`,
          name: body.fullName.trim(),
          email,
          phone: body.mobile.trim(),
          role: 'chef',
          cityId: body.cityId,
          favoriteChefIds: [],
          suspended: false,
          createdAt: new Date().toISOString(),
          passwordHash: hashPassword(body.password || 'Chef@123'),
        };
        db.users.push(linkedUser);
      }
    } else if (linkedUser.role === 'customer') {
      linkedUser.role = 'chef';
    }

    const chefId = `chef-${slugify(body.fullName)}-${Date.now().toString().slice(-4)}`;
    const menuItems: MenuItem[] = (body.menu || []).map((m, idx) => ({
      id: m.id || `menu-${chefId}-${idx + 1}`,
      chefId,
      nameEn: m.nameEn || 'Homemade Special Dish',
      nameUr: m.nameUr || m.nameEn || 'گھر کا خاص کھانا',
      descriptionEn: m.descriptionEn || '',
      descriptionUr: m.descriptionUr || '',
      category: m.category || 'Traditional Food',
      pricePkr: Number(m.pricePkr) || 850,
      portionSize: m.portionSize || 'Serves 2',
      ingredients: Array.isArray(m.ingredients) ? m.ingredients : [],
      prepTimeMinutes: Number(m.prepTimeMinutes) || 45,
      isAvailable: m.isAvailable !== false,
      isDailySpecial: Boolean(m.isDailySpecial),
      minOrderQty: Number(m.minOrderQty) || 1,
      isVegetarian: Boolean(m.isVegetarian),
      imageUrl: m.imageUrl,
    }));

    const newChef: HomeChef = {
      id: chefId,
      userId: linkedUser.id,
      fullName: body.fullName.trim(),
      fullNameUr: body.fullNameUr?.trim() || body.fullName.trim(),
      profileImageUrl: body.profileImageUrl || '/src/assets/images/chef_portrait_amina_1797277186027.jpg',
      cityId: body.cityId,
      neighborhoodId: body.neighborhoodId,
      generalLocation: body.generalLocation?.trim() || 'General area shared upon order confirmation',
      mobile: body.mobile.trim(),
      whatsapp: (body.whatsapp || body.mobile).replace(/\D/g, ''),
      email: body.email?.trim() || linkedUser.email,
      cultureId: body.cultureId,
      specialDishEn: body.specialDishEn?.trim() || (menuItems[0]?.nameEn || 'Traditional Homemade Meal'),
      specialDishUr: body.specialDishUr?.trim() || (menuItems[0]?.nameUr || 'گھر کا روایتی کھانا'),
      shortIntroEn: body.shortIntroEn?.trim() || 'Freshly prepared homemade regional meals cooked in a clean family kitchen.',
      shortIntroUr: body.shortIntroUr?.trim() || 'صاف ستھرے گھریلو باورچی خانے میں تیار تازہ روایتی کھانے۔',
      aboutEn: body.aboutEn?.trim() || body.shortIntroEn?.trim() || 'Dedicated Pakistani home chef.',
      aboutUr: body.aboutUr?.trim() || body.shortIntroUr?.trim() || 'پاکستانی گھریلو شیف۔',
      experienceYears: Number(body.experienceYears) || 3,
      languagesSpoken: body.languagesSpoken?.length ? body.languagesSpoken : ['Urdu'],
      specialSkills: body.specialSkills?.length ? body.specialSkills : ['Fresh Homemade Spices'],
      canCookDishes: body.canCookDishes?.length ? body.canCookDishes : [],
      cannotCookDishes: body.cannotCookDishes?.length ? body.cannotCookDishes : [],
      availableDays: body.availableDays?.length ? body.availableDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      availableTimings: body.availableTimings || '11:00 AM – 8:00 PM',
      dailyCapacity: Number(body.dailyCapacity) || 10,
      advanceBooking: body.advanceBooking !== false,
      customOrders: Boolean(body.customOrders),
      cateringOrders: Boolean(body.cateringOrders),
      deliveryAvailable: body.deliveryAvailable !== false,
      pickupAvailable: body.pickupAvailable !== false,
      deliveryFeePkr: Number(body.deliveryFeePkr) || 150,
      idVerificationDocUrl: body.idVerificationDocUrl || 'uploaded-verification-doc',
      status: 'pending',
      isVerifiedChef: false,
      isVerifiedKitchen: false,
      isFeatured: false,
      isChefOfMonth: false,
      isSampleData: false,
      rating: 5.0,
      reviewCount: 0,
      completedOrders: 0,
      kitchenGallery: body.kitchenGallery || [],
      cookingVideos: body.cookingVideos || [],
      menu: menuItems,
      createdAt: new Date().toISOString(),
    };

    db.chefs.unshift(newChef);
    saveDatabase();

    res.status(201).json({
      chef: newChef,
      token: signToken(linkedUser.id),
      user: sanitizeUser(linkedUser),
    });
  });

  // Update chef profile / studio edits (owner or admin)
  app.patch('/api/chefs/:id', (req, res) => {
    const user = getAuthUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const chef = db.chefs.find((c) => c.id === req.params.id);
    if (!chef) {
      res.status(404).json({ error: 'Chef not found' });
      return;
    }
    if (user.role !== 'admin' && chef.userId !== user.id) {
      res.status(403).json({ error: 'Not authorized to edit this chef profile' });
      return;
    }

    const allowedFields: Array<keyof HomeChef> = [
      'fullName', 'fullNameUr', 'profileImageUrl', 'cityId', 'neighborhoodId',
      'generalLocation', 'mobile', 'whatsapp', 'email', 'cultureId',
      'specialDishEn', 'specialDishUr', 'shortIntroEn', 'shortIntroUr',
      'aboutEn', 'aboutUr', 'experienceYears', 'languagesSpoken', 'specialSkills',
      'canCookDishes', 'cannotCookDishes', 'availableDays', 'availableTimings',
      'dailyCapacity', 'advanceBooking', 'customOrders', 'cateringOrders',
      'deliveryAvailable', 'pickupAvailable', 'deliveryFeePkr',
      'kitchenGallery', 'cookingVideos', 'menu',
    ];
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        (chef as unknown as Record<string, unknown>)[key] = req.body[key];
      }
    }
    if (user.role === 'admin' && req.body.isSampleData !== undefined) {
      chef.isSampleData = Boolean(req.body.isSampleData);
    }
    saveDatabase();
    res.json({ chef });
  });

  // Orders
  app.post('/api/orders', (req, res) => {
    const authUser = getAuthUser(req);
    const {
      customerName,
      customerPhone,
      deliveryAddress,
      chefId,
      items,
      fulfillmentType,
      scheduledDate,
      scheduledTime,
      notes,
      paymentMethod,
    } = req.body as {
      customerName?: string;
      customerPhone?: string;
      deliveryAddress?: string;
      chefId?: string;
      items?: Array<{ menuItemId: string; quantity: number }>;
      fulfillmentType?: 'delivery' | 'pickup';
      scheduledDate?: string;
      scheduledTime?: string;
      notes?: string;
      paymentMethod?: MarketplaceOrder['paymentMethod'];
    };

    const chef = db.chefs.find((c) => c.id === chefId);
    if (!chef) {
      res.status(404).json({ error: 'Selected Home Chef not found.' });
      return;
    }
    if (!customerName?.trim() || !customerPhone?.trim() || !items?.length) {
      res.status(400).json({ error: 'Customer name, phone, and at least 1 dish are required.' });
      return;
    }

    const orderItems = items
      .map((entry) => {
        const menuItem = chef.menu.find((m) => m.id === entry.menuItemId);
        if (!menuItem) return null;
        return {
          menuItemId: menuItem.id,
          nameEn: menuItem.nameEn,
          nameUr: menuItem.nameUr,
          pricePkr: menuItem.pricePkr,
          quantity: Math.max(1, Number(entry.quantity) || 1),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (!orderItems.length) {
      res.status(400).json({ error: 'No valid menu items found in order.' });
      return;
    }

    const subtotalPkr = orderItems.reduce((acc, item) => acc + item.pricePkr * item.quantity, 0);
    const deliveryFeePkr = fulfillmentType === 'pickup' ? 0 : chef.deliveryFeePkr;
    const commissionPkr = Math.round((subtotalPkr * db.config.commissionRatePercent) / 100);
    const totalPkr = subtotalPkr + deliveryFeePkr;

    const newOrder: MarketplaceOrder = {
      id: `ORD-${Math.floor(1050 + Math.random() * 8900)}`,
      customerId: authUser?.id || `guest-${Date.now()}`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress?.trim() || 'Pickup from Chef Neighborhood',
      chefId: chef.id,
      chefName: chef.fullName,
      items: orderItems,
      subtotalPkr,
      deliveryFeePkr,
      commissionPkr,
      totalPkr,
      fulfillmentType: fulfillmentType || 'delivery',
      scheduledDate,
      scheduledTime,
      notes,
      paymentMethod: paymentMethod || 'cod',
      status: 'pending',
      whatsappNotified: true,
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    saveDatabase();
    res.status(201).json({ order: newOrder });
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    const user = getAuthUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    const chef = db.chefs.find((c) => c.id === order.chefId);
    if (user.role !== 'admin' && chef?.userId !== user.id) {
      res.status(403).json({ error: 'Not authorized to update order status' });
      return;
    }
    const { status } = req.body as { status?: OrderStatus };
    if (!status) {
      res.status(400).json({ error: 'Status required' });
      return;
    }
    const prev = order.status;
    order.status = status;
    if (status === 'delivered' && prev !== 'delivered' && chef) {
      chef.completedOrders += 1;
    }
    saveDatabase();
    res.json({ order });
  });

  // Reviews
  app.post('/api/reviews', (req, res) => {
    const user = getAuthUser(req);
    const { chefId, customerName, rating, comment, foodPhotoUrl } = req.body as {
      chefId?: string;
      customerName?: string;
      rating?: number;
      comment?: string;
      foodPhotoUrl?: string;
    };
    const chef = db.chefs.find((c) => c.id === chefId);
    if (!chef || !comment?.trim() || !rating) {
      res.status(400).json({ error: 'Chef, rating, and review text are required.' });
      return;
    }
    const hasOrdered = user ? db.orders.some((o) => o.customerId === user.id && o.chefId === chef.id) : false;
    const review: ChefReview = {
      id: `rev-${Date.now()}`,
      chefId: chef.id,
      customerId: user?.id || 'guest',
      customerName: (user?.name || customerName || 'Verified Customer').trim(),
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: comment.trim(),
      foodPhotoUrl,
      verifiedPurchase: hasOrdered,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(review);
    const chefReviews = db.reviews.filter((r) => r.chefId === chef.id);
    chef.reviewCount = chefReviews.length;
    chef.rating = Number((chefReviews.reduce((s, r) => s + r.rating, 0) / chefReviews.length).toFixed(1));
    saveDatabase();
    res.status(201).json({ review, chefRating: chef.rating, reviewCount: chef.reviewCount });
  });

  // Chat messages between customer and chef
  app.get('/api/chats/:chefId', (req, res) => {
    const messages = db.chats.filter((m) => m.chefId === req.params.chefId);
    res.json({ messages });
  });

  app.post('/api/chats/:chefId', (req, res) => {
    const user = getAuthUser(req);
    const { text, customerName, senderRole } = req.body as {
      text?: string;
      customerName?: string;
      senderRole?: 'customer' | 'chef';
    };
    if (!text?.trim()) {
      res.status(400).json({ error: 'Message text required' });
      return;
    }
    const chef = db.chefs.find((c) => c.id === req.params.chefId);
    if (!chef) {
      res.status(404).json({ error: 'Chef not found' });
      return;
    }
    const resolvedSenderRole: 'chef' | 'customer' =
      senderRole === 'chef' && (user?.role === 'chef' || user?.role === 'admin') ? 'chef' : 'customer';
    const msg = {
      id: `msg-${Date.now()}`,
      chefId: chef.id,
      customerId: user?.id || 'guest',
      customerName: user?.name || customerName?.trim() || 'Guest Customer',
      senderRole: resolvedSenderRole,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    db.chats.push(msg);
    saveDatabase();
    res.status(201).json({ message: msg });
  });

  // Custom Food Requests & Support Tickets
  app.post('/api/custom-requests', (req, res) => {
    const user = getAuthUser(req);
    const body = req.body as Partial<CustomFoodRequest>;
    if (!body.customerName?.trim() || !body.customerPhone?.trim() || !body.dishTitle?.trim()) {
      res.status(400).json({ error: 'Name, phone, and dish/event description are required.' });
      return;
    }
    const item: CustomFoodRequest = {
      id: `CREQ-${Math.floor(200 + Math.random() * 799)}`,
      customerId: user?.id,
      customerName: body.customerName.trim(),
      customerPhone: body.customerPhone.trim(),
      cityId: body.cityId || 'quetta',
      neighborhoodId: body.neighborhoodId,
      cultureId: body.cultureId,
      dishTitle: body.dishTitle.trim(),
      servings: Number(body.servings) || 4,
      eventType: body.eventType || 'daily_meal',
      preferredDate: body.preferredDate || new Date().toISOString().slice(0, 10),
      budgetPkr: Number(body.budgetPkr) || 3000,
      details: body.details?.trim() || '',
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    db.customRequests.unshift(item);
    saveDatabase();
    res.status(201).json({ request: item });
  });

  app.post('/api/support', (req, res) => {
    const user = getAuthUser(req);
    const body = req.body as Partial<SupportTicket>;
    if (!body.name?.trim() || !body.contact?.trim() || !body.message?.trim()) {
      res.status(400).json({ error: 'Name, contact details, and message are required.' });
      return;
    }
    const ticket: SupportTicket = {
      id: `TKT-${Math.floor(300 + Math.random() * 699)}`,
      userId: user?.id,
      name: body.name.trim(),
      contact: body.contact.trim(),
      category: body.category || 'support',
      subject: body.subject?.trim() || 'Marketplace Inquiry',
      message: body.message.trim(),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    db.supportTickets.unshift(ticket);
    saveDatabase();
    res.status(201).json({ ticket });
  });

  // ================= ADMIN ROUTES =================
  function requireAdmin(req: express.Request, res: express.Response): MarketplaceDatabase['users'][number] | null {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required.' });
      return null;
    }
    return user;
  }

  app.get('/api/admin/overview', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const totalSalesPkr = db.orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.totalPkr, 0);
    const totalCommissionPkr = db.orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.commissionPkr, 0);
    res.json({
      chefs: db.chefs,
      users: db.users.map(sanitizeUser),
      orders: db.orders,
      reviews: db.reviews,
      customRequests: db.customRequests,
      supportTickets: db.supportTickets,
      cities: db.cities,
      cultures: db.cultures,
      menuCategories: db.menuCategories,
      config: db.config,
      metrics: {
        totalSalesPkr,
        totalCommissionPkr,
        pendingChefsCount: db.chefs.filter((c) => c.status === 'pending').length,
        approvedChefsCount: db.chefs.filter((c) => c.status === 'approved').length,
        totalOrdersCount: db.orders.length,
      },
    });
  });

  // Admin: Cities & Neighborhoods CRUD
  app.post('/api/admin/cities', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const { nameEn, nameUr, province, descriptionEn, descriptionUr } = req.body as Partial<City>;
    if (!nameEn?.trim()) {
      res.status(400).json({ error: 'City English name required' });
      return;
    }
    const city: City = {
      id: slugify(nameEn),
      nameEn: nameEn.trim(),
      nameUr: nameUr?.trim() || nameEn.trim(),
      slug: slugify(nameEn),
      province: province?.trim() || 'Pakistan',
      descriptionEn: descriptionEn?.trim() || `Explore verified home chefs in ${nameEn.trim()}.`,
      descriptionUr: descriptionUr?.trim() || `${nameEn.trim()} میں مستند گھریلو شیفس تلاش کریں۔`,
      neighborhoods: [],
    };
    db.cities.push(city);
    saveDatabase();
    res.status(201).json({ city });
  });

  app.patch('/api/admin/cities/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const city = db.cities.find((c) => c.id === req.params.id);
    if (!city) {
      res.status(404).json({ error: 'City not found' });
      return;
    }
    Object.assign(city, {
      nameEn: req.body.nameEn ?? city.nameEn,
      nameUr: req.body.nameUr ?? city.nameUr,
      province: req.body.province ?? city.province,
      descriptionEn: req.body.descriptionEn ?? city.descriptionEn,
      descriptionUr: req.body.descriptionUr ?? city.descriptionUr,
    });
    saveDatabase();
    res.json({ city });
  });

  app.delete('/api/admin/cities/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.cities = db.cities.filter((c) => c.id !== req.params.id);
    saveDatabase();
    res.json({ ok: true });
  });

  app.post('/api/admin/cities/:cityId/neighborhoods', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const city = db.cities.find((c) => c.id === req.params.cityId);
    if (!city) {
      res.status(404).json({ error: 'City not found' });
      return;
    }
    const { nameEn, nameUr } = req.body as Partial<Neighborhood>;
    if (!nameEn?.trim()) {
      res.status(400).json({ error: 'Neighborhood name required' });
      return;
    }
    const n: Neighborhood = {
      id: `${city.id}-${slugify(nameEn)}-${Date.now().toString().slice(-3)}`,
      cityId: city.id,
      nameEn: nameEn.trim(),
      nameUr: nameUr?.trim() || nameEn.trim(),
      slug: slugify(nameEn),
    };
    city.neighborhoods.push(n);
    saveDatabase();
    res.status(201).json({ neighborhood: n });
  });

  app.patch('/api/admin/cities/:cityId/neighborhoods/:nId', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const city = db.cities.find((c) => c.id === req.params.cityId);
    const n = city?.neighborhoods.find((item) => item.id === req.params.nId);
    if (!n) {
      res.status(404).json({ error: 'Neighborhood not found' });
      return;
    }
    if (req.body.nameEn) n.nameEn = String(req.body.nameEn).trim();
    if (req.body.nameUr) n.nameUr = String(req.body.nameUr).trim();
    saveDatabase();
    res.json({ neighborhood: n });
  });

  app.delete('/api/admin/cities/:cityId/neighborhoods/:nId', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const city = db.cities.find((c) => c.id === req.params.cityId);
    if (!city) {
      res.status(404).json({ error: 'City not found' });
      return;
    }
    city.neighborhoods = city.neighborhoods.filter((n) => n.id !== req.params.nId);
    saveDatabase();
    res.json({ ok: true });
  });

  // Admin: Food Cultures & Menu Categories
  app.post('/api/admin/cultures', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const { nameEn, nameUr, descriptionEn, descriptionUr, signatureDishes } = req.body as Partial<FoodCulture>;
    if (!nameEn?.trim()) {
      res.status(400).json({ error: 'Culture name required' });
      return;
    }
    const c: FoodCulture = {
      id: slugify(nameEn),
      nameEn: nameEn.trim(),
      nameUr: nameUr?.trim() || nameEn.trim(),
      slug: slugify(nameEn),
      descriptionEn: descriptionEn?.trim() || '',
      descriptionUr: descriptionUr?.trim() || '',
      signatureDishes: Array.isArray(signatureDishes) ? signatureDishes : [],
    };
    db.cultures.push(c);
    saveDatabase();
    res.status(201).json({ culture: c });
  });

  app.delete('/api/admin/cultures/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.cultures = db.cultures.filter((c) => c.id !== req.params.id);
    saveDatabase();
    res.json({ ok: true });
  });

  app.post('/api/admin/categories', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const { nameEn, nameUr } = req.body as Partial<MenuCategory>;
    if (!nameEn?.trim()) {
      res.status(400).json({ error: 'Category name required' });
      return;
    }
    const cat: MenuCategory = {
      id: slugify(nameEn),
      nameEn: nameEn.trim(),
      nameUr: nameUr?.trim() || nameEn.trim(),
      slug: slugify(nameEn),
    };
    db.menuCategories.push(cat);
    saveDatabase();
    res.status(201).json({ category: cat });
  });

  app.delete('/api/admin/categories/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.menuCategories = db.menuCategories.filter((c) => c.id !== req.params.id);
    saveDatabase();
    res.json({ ok: true });
  });

  // Admin: Chef Moderation, Badges, Sample Data Replacement
  app.patch('/api/admin/chefs/:id/moderate', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const chef = db.chefs.find((c) => c.id === req.params.id);
    if (!chef) {
      res.status(404).json({ error: 'Chef not found' });
      return;
    }
    const { status, isVerifiedChef, isVerifiedKitchen, isFeatured, isChefOfMonth, isSampleData } = req.body as Partial<HomeChef>;
    if (status) chef.status = status;
    if (typeof isVerifiedChef === 'boolean') chef.isVerifiedChef = isVerifiedChef;
    if (typeof isVerifiedKitchen === 'boolean') chef.isVerifiedKitchen = isVerifiedKitchen;
    if (typeof isFeatured === 'boolean') chef.isFeatured = isFeatured;
    if (typeof isChefOfMonth === 'boolean') {
      if (isChefOfMonth) {
        db.chefs.forEach((other) => {
          other.isChefOfMonth = false;
        });
      }
      chef.isChefOfMonth = isChefOfMonth;
    }
    if (typeof isSampleData === 'boolean') chef.isSampleData = isSampleData;
    saveDatabase();
    res.json({ chef });
  });

  app.delete('/api/admin/chefs/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.chefs = db.chefs.filter((c) => c.id !== req.params.id);
    saveDatabase();
    res.json({ ok: true });
  });

  // Admin: Users, Reviews, Support Tickets, Config
  app.patch('/api/admin/users/:id/suspend', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target || target.role === 'admin') {
      res.status(400).json({ error: 'Cannot modify this user' });
      return;
    }
    target.suspended = Boolean(req.body.suspended);
    saveDatabase();
    res.json({ user: sanitizeUser(target) });
  });

  app.delete('/api/admin/reviews/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const target = db.reviews.find((r) => r.id === req.params.id);
    db.reviews = db.reviews.filter((r) => r.id !== req.params.id);
    if (target) {
      const chef = db.chefs.find((c) => c.id === target.chefId);
      if (chef) {
        const remaining = db.reviews.filter((r) => r.chefId === chef.id);
        chef.reviewCount = remaining.length;
        chef.rating = remaining.length
          ? Number((remaining.reduce((s, r) => s + r.rating, 0) / remaining.length).toFixed(1))
          : 5.0;
      }
    }
    saveDatabase();
    res.json({ ok: true });
  });

  app.patch('/api/admin/tickets/:id', (req, res) => {
    if (!requireAdmin(req, res)) return;
    const ticket = db.supportTickets.find((t) => t.id === req.params.id);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found' });
      return;
    }
    if (req.body.status) ticket.status = req.body.status;
    if (req.body.adminReply !== undefined) ticket.adminReply = String(req.body.adminReply);
    saveDatabase();
    res.json({ ticket });
  });

  app.patch('/api/admin/config', (req, res) => {
    if (!requireAdmin(req, res)) return;
    if (req.body.traditionalFoodOfWeek) {
      db.config.traditionalFoodOfWeek = {
        ...db.config.traditionalFoodOfWeek,
        ...req.body.traditionalFoodOfWeek,
      };
    }
    if (typeof req.body.commissionRatePercent === 'number') {
      db.config.commissionRatePercent = req.body.commissionRatePercent;
    }
    saveDatabase();
    res.json({ config: db.config });
  });

  // Vite / Production static mounting
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GharKaZaiqa Marketplace running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

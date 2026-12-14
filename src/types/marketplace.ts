export type Language = 'en' | 'ur';

export type UserRole = 'customer' | 'chef' | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  cityId?: string;
  favoriteChefIds: string[];
  suspended?: boolean;
  createdAt: string;
}

export interface Neighborhood {
  id: string;
  cityId: string;
  nameEn: string;
  nameUr: string;
  slug: string;
}

export interface City {
  id: string;
  nameEn: string;
  nameUr: string;
  slug: string;
  province: string;
  descriptionEn: string;
  descriptionUr: string;
  imageUrl?: string;
  neighborhoods: Neighborhood[];
}

export interface FoodCulture {
  id: string;
  nameEn: string;
  nameUr: string;
  slug: string;
  descriptionEn: string;
  descriptionUr: string;
  signatureDishes: string[];
  imageUrl?: string;
}

export interface MenuCategory {
  id: string;
  nameEn: string;
  nameUr: string;
  slug: string;
}

export interface MenuItem {
  id: string;
  chefId: string;
  nameEn: string;
  nameUr: string;
  descriptionEn: string;
  descriptionUr: string;
  category: string;
  pricePkr: number;
  portionSize: string;
  ingredients: string[];
  prepTimeMinutes: number;
  isAvailable: boolean;
  isDailySpecial?: boolean;
  minOrderQty: number;
  isVegetarian: boolean;
  imageUrl?: string;
}

export interface KitchenPhoto {
  id: string;
  url: string;
  category: 'kitchen' | 'cooking_area' | 'cleanliness' | 'equipment' | 'food_prep' | 'packaging';
  captionEn: string;
  captionUr: string;
}

export interface CookingVideo {
  id: string;
  titleEn: string;
  titleUr: string;
  category: 'intro' | 'kitchen' | 'prep' | 'cooking' | 'final_dish' | 'skills';
  videoUrl: string;
  posterUrl?: string;
  durationSec: number;
}

export interface ChefReview {
  id: string;
  chefId: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  foodPhotoUrl?: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface HomeChef {
  id: string;
  userId?: string;
  fullName: string;
  fullNameUr: string;
  profileImageUrl: string;
  cityId: string;
  neighborhoodId: string;
  generalLocation: string;
  mobile: string;
  whatsapp: string;
  email?: string;
  cultureId: string;
  specialDishEn: string;
  specialDishUr: string;
  shortIntroEn: string;
  shortIntroUr: string;
  aboutEn: string;
  aboutUr: string;
  experienceYears: number;
  languagesSpoken: string[];
  specialSkills: string[];
  canCookDishes: string[];
  cannotCookDishes: string[];
  availableDays: string[];
  availableTimings: string;
  dailyCapacity: number;
  advanceBooking: boolean;
  customOrders: boolean;
  cateringOrders: boolean;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  deliveryFeePkr: number;
  idVerificationDocUrl?: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  isVerifiedChef: boolean;
  isVerifiedKitchen: boolean;
  isFeatured: boolean;
  isChefOfMonth: boolean;
  isSampleData: boolean;
  rating: number;
  reviewCount: number;
  completedOrders: number;
  kitchenGallery: KitchenPhoto[];
  cookingVideos: CookingVideo[];
  menu: MenuItem[];
  createdAt: string;
}

export interface CartItem {
  menuItem: MenuItem;
  chefId: string;
  chefName: string;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface OrderItemSnapshot {
  menuItemId: string;
  nameEn: string;
  nameUr: string;
  pricePkr: number;
  quantity: number;
}

export interface MarketplaceOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  chefId: string;
  chefName: string;
  items: OrderItemSnapshot[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  commissionPkr: number;
  totalPkr: number;
  fulfillmentType: 'delivery' | 'pickup';
  scheduledDate?: string;
  scheduledTime?: string;
  notes?: string;
  paymentMethod: 'cod' | 'easypaisa' | 'jazzcash' | 'bank_transfer';
  status: OrderStatus;
  whatsappNotified: boolean;
  createdAt: string;
}

export interface MealPackage {
  id: string;
  type: 'weekly' | 'monthly' | 'family' | 'catering' | 'daily_special';
  titleEn: string;
  titleUr: string;
  descriptionEn: string;
  descriptionUr: string;
  pricePkr: number;
  servingsLabel: string;
  chefId: string;
  chefName: string;
  cityName: string;
  includes: string[];
  imageUrl?: string;
}

export interface SuccessStory {
  id: string;
  chefId: string;
  chefName: string;
  cityEn: string;
  cityUr: string;
  titleEn: string;
  titleUr: string;
  storyEn: string;
  storyUr: string;
  monthlyIncomeGrowth: string;
  ordersCompleted: number;
  imageUrl?: string;
}

export interface CustomFoodRequest {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  cityId: string;
  neighborhoodId?: string;
  cultureId?: string;
  dishTitle: string;
  servings: number;
  eventType: 'daily_meal' | 'family_gathering' | 'wedding_catering' | 'dietary_special';
  preferredDate: string;
  budgetPkr: number;
  details: string;
  status: 'open' | 'matched' | 'completed';
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId?: string;
  name: string;
  contact: string;
  category: 'support' | 'complaint' | 'order_issue' | 'chef_inquiry';
  subject: string;
  message: string;
  status: 'open' | 'in_review' | 'resolved';
  adminReply?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  chefId: string;
  customerId: string;
  customerName: string;
  senderRole: 'customer' | 'chef';
  text: string;
  createdAt: string;
}

export interface MarketplaceConfig {
  traditionalFoodOfWeek: {
    titleEn: string;
    titleUr: string;
    cultureEn: string;
    descriptionEn: string;
    descriptionUr: string;
    chefId: string;
    imageUrl: string;
  };
  commissionRatePercent: number;
}

export interface MarketplaceDatabase {
  users: Array<UserAccount & { passwordHash: string }>;
  cities: City[];
  cultures: FoodCulture[];
  menuCategories: MenuCategory[];
  chefs: HomeChef[];
  reviews: ChefReview[];
  orders: MarketplaceOrder[];
  packages: MealPackage[];
  stories: SuccessStory[];
  customRequests: CustomFoodRequest[];
  supportTickets: SupportTicket[];
  chats: ChatMessage[];
  config: MarketplaceConfig;
}

export type Language = 'en' | 'bn';

export interface TranslationStrings {
  appName: string;
  tagline: string;
  deliverTo: string;
  searchPlaceholder: string;
  searchShort: string;
  heroHeadingLine1: string;
  heroHeadingLine2: string;
  heroSubtitle: string;
  findFood: string;
  popularRightNow: string;
  exploreCategories: string;
  exploreCategoriesSub: string;
  popularNearYou: string;
  popularNearYouSub: string;
  bestDealsToday: string;
  bestDealsTodaySub: string;
  popularFoodTitle: string;
  popularFoodSub: string;
  recommendedTitle: string;
  freeDeliveryTitle: string;
  topRatedTitle: string;
  budgetFriendlyTitle: string;
  under150: string;
  under250: string;
  under350: string;
  viewAll: string;
  seeAllRestaurants: string;
  minDelivery: string;
  fee: string;
  freeDelivery: string;
  addToBag: string;
  addedToBag: string;
  proceedToCheckout: string;
  bag: string;
  emptyBagTitle: string;
  emptyBagSub: string;
  exploreFood: string;
  orderSummary: string;
  subtotal: string;
  deliveryFee: string;
  vatTax: string;
  discount: string;
  total: string;
  applyCoupon: string;
  couponApplied: string;
  enterPromoCode: string;
  stepAddress: string;
  stepDeliveryTime: string;
  stepPayment: string;
  placeOrder: string;
  cashOnDelivery: string;
  bKashPayment: string;
  nagadPayment: string;
  cardPayment: string;
  orderConfirmed: string;
  trackOrder: string;
  orderStatusConfirmed: string;
  orderStatusPreparing: string;
  orderStatusPickedUp: string;
  orderStatusOnTheWay: string;
  orderStatusDelivered: string;
  reserveTable: string;
  myReservations: string;
  favoritesTitle: string;
  myOrders: string;
  helpCenter: string;
  profile: string;
  switchPortal: string;
  customerMode: string;
  adminMode: string;
  kitchenMode: string;
  riderMode: string;
  moderatorMode: string;
  bangla: string;
  english: string;
  // Extended bilingual UI labels
  navHome: string;
  navBrowse: string;
  navRestaurants: string;
  navOffers: string;
  navReservations: string;
  navOrders: string;
  navSaved: string;
  navAccount: string;
  navSupport: string;
  signIn: string;
  openNow: string;
  closedNow: string;
  backLabel: string;
  minOrderLabel: string;
  addToCartBtn: string;
  viewBagBtn: string;
  clearLabel: string;
  resetFilters: string;
  noResultsTitle: string;
  noResultsSub: string;
  demoOrderNotice: string;
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    appName: 'Khabar',
    tagline: 'Dhaka food guide & delivery',
    deliverTo: 'Deliver to',
    searchPlaceholder: 'Search restaurants, dishes, or cuisines',
    searchShort: 'Biryani, burger, or kitchen',
    heroHeadingLine1: 'Dhaka kitchens,',
    heroHeadingLine2: 'delivered hot to your door',
    heroSubtitle: 'Order kacchi biryani, smash burgers, stonebaked pizza, and regional dishes from neighborhood favorites across Dhaka, Chattogram, and Sylhet.',
    findFood: 'Search',
    popularRightNow: 'Popular searches',
    exploreCategories: 'Categories',
    exploreCategoriesSub: 'Pick a cuisine to filter local kitchens',
    popularNearYou: 'Popular near you',
    popularNearYouSub: 'Neighborhood kitchens ready to order',
    bestDealsToday: 'Current deals',
    bestDealsTodaySub: 'Active promo codes and kitchen discounts',
    popularFoodTitle: 'Popular dishes',
    popularFoodSub: 'Frequently ordered dishes ready for customization',
    recommendedTitle: 'Recommended for you',
    freeDeliveryTitle: 'Free delivery kitchens',
    topRatedTitle: 'Top rated kitchens',
    budgetFriendlyTitle: 'Budget picks',
    under150: 'Under ৳150',
    under250: 'Under ৳250',
    under350: 'Under ৳350',
    viewAll: 'View all',
    seeAllRestaurants: 'All restaurants',
    minDelivery: 'min',
    fee: 'fee',
    freeDelivery: 'Free delivery',
    addToBag: 'Add',
    addedToBag: 'Added to bag',
    proceedToCheckout: 'Continue to checkout',
    bag: 'Your bag',
    emptyBagTitle: 'Your bag is empty',
    emptyBagSub: 'Browse restaurants and add dishes to begin an order',
    exploreFood: 'Browse restaurants',
    orderSummary: 'Order summary',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery fee',
    vatTax: 'VAT (5%)',
    discount: 'Discount',
    total: 'Total',
    applyCoupon: 'Apply',
    couponApplied: 'Applied',
    enterPromoCode: 'Promo code (e.g. KHABAR50)',
    stepAddress: 'Delivery address',
    stepDeliveryTime: 'Delivery time',
    stepPayment: 'Payment method',
    placeOrder: 'Place demo order',
    cashOnDelivery: 'Cash on delivery',
    bKashPayment: 'bKash (Demo)',
    nagadPayment: 'Nagad (Demo)',
    cardPayment: 'Card (Demo)',
    orderConfirmed: 'Order confirmed',
    trackOrder: 'Track order',
    orderStatusConfirmed: 'Confirmed by system',
    orderStatusPreparing: 'Preparing in kitchen',
    orderStatusPickedUp: 'Picked up by rider',
    orderStatusOnTheWay: 'On the way',
    orderStatusDelivered: 'Delivered',
    reserveTable: 'Table reservations',
    myReservations: 'My reservations',
    favoritesTitle: 'Saved favorites',
    myOrders: 'Orders',
    helpCenter: 'Help center',
    profile: 'Account',
    switchPortal: 'Portal',
    customerMode: 'Customer',
    adminMode: 'Admin',
    kitchenMode: 'Kitchen partner',
    riderMode: 'Rider',
    moderatorMode: 'Moderator',
    bangla: 'বাংলা',
    english: 'English',
    navHome: 'Home',
    navBrowse: 'Browse',
    navRestaurants: 'Restaurants',
    navOffers: 'Offers',
    navReservations: 'Reservations',
    navOrders: 'Orders',
    navSaved: 'Saved',
    navAccount: 'Account',
    navSupport: 'Help',
    signIn: 'Sign in',
    openNow: 'Open',
    closedNow: 'Closed',
    backLabel: 'Back',
    minOrderLabel: 'Min. order',
    addToCartBtn: 'Add to bag',
    viewBagBtn: 'View bag',
    clearLabel: 'Clear',
    resetFilters: 'Reset filters',
    noResultsTitle: 'No matching kitchens found',
    noResultsSub: 'Try another dish name or reset your active filters.',
    demoOrderNotice: 'Local demo mode — simulated checkout, status progression, and dispatch',
  },
  bn: {
    appName: 'খাবার',
    tagline: 'ঢাকার খাবারের গাইড ও ডেলিভারি',
    deliverTo: 'ডেলিভারি এলাকা',
    searchPlaceholder: 'রেস্তোরাঁ, খাবার বা পদ খুঁজুন',
    searchShort: 'বিরিয়ানি, বার্গার বা রেস্তোরাঁ',
    heroHeadingLine1: 'ঢাকার পছন্দের রান্নাঘর,',
    heroHeadingLine2: 'গরম গরম পৌঁছে যাবে ঘরে',
    heroSubtitle: 'ঢাকা, চট্টগ্রাম ও সিলেটের জনপ্রিয় রেস্তোরাঁ থেকে কাচ্চি বিরিয়ানি, বার্গার, পিজ্জা ও দেশি খাবার অর্ডার করুন।',
    findFood: 'খুঁজুন',
    popularRightNow: 'জনপ্রিয় খোঁজ',
    exploreCategories: 'খাবারের ধরন',
    exploreCategoriesSub: 'পছন্দের ধরন বেছে রেস্তোরাঁ দেখুন',
    popularNearYou: 'আশেপাশের জনপ্রিয় রেস্তোরাঁ',
    popularNearYouSub: 'অর্ডারের জন্য প্রস্তুত স্থানীয় রান্নাঘর',
    bestDealsToday: 'আজকের অফার',
    bestDealsTodaySub: 'চলমান ডিসকাউন্ট ও ভাউচার কোড',
    popularFoodTitle: 'জনপ্রিয় পদ',
    popularFoodSub: 'স্বাদ ও পরিমাণ পছন্দ করে ব্যাগে যোগ করুন',
    recommendedTitle: 'আপনার জন্য বাছাই',
    freeDeliveryTitle: 'ফ্রি ডেলিভারি',
    topRatedTitle: 'সেরা রেটিং পাওয়া রেস্তোরাঁ',
    budgetFriendlyTitle: 'বাজেট পছন্দ',
    under150: '৳১৫০ এর মধ্যে',
    under250: '৳২৫০ এর মধ্যে',
    under350: '৳৩৫০ এর মধ্যে',
    viewAll: 'সব দেখুন',
    seeAllRestaurants: 'সব রেস্তোরাঁ',
    minDelivery: 'মি.',
    fee: 'ডেলিভারি',
    freeDelivery: 'ফ্রি ডেলিভারি',
    addToBag: 'যোগ করুন',
    addedToBag: 'ব্যাগে যোগ হয়েছে',
    proceedToCheckout: 'চেকআউটে যান',
    bag: 'আপনার ব্যাগ',
    emptyBagTitle: 'আপনার ব্যাগ খালি',
    emptyBagSub: 'অর্ডার শুরু করতে রেস্তোরাঁ থেকে পছন্দের খাবার যোগ করুন',
    exploreFood: 'রেস্তোরাঁ দেখুন',
    orderSummary: 'খরচের হিসাব',
    subtotal: 'খাবারের মূল্য',
    deliveryFee: 'ডেলিভারি চার্জ',
    vatTax: 'ভ্যাট (৫%)',
    discount: 'ছাড়',
    total: 'সর্বমোট',
    applyCoupon: 'প্রয়োগ',
    couponApplied: 'যুক্ত হয়েছে',
    enterPromoCode: 'প্রোমো কোড লিখুন (যেমন KHABAR50)',
    stepAddress: 'ডেলিভারি ঠিকানা',
    stepDeliveryTime: 'ডেলিভারির সময়',
    stepPayment: 'পেমেন্ট মাধ্যম',
    placeOrder: 'ডেমো অর্ডার নিশ্চিত করুন',
    cashOnDelivery: 'ক্যাশ অন ডেলিভারি',
    bKashPayment: 'বিকাশ (ডেমো)',
    nagadPayment: 'নগদ (ডেমো)',
    cardPayment: 'কার্ড (ডেমো)',
    orderConfirmed: 'অর্ডার গৃহীত হয়েছে',
    trackOrder: 'অর্ডার ট্র্যাক করুন',
    orderStatusConfirmed: 'অর্ডার নিশ্চিত হয়েছে',
    orderStatusPreparing: 'রান্নাঘরে প্রস্তুত হচ্ছে',
    orderStatusPickedUp: 'রাইডার সংগ্রহ করেছেন',
    orderStatusOnTheWay: 'পথে রয়েছে',
    orderStatusDelivered: 'ডেলিভারি সম্পন্ন',
    reserveTable: 'টেবিল বুকিং',
    myReservations: 'আমার বুকিং',
    favoritesTitle: 'পছন্দের তালিকা',
    myOrders: 'অর্ডারসমূহ',
    helpCenter: 'সহায়তা কেন্দ্র',
    profile: 'অ্যাকাউন্ট',
    switchPortal: 'পোর্টাল',
    customerMode: 'কাস্টমার',
    adminMode: 'অ্যাডমিন',
    kitchenMode: 'কিচেন পার্টনার',
    riderMode: 'রাইডার',
    moderatorMode: 'মডারেটর',
    bangla: 'বাংলা',
    english: 'English',
    navHome: 'হোম',
    navBrowse: 'খুঁজুন',
    navRestaurants: 'রেস্তোরাঁ',
    navOffers: 'অফার',
    navReservations: 'বুকিং',
    navOrders: 'অর্ডার',
    navSaved: 'পছন্দ',
    navAccount: 'অ্যাকাউন্ট',
    navSupport: 'সহায়তা',
    signIn: 'সাইন ইন',
    openNow: 'খোলা',
    closedNow: 'বন্ধ',
    backLabel: 'পেছনে',
    minOrderLabel: 'ন্যূনতম অর্ডার',
    addToCartBtn: 'ব্যাগে যোগ করুন',
    viewBagBtn: 'ব্যাগ দেখুন',
    clearLabel: 'মুছুন',
    resetFilters: 'ফিল্টার রিসেট করুন',
    noResultsTitle: 'কোনো রেস্তোরাঁ পাওয়া যায়নি',
    noResultsSub: 'অন্য খাবারের নাম লিখুন অথবা সক্রিয় ফিল্টারগুলো সরিয়ে দেখুন।',
    demoOrderNotice: 'লোকাল ডেমো মোড — সিমুলেটেড চেকআউট ও ডেলিভারি আপডেট',
  },
};

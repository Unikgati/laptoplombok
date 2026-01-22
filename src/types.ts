export type Laptop = {
  id: number;
  slug?: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  condition: 'Excellent' | 'Good' | 'Fair' | string;
  grade?: string;
  imageUrl: string;
  galleryImages?: string[];
  imagePublicId?: string | null;
  galleryPublicIds?: string[] | null;
  description: string;
  // Flat fields matching database schema
  ram?: string;
  storage?: string;
  cpu?: string;
  displayInch?: number;
  categories: string[];
  features?: string[];
  accessories?: string[];
  inStock: boolean;
  warranty?: string;
  createdAt?: string;
};

export type BlogPost = {
  id: number;
  slug?: string;
  title: string;
  excerpt?: string;
  imageUrl: string;
  category: string;
  author: string;
  date: string;
  content: string;
};

export type Page = 'home' | 'blog' | 'laptops' | 'laptopDetail' | 'contact' | 'search' | 'blogDetail' | 'wishlist' | 'admin';


export type HeroSlide = {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
};

export type AppSettings = {
  theme: 'light' | 'dark';
  accentColor: string;
  brandName: string;
  tagline: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  favicon16Url: string;
  favicon192Url: string;
  favicon512Url: string;
  email: string;
  address: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  heroSlides: HeroSlide[];
};

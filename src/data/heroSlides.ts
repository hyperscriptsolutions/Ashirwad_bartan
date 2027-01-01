import { HeroSlide } from '../types/store';

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'kitchen-deserves',
    imageBase: 'hero-burgundy-steel',
    alt: 'Gleaming stainless steel cooking casserole pot with glass lid resting on folded linen cloth with fresh tomatoes on warm ivory countertop',
    mode: 'editorial',
    title: 'Everything Your Kitchen Deserves.',
    subtitle: 'Discover premium cookware, utensils and home essentials for modern living.',
    ctaLabel: 'Shop Now',
    ctaTo: '/shop',
  },
  {
    id: 'dining-glassware',
    imageBase: 'hero-dining-essentials',
    alt: 'Dining, glassware, ceramic dinnerware, food storage boxes, and insulated water bottles on a bright marble kitchen island',
    mode: 'baked-light',
    ctaLabel: 'Shop Dining & Glassware',
    ctaTo: '/category/glassware',
  },
  {
    id: 'kitchen-accessories',
    imageBase: 'hero-kitchen-accessories',
    alt: 'Essential stainless steel kitchen tools, mortar and pestle, wooden chopping boards, spice rack, tongs, and whisk on a dark slate counter',
    mode: 'baked-dark',
    ctaLabel: 'Shop Accessories',
    ctaTo: '/category/kitchen-accessories',
  },
];

import { CategoryGroup, CategoryInfo } from '../types/store';

export const CATEGORY_GROUPS: CategoryGroup[] = [
  'Cookware & Metals',
  'Dining & Serveware',
  'Kitchen & Everyday',
  'Appliances & Gifting',
];

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: 'stainless-steel-utensils',
    name: 'Stainless Steel Utensils',
    shortName: 'Stainless Steel',
    group: 'Cookware & Metals',
    description:
      'Heavy-gauge tri-ply kadhais, patilas, topes, saucepans, and storage dabbas crafted with 304 food-grade stainless steel for safe, everyday Indian cooking.',
    imageBase: 'cat-stainless-steel',
    alt: 'Tri-ply stainless steel kadhai, frying pan, and saucepan set on a warm off-white surface',
    featuredMaterials: ['Tri-ply Stainless Steel', '304 Stainless Steel'],
    megaHighlights: [
      { label: 'Tri-ply Kadhais', query: 'kadhai' },
      { label: 'Cookware Sets', query: 'set' },
      { label: 'Canisters & Dabbas', query: 'steel' },
    ],
  },
  {
    slug: 'copper-utensils',
    name: 'Copper Utensils',
    shortName: 'Copper Utensils',
    group: 'Cookware & Metals',
    description:
      'Hand-hammered pure copper water bottles, jugs, tumblers, and steel-lined serving handis designed for authentic Ayurvedic wellness and warm dining presentation.',
    imageBase: 'prod-copper-bottles',
    alt: 'Hand-hammered pure copper water bottles and matching tumblers on warm cream stone',
    featuredMaterials: ['Pure Copper'],
    megaHighlights: [
      { label: 'Copper Water Bottles', query: 'bottle' },
      { label: 'Serving Handis', query: 'handi' },
      { label: 'Wellness Gift Sets', query: 'copper' },
    ],
  },
  {
    slug: 'brass-utensils',
    name: 'Brass Utensils',
    shortName: 'Brass Utensils',
    group: 'Cookware & Metals',
    description:
      'Heirloom solid brass masala dabbas, urlis, serving bowls, and traditional puja & dining vessels polished to a warm golden glow.',
    imageBase: 'cat-copper-brass',
    alt: 'Brushed solid brass masala dabba spice box alongside hammered copper serving handi',
    featuredMaterials: ['Solid Brass'],
    megaHighlights: [
      { label: 'Brass Masala Dabba', query: 'masala' },
      { label: 'Decorative Urlis', query: 'brass' },
      { label: 'Traditional Serveware', query: 'serving' },
    ],
  },
  {
    slug: 'aluminium-cookware',
    name: 'Aluminium Cookware',
    shortName: 'Aluminium Cookware',
    group: 'Cookware & Metals',
    description:
      'Lightweight yet sturdy thick-gauge aluminium and hard anodised handis, tawas, and everyday boiling pots engineered for quick heat response.',
    imageBase: 'prod-cast-iron-tawa',
    alt: 'Heavy-gauge everyday cookware tawa and skillet on a clean off-white studio surface',
    featuredMaterials: ['Aluminium', 'Hard Anodised'],
    megaHighlights: [
      { label: 'Hard Anodised Handis', query: 'anodised' },
      { label: 'Everyday Tawas', query: 'tawa' },
      { label: 'Thick-Base Pots', query: 'aluminium' },
    ],
  },
  {
    slug: 'non-stick-cookware',
    name: 'Non-Stick Cookware',
    shortName: 'Non-Stick Cookware',
    group: 'Cookware & Metals',
    description:
      'PFAS-free ceramic and granite-finish non-stick frypans, dosa tawas, and grill pans for effortless low-oil cooking and easy cleanup.',
    imageBase: 'cat-nonstick',
    alt: 'Matte charcoal ceramic non-stick frying pan with brushed brass handle and glass lid',
    featuredMaterials: ['Ceramic Non-Stick', 'Cast Iron'],
    megaHighlights: [
      { label: 'Ceramic Frypans', query: 'ceramic' },
      { label: 'Dosa & Roti Tawas', query: 'tawa' },
      { label: 'Glass Lid Pans', query: 'lid' },
    ],
  },
  {
    slug: 'pressure-cookers',
    name: 'Pressure Cookers',
    shortName: 'Pressure Cookers',
    group: 'Cookware & Metals',
    description:
      'ISI-certified stainless steel and hard anodised pressure cookers from trusted brands — engineered for fast, safe dals, rice, and family meals.',
    imageBase: 'cat-pressure-cooker',
    alt: 'Heavy-gauge stainless steel 5L outer-lid pressure cooker with matte charcoal handles',
    featuredMaterials: ['304 Stainless Steel', 'Hard Anodised'],
    megaHighlights: [
      { label: '3L & 5L Family Sizes', query: 'cooker' },
      { label: 'Outer & Inner Lid', query: 'lid' },
      { label: 'Induction Cookers', query: 'induction' },
    ],
  },
  {
    slug: 'dinner-sets',
    name: 'Dinner Sets',
    shortName: 'Dinner Sets',
    group: 'Dining & Serveware',
    description:
      'Mirror-finished stainless steel dinner sets, brass-rimmed thalis, katoris, and complete family dining boxes crafted for daily use and gifting.',
    imageBase: 'cat-dining-sets',
    alt: 'Stainless steel Indian dinner thali set with brass rim detailing, katori bowls, and tumbler',
    featuredMaterials: ['304 Stainless Steel', 'Solid Brass'],
    megaHighlights: [
      { label: 'Thali Sets', query: 'thali' },
      { label: 'Family Dinner Boxes', query: 'family' },
      { label: 'Serving Bowls', query: 'serving' },
    ],
  },
  {
    slug: 'glassware',
    name: 'Glassware',
    shortName: 'Glassware',
    group: 'Dining & Serveware',
    description:
      'Crystal-clear borosilicate glass carafes, tumblers, mixing bowls, and oven-safe baking dishes built for everyday dining and elegant hosting.',
    imageBase: 'cat-glassware',
    alt: 'Clear borosilicate glass water carafe, stacked tumblers, and serving bowls on a warm off-white backdrop',
    featuredMaterials: ['Borosilicate Glass'],
    megaHighlights: [
      { label: 'Tumblers & Carafes', query: 'glass' },
      { label: 'Mixing Bowls', query: 'bowl' },
      { label: 'Drinkware Sets', query: 'drink' },
    ],
  },
  {
    slug: 'crockery',
    name: 'Crockery',
    shortName: 'Crockery',
    group: 'Dining & Serveware',
    description:
      'Chip-resistant porcelain, stoneware, and fine ceramic dinner plates, tea sets, mugs, and serving platters with warm minimalist finishes.',
    imageBase: 'cat-crockery',
    alt: 'Minimalist matte cream stoneware dinner plates, deep bowls, and teapot with bronze rim on warm off-white backdrop',
    featuredMaterials: ['Ceramic / Stoneware'],
    megaHighlights: [
      { label: 'Dinner Plates', query: 'plate' },
      { label: 'Tea & Coffee Sets', query: 'tea' },
      { label: 'Serving Platters', query: 'crockery' },
    ],
  },
  {
    slug: 'kitchen-accessories',
    name: 'Kitchen Accessories',
    shortName: 'Kitchen Accessories',
    group: 'Kitchen & Everyday',
    description:
      'Ergonomic stainless steel ladles, slotted turners, jharas, tongs, racks, knives, and countertop organizers that make everyday prep effortless.',
    imageBase: 'cat-kitchen-tools',
    alt: 'Stainless steel and walnut kitchen tools arranged in a matte cream stoneware crock',
    featuredMaterials: ['304 Stainless Steel'],
    megaHighlights: [
      { label: 'Ladles & Turners', query: 'tool' },
      { label: 'Utensil Holders', query: 'crock' },
      { label: 'Prep Essentials', query: 'prep' },
    ],
  },
  {
    slug: 'plastic-products',
    name: 'Plastic Products',
    shortName: 'Plastic Products',
    group: 'Kitchen & Everyday',
    description:
      'BPA-free food-grade airtight pantry containers, fridge organizers, storage baskets, and spice jars designed to keep Indian kitchens neat and fresh.',
    imageBase: 'cat-plastic-storage',
    alt: 'Clear BPA-free airtight pantry storage canisters with matte cream and charcoal lids holding pulses and rice',
    featuredMaterials: ['BPA-Free Food Grade Plastic'],
    megaHighlights: [
      { label: 'Airtight Containers', query: 'container' },
      { label: 'Pantry Organizers', query: 'storage' },
      { label: 'BPA-Free Jars', query: 'jar' },
    ],
  },
  {
    slug: 'water-bottles-flasks',
    name: 'Water Bottles & Flasks',
    shortName: 'Bottles & Flasks',
    group: 'Kitchen & Everyday',
    description:
      'Double-wall insulated stainless steel thermosteel flasks, school & office bottles, pure copper bottles, and roti casseroles built for temperature retention.',
    imageBase: 'prod-casserole-flask',
    alt: 'Brushed stainless steel insulated roti casserole and sleek vacuum water flask',
    featuredMaterials: ['304 Stainless Steel', 'Pure Copper'],
    megaHighlights: [
      { label: 'Vacuum Flasks', query: 'flask' },
      { label: 'Copper Bottles', query: 'copper' },
      { label: 'Insulated Casseroles', query: 'casserole' },
    ],
  },
  {
    slug: 'kitchen-appliances',
    name: 'Kitchen Appliances',
    shortName: 'Kitchen Appliances',
    group: 'Appliances & Gifting',
    description:
      'Dependable electric kettles, mixer grinders, induction cooktops, hand blenders, and everyday countertop appliances backed by genuine brand warranty.',
    imageBase: 'cat-appliances',
    alt: 'Brushed stainless steel electric kettle beside a compact steel mixer grinder on warm off-white backdrop',
    featuredMaterials: ['Stainless Steel & ABS'],
    megaHighlights: [
      { label: 'Electric Kettles', query: 'kettle' },
      { label: 'Mixer Grinders', query: 'mixer' },
      { label: 'Induction Friendly', query: 'appliance' },
    ],
  },
  {
    slug: 'corporate-gifting',
    name: 'Corporate Gifting & Gift Sets',
    shortName: 'Corporate Gifting',
    group: 'Appliances & Gifting',
    description:
      'Custom bulk gifting, wedding trousseaus, festive hampers, and branded steel/copper/flask sets with GST billing and thoughtful gift packaging.',
    imageBase: 'cat-gift-box',
    alt: 'Deep burgundy red square gift box tied with a shiny satin gold ribbon bow',
    featuredMaterials: ['Pure Copper', 'Solid Brass', '304 Stainless Steel'],
    megaHighlights: [
      { label: 'Festive Hampers', query: 'gift' },
      { label: 'Bulk Corporate Sets', query: 'corporate' },
      { label: 'Wedding Trousseau', query: 'combo' },
    ],
  },
];

export const BRANDS = [
  'Aashirwad Craft',
  'AGARO',
  'Havells',
  'Vaya',
  'Milton',
  'Skyline',
  'Hawkins',
  'Prestige',
  'Vinod',
  'Stahl',
  'Borosil',
  'Meyer',
  'Cello',
];

export const MATERIALS = [
  'Tri-ply Stainless Steel',
  '304 Stainless Steel',
  'Pure Copper',
  'Solid Brass',
  'Aluminium',
  'Hard Anodised',
  'Ceramic Non-Stick',
  'Cast Iron',
  'Borosilicate Glass',
  'Ceramic / Stoneware',
  'BPA-Free Food Grade Plastic',
  'Stainless Steel & ABS',
];

export const USAGE_TAGS = [
  'Induction Ready',
  'Gas Stove',
  'Oven Safe',
  'Daily Cooking',
  'Serving & Dining',
  'Pantry Storage',
  'Gifting',
];

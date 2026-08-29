import type { Category } from '@/types';

export interface AIRecommendation {
  items: string[];
  summary: string;
}

export interface AIListingSuggestion {
  name: string;
  category: Category;
  description: string;
  tags: string[];
}

type NeedContext =
  | 'cleaning'
  | 'moving'
  | 'painting'
  | 'camping'
  | 'party'
  | 'cooking'
  | 'gardening'
  | 'sports'
  | 'repair'
  | 'general';

function detectContext(query: string): NeedContext {
  const q = query.toLowerCase();
  if (/clean|vacuum|mop|dust|wash/.test(q)) return 'cleaning';
  if (/mov|pack|shift|box|relocat/.test(q)) return 'moving';
  if (/paint|wall|brush|roller/.test(q)) return 'painting';
  if (/camp|tent|trek|hik|outdoor/.test(q)) return 'camping';
  if (/party|music|speaker|projector|movie|celebrat|birthday/.test(q)) return 'party';
  if (/cook|kitchen|pot|pan|festival|food/.test(q)) return 'cooking';
  if (/garden|plant|soil|dig|prun/.test(q)) return 'gardening';
  if (/cricket|football|badminton|sport|game|play/.test(q)) return 'sports';
  if (/repair|fix|drill|screw|tool|broken|leak/.test(q)) return 'repair';
  return 'general';
}

const recommendations: Record<NeedContext, AIRecommendation> = {
  cleaning: {
    items: ['Vacuum Cleaner', 'Storage Boxes', 'Mop & Bucket', 'Cleaning Supplies'],
    summary: 'For a thorough cleaning session, a vacuum and some storage boxes to declutter will go a long way.',
  },
  moving: {
    items: ['Storage Boxes', 'Ladder', 'Cordless Drill', 'Trolley / Dolly'],
    summary: 'Moving is easier with sturdy boxes for packing, a dolly for heavy items, and a drill to disassemble furniture.',
  },
  painting: {
    items: ['Ladder', 'Paint Rollers & Brushes', 'Drop Cloth', 'Paint Tray Kit'],
    summary: 'A ladder, quality brushes, and a drop cloth are the essentials for a smooth painting project.',
  },
  camping: {
    items: ['Camping Tent', 'Sleeping Bag', 'Portable Stove', 'Headlamp'],
    summary: 'For a comfortable outdoor trip, a tent, sleeping bag, and portable stove will cover the basics.',
  },
  party: {
    items: ['Bluetooth Speaker', 'HD Projector', 'Folding Table', 'Party Lights'],
    summary: 'A speaker for music, a projector for movies, and a folding table for food make any gathering better.',
  },
  cooking: {
    items: ['Pressure Cooker', 'Large Cooking Pot', 'Food Processor', 'Serving Dishes'],
    summary: 'For cooking for a crowd, a large pressure cooker and extra cookware will save you time.',
  },
  gardening: {
    items: ['Gardening Tool Kit', 'Watering Can', 'Plant Pots', 'Soil & Compost'],
    summary: 'A starter gardening kit with tools and pots is everything you need to begin your garden.',
  },
  sports: {
    items: ['Cricket Bat & Stumps', 'Football', 'Badminton Set', 'Skipping Rope'],
    summary: 'Gear up for a match with a cricket set or football from neighbours nearby.',
  },
  repair: {
    items: ['Cordless Drill', 'Tool Kit', 'Ladder', 'Pipe Wrench'],
    summary: 'For home repairs, a cordless drill and a basic tool kit will handle most fixes.',
  },
  general: {
    items: ['Cordless Drill', 'Ladder', 'Storage Boxes', 'Vacuum Cleaner'],
    summary: 'Here are some commonly borrowed items that neighbours find useful around the home.',
  },
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getRecommendations(query: string): Promise<AIRecommendation> {
  await delay(800 + Math.random() * 600);
  const context = detectContext(query);
  return recommendations[context];
}

const listingSuggestions: Record<string, AIListingSuggestion> = {
  drill: {
    name: 'Cordless Power Drill',
    category: 'Tools',
    description: '18V cordless drill with variable speed, two batteries, and a charger. Ideal for DIY, furniture assembly, and light masonry work.',
    tags: ['power tools', 'DIY', 'home improvement'],
  },
  tent: {
    name: 'Camping Tent',
    category: 'Outdoor',
    description: 'Waterproof 4-person dome tent with rainfly, poles, and carry bag. Perfect for weekend camping and outdoor adventures.',
    tags: ['camping', 'outdoor', 'tent'],
  },
  vacuum: {
    name: 'Vacuum Cleaner',
    category: 'Home',
    description: 'Bagless upright vacuum with HEPA filtration and multiple attachments. Great for deep cleaning carpets and hard floors.',
    tags: ['cleaning', 'home appliance'],
  },
  ladder: {
    name: 'Aluminium Step Ladder',
    category: 'Tools',
    description: 'Lightweight 6-foot aluminium ladder with non-slip steps. Suitable for indoor and light outdoor use.',
    tags: ['ladder', 'home maintenance', 'DIY'],
  },
  speaker: {
    name: 'Bluetooth Speaker',
    category: 'Electronics',
    description: 'Portable waterproof Bluetooth speaker with 12-hour battery life and rich bass. Perfect for parties and outdoor use.',
    tags: ['speaker', 'music', 'bluetooth', 'party'],
  },
  projector: {
    name: 'HD Projector',
    category: 'Electronics',
    description: '1080p projector with HDMI and USB inputs. Great for movie nights, presentations, and events.',
    tags: ['projector', 'electronics', 'movie night'],
  },
  default: {
    name: 'Household Item',
    category: 'Home',
    description: 'A useful household item in good condition, available for neighbours to borrow.',
    tags: ['home', 'household'],
  },
};

export async function analyzeListingPhoto(fileName: string): Promise<AIListingSuggestion> {
  await delay(1200 + Math.random() * 800);
  const key = Object.keys(listingSuggestions).find((k) =>
    fileName.toLowerCase().includes(k),
  );
  return (key && listingSuggestions[key]) || listingSuggestions.default;
}

// ============================================
// Deterministic Parcel Engine (PRD §3.3, PARCEL-001..013)
// No AI. Lookup tables + keyword matching + simple arithmetic.
// ============================================

import { DeliveryVehicle, assignVehicleDual, assignVehicleForWeight } from './deliveryEngine';

export interface ParcelItem {
  id: string;
  category: string;
  categoryIcon: string;
  name: string;
  baseWeightKg: number;
  unitLabel: string;
  keywords: string[];
}

export interface ParcelCategory {
  id: string;
  label: string;
  icon: string;
  items: ParcelItem[];
}

export const PARCEL_CATEGORIES: ParcelCategory[] = [
  {
    id: 'electronics',
    label: 'Electronics',
    icon: 'laptop',
    items: [
      {
        id: 'phone',
        category: 'Electronics',
        categoryIcon: 'laptop',
        name: 'Phone',
        baseWeightKg: 0.5,
        unitLabel: 'each',
        keywords: ['phone', 'smartphone', 'mobile'],
      },
      {
        id: 'laptop',
        category: 'Electronics',
        categoryIcon: 'laptop',
        name: 'Laptop',
        baseWeightKg: 2.5,
        unitLabel: 'each',
        keywords: ['laptop', 'notebook', 'macbook'],
      },
      {
        id: 'tablet',
        category: 'Electronics',
        categoryIcon: 'laptop',
        name: 'Tablet',
        baseWeightKg: 1.0,
        unitLabel: 'each',
        keywords: ['tablet', 'ipad'],
      },
      {
        id: 'tv_small',
        category: 'Electronics',
        categoryIcon: 'laptop',
        name: 'TV (Small)',
        baseWeightKg: 10,
        unitLabel: 'each',
        keywords: ['tv small', 'television', 'tv'],
      },
      {
        id: 'tv_large',
        category: 'Electronics',
        categoryIcon: 'laptop',
        name: 'TV (Large)',
        baseWeightKg: 30,
        unitLabel: 'each',
        keywords: ['tv large', 'big tv', 'plasma'],
      },
    ],
  },
  {
    id: 'books',
    label: 'Books/Docs',
    icon: 'book-open-variant',
    items: [
      {
        id: 'book_small',
        category: 'Books/Docs',
        categoryIcon: 'book-open-variant',
        name: 'Book (Small)',
        baseWeightKg: 0.5,
        unitLabel: 'each',
        keywords: ['book small', 'novel', 'paperback'],
      },
      {
        id: 'book_large',
        category: 'Books/Docs',
        categoryIcon: 'book-open-variant',
        name: 'Book (Large)',
        baseWeightKg: 1.5,
        unitLabel: 'each',
        keywords: ['book large', 'textbook', 'hardcover'],
      },
      {
        id: 'document',
        category: 'Books/Docs',
        categoryIcon: 'book-open-variant',
        name: 'Document/Envelope',
        baseWeightKg: 0.1,
        unitLabel: 'each',
        keywords: ['document', 'envelope', 'letter', 'paper'],
      },
    ],
  },
  {
    id: 'clothing',
    label: 'Clothing',
    icon: 'tshirt-crew',
    items: [
      {
        id: 'dress',
        category: 'Clothing',
        categoryIcon: 'tshirt-crew',
        name: 'Dress',
        baseWeightKg: 0.8,
        unitLabel: 'each',
        keywords: ['dress', 'outfit'],
      },
      {
        id: 'shoes',
        category: 'Clothing',
        categoryIcon: 'tshirt-crew',
        name: 'Shoes',
        baseWeightKg: 1.2,
        unitLabel: 'pair',
        keywords: ['shoe', 'shoes', 'sneaker', 'boot'],
      },
      {
        id: 'suitcase_small',
        category: 'Clothing',
        categoryIcon: 'tshirt-crew',
        name: 'Suitcase (Small)',
        baseWeightKg: 8,
        unitLabel: 'each',
        keywords: ['suitcase small', 'bag small', 'luggage small'],
      },
      {
        id: 'suitcase_large',
        category: 'Clothing',
        categoryIcon: 'tshirt-crew',
        name: 'Suitcase (Large)',
        baseWeightKg: 15,
        unitLabel: 'each',
        keywords: ['suitcase large', 'bag large', 'luggage'],
      },
    ],
  },
  {
    id: 'food',
    label: 'Food',
    icon: 'food',
    items: [
      {
        id: 'pizza',
        category: 'Food',
        categoryIcon: 'food',
        name: 'Pizza',
        baseWeightKg: 1.5,
        unitLabel: 'each',
        keywords: ['pizza'],
      },
      {
        id: 'burger',
        category: 'Food',
        categoryIcon: 'food',
        name: 'Burger & Chips',
        baseWeightKg: 1.2,
        unitLabel: 'each',
        keywords: ['burger', 'chips', 'fries', 'meat pie'],
      },
      {
        id: 'catering',
        category: 'Food',
        categoryIcon: 'food',
        name: 'Catering',
        baseWeightKg: 0.5,
        unitLabel: 'per person',
        keywords: ['catering', 'function', 'party', 'event'],
      },
      {
        id: 'grocery_bag_small',
        category: 'Food',
        categoryIcon: 'food',
        name: 'Grocery Bag (Small)',
        baseWeightKg: 5,
        unitLabel: 'each',
        keywords: ['grocery small', 'shopping bag small', 'groceries'],
      },
      {
        id: 'grocery_bag_large',
        category: 'Food',
        categoryIcon: 'food',
        name: 'Grocery Bag (Large)',
        baseWeightKg: 15,
        unitLabel: 'each',
        keywords: ['grocery large', 'shopping bag large', 'shopping'],
      },
    ],
  },
  {
    id: 'groceries',
    label: 'Groceries',
    icon: 'cart',
    items: [
      {
        id: 'maize_10',
        category: 'Groceries',
        categoryIcon: 'cart',
        name: 'Maize Meal (10kg)',
        baseWeightKg: 10,
        unitLabel: 'bag',
        keywords: ['maize 10', 'mealie 10', 'maize meal'],
      },
      {
        id: 'maize_50',
        category: 'Groceries',
        categoryIcon: 'cart',
        name: 'Maize Meal (50kg)',
        baseWeightKg: 50,
        unitLabel: 'bag',
        keywords: ['maize 50', 'mealie 50', 'mealie meal'],
      },
      {
        id: 'oil_5l',
        category: 'Groceries',
        categoryIcon: 'cart',
        name: 'Cooking Oil (5L)',
        baseWeightKg: 5,
        unitLabel: 'bottle',
        keywords: ['cooking oil', 'oil', 'cooking'],
      },
      {
        id: 'sugar_2',
        category: 'Groceries',
        categoryIcon: 'cart',
        name: 'Sugar (2kg)',
        baseWeightKg: 2,
        unitLabel: 'bag',
        keywords: ['sugar 2'],
      },
      {
        id: 'sugar_10',
        category: 'Groceries',
        categoryIcon: 'cart',
        name: 'Sugar (10kg)',
        baseWeightKg: 10,
        unitLabel: 'bag',
        keywords: ['sugar 10', 'sugar'],
      },
    ],
  },
  {
    id: 'furniture',
    label: 'Furniture',
    icon: 'seat',
    items: [
      {
        id: 'chair',
        category: 'Furniture',
        categoryIcon: 'seat',
        name: 'Chair',
        baseWeightKg: 15,
        unitLabel: 'each',
        keywords: ['chair'],
      },
      {
        id: 'table_small',
        category: 'Furniture',
        categoryIcon: 'seat',
        name: 'Table (Small)',
        baseWeightKg: 25,
        unitLabel: 'each',
        keywords: ['table small', 'desk'],
      },
      {
        id: 'table_large',
        category: 'Furniture',
        categoryIcon: 'seat',
        name: 'Table (Large)',
        baseWeightKg: 50,
        unitLabel: 'each',
        keywords: ['table large', 'dining table'],
      },
      {
        id: 'wardrobe',
        category: 'Furniture',
        categoryIcon: 'seat',
        name: 'Wardrobe',
        baseWeightKg: 80,
        unitLabel: 'each',
        keywords: ['wardrobe', 'closet'],
      },
      {
        id: 'fridge_small',
        category: 'Furniture',
        categoryIcon: 'seat',
        name: 'Fridge (Small)',
        baseWeightKg: 60,
        unitLabel: 'each',
        keywords: ['fridge small', 'bar fridge'],
      },
      {
        id: 'fridge_large',
        category: 'Furniture',
        categoryIcon: 'seat',
        name: 'Fridge (Large)',
        baseWeightKg: 120,
        unitLabel: 'each',
        keywords: ['fridge large', 'fridge', 'refrigerator'],
      },
      {
        id: 'sofa_2',
        category: 'Furniture',
        categoryIcon: 'seat',
        name: 'Sofa (2-seater)',
        baseWeightKg: 80,
        unitLabel: 'each',
        keywords: ['sofa 2', 'couch 2', 'settee'],
      },
      {
        id: 'sofa_3',
        category: 'Furniture',
        categoryIcon: 'seat',
        name: 'Sofa (3-seater)',
        baseWeightKg: 120,
        unitLabel: 'each',
        keywords: ['sofa 3', 'sofa', 'couch'],
      },
    ],
  },
  {
    id: 'building',
    label: 'Building Materials',
    icon: 'hammer',
    items: [
      {
        id: 'cement',
        category: 'Building Materials',
        categoryIcon: 'hammer',
        name: 'Cement',
        baseWeightKg: 50,
        unitLabel: 'bag',
        keywords: ['cement'],
      },
      {
        id: 'sand',
        category: 'Building Materials',
        categoryIcon: 'hammer',
        name: 'Sand',
        baseWeightKg: 1500,
        unitLabel: 'cubic metre',
        keywords: ['sand'],
      },
      {
        id: 'bricks',
        category: 'Building Materials',
        categoryIcon: 'hammer',
        name: 'Bricks',
        baseWeightKg: 3,
        unitLabel: 'each brick',
        keywords: ['brick', 'bricks'],
      },
      {
        id: 'steel',
        category: 'Building Materials',
        categoryIcon: 'hammer',
        name: 'Steel Rod',
        baseWeightKg: 20,
        unitLabel: 'per length',
        keywords: ['steel', 'rebar', 'iron rod'],
      },
      {
        id: 'wood',
        category: 'Building Materials',
        categoryIcon: 'hammer',
        name: 'Wood Plank',
        baseWeightKg: 10,
        unitLabel: 'per plank',
        keywords: ['wood', 'plank', 'timber'],
      },
    ],
  },
  {
    id: 'grain',
    label: 'Grain/Bulk',
    icon: 'barley',
    items: [
      {
        id: 'maize_grain',
        category: 'Grain/Bulk',
        categoryIcon: 'barley',
        name: 'Maize Grain',
        baseWeightKg: 50,
        unitLabel: 'bag',
        keywords: ['maize grain', 'maize'],
      },
      {
        id: 'wheat',
        category: 'Grain/Bulk',
        categoryIcon: 'barley',
        name: 'Wheat',
        baseWeightKg: 50,
        unitLabel: 'bag',
        keywords: ['wheat'],
      },
      {
        id: 'rice',
        category: 'Grain/Bulk',
        categoryIcon: 'barley',
        name: 'Rice',
        baseWeightKg: 50,
        unitLabel: 'bag',
        keywords: ['rice'],
      },
      {
        id: 'soya',
        category: 'Grain/Bulk',
        categoryIcon: 'barley',
        name: 'Soya',
        baseWeightKg: 50,
        unitLabel: 'bag',
        keywords: ['soya', 'soybeans'],
      },
    ],
  },
  {
    id: 'machinery',
    label: 'Machinery',
    icon: 'engine',
    items: [
      {
        id: 'gen_small',
        category: 'Machinery',
        categoryIcon: 'engine',
        name: 'Generator (Small)',
        baseWeightKg: 100,
        unitLabel: 'each',
        keywords: ['generator small', 'genset small', 'generator'],
      },
      {
        id: 'gen_large',
        category: 'Machinery',
        categoryIcon: 'engine',
        name: 'Generator (Large)',
        baseWeightKg: 500,
        unitLabel: 'each',
        keywords: ['generator large', 'genset'],
      },
      {
        id: 'engine',
        category: 'Machinery',
        categoryIcon: 'engine',
        name: 'Engine',
        baseWeightKg: 800,
        unitLabel: 'each',
        keywords: ['engine', 'motor'],
      },
      {
        id: 'pump',
        category: 'Machinery',
        categoryIcon: 'engine',
        name: 'Pump',
        baseWeightKg: 200,
        unitLabel: 'each',
        keywords: ['pump'],
      },
    ],
  },
  {
    id: 'industrial',
    label: 'Industrial/Container',
    icon: 'container',
    items: [
      {
        id: 'container_20',
        category: 'Industrial',
        categoryIcon: 'container',
        name: '20ft Container (Empty)',
        baseWeightKg: 2000,
        unitLabel: 'each',
        keywords: ['20ft', '20 foot', 'container 20'],
      },
      {
        id: 'container_40',
        category: 'Industrial',
        categoryIcon: 'container',
        name: '40ft Container (Empty)',
        baseWeightKg: 4000,
        unitLabel: 'each',
        keywords: ['40ft', '40 foot', 'container 40', 'container'],
      },
      {
        id: 'liquid',
        category: 'Industrial',
        categoryIcon: 'container',
        name: 'Bulk Liquid',
        baseWeightKg: 1,
        unitLabel: 'per litre',
        keywords: ['liquid', 'fuel', 'water', 'diesel', 'petrol'],
      },
    ],
  },
];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getAllItems(): ParcelItem[] {
  return PARCEL_CATEGORIES.flatMap((c) => c.items);
}

// ── Keyword matching (PARCEL-008): deterministic, priority order ──
export function matchKeyword(text: string): ParcelItem | null {
  const t = text.toLowerCase();
  const items = getAllItems();
  for (const item of items) {
    for (const kw of item.keywords) {
      if (t.includes(kw)) return item;
    }
  }
  return null;
}

// ── Quantity parsing (PARCEL-003): regex \d+ (also matches "two", "three"...) ──
const WORD_NUMBERS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  dozen: 12,
};

export function parseQuantity(text: string): number {
  const t = text.toLowerCase();
  const digits = t.match(/\d+/);
  if (digits) return Math.max(1, parseInt(digits[0], 10));
  for (const [word, num] of Object.entries(WORD_NUMBERS)) {
    if (t.includes(` ${word} `) || t.startsWith(`${word} `)) return num;
  }
  return 1;
}

export interface ParcelCalculation {
  item: ParcelItem | null;
  quantity: number;
  totalWeightKg: number;
  volumeCbm: number;
  volumeEstimated: boolean;
  vehicle: DeliveryVehicle;
  weightVehicle: DeliveryVehicle;
  volumeUpgraded: boolean;
  steps: string[];
}

// ── The full deterministic pipeline (PARCEL-001..007) ──
export function calculateParcel(input: {
  description?: string;
  item?: ParcelItem | null;
  quantity?: number;
  customWeightKg?: number | null;
  volumeCbm?: number | null;
  dimensions?: { lengthCm: number; widthCm: number; heightCm: number } | null;
}): ParcelCalculation {
  const steps: string[] = [];

  let item = input.item ?? null;
  let description = (input.description ?? '').trim();

  if (!item && description) {
    item = matchKeyword(description);
    steps.push(`Keyword match → ${item ? item.name : 'no match'}`);
  }

  const quantity = input.quantity ?? (description ? parseQuantity(description) : 1);
  if (description && item) {
    const parsedQty = parseQuantity(description);
    steps.push(`Quantity parsed: ${parsedQty}`);
  }

  const baseWeight = item ? item.baseWeightKg : 0;
  const declaredWeight =
    input.customWeightKg != null ? input.customWeightKg : round2(baseWeight * quantity);
  steps.push(
    input.customWeightKg != null
      ? `Manual override: ${declaredWeight}kg`
      : `Weight: ${baseWeight}kg × ${quantity} = ${declaredWeight}kg`
  );

  let volumeCbm: number;
  let volumeEstimated = false;
  if (input.volumeCbm != null) {
    volumeCbm = input.volumeCbm;
  } else if (input.dimensions) {
    volumeCbm = round2(
      (input.dimensions.lengthCm * input.dimensions.widthCm * input.dimensions.heightCm) / 1_000_000
    );
    steps.push(`Volume: ${volumeCbm} CBM (from dimensions)`);
  } else {
    volumeCbm = estimateVolumeFor(item, declaredWeight);
    volumeEstimated = true;
    steps.push(`Volume: ${volumeCbm} CBM (estimated)`);
  }

  const weightVehicle = assignVehicleForWeight(declaredWeight);
  steps.push(`Weight snap: ${declaredWeight}kg → ${weightVehicle.name}`);

  const vehicle = assignVehicleDual(declaredWeight, volumeCbm);
  const volumeUpgraded = vehicle.id !== weightVehicle.id;
  if (volumeUpgraded) {
    steps.push(
      `Volume check: ${volumeCbm} CBM > ${weightVehicle.maxVolumeCbm} CBM → upgraded to ${vehicle.name}`
    );
  } else {
    steps.push(`Volume check: ${volumeCbm} CBM ≤ ${weightVehicle.maxVolumeCbm} CBM ✅`);
  }

  return {
    item,
    quantity,
    totalWeightKg: declaredWeight,
    volumeCbm,
    volumeEstimated,
    vehicle,
    weightVehicle,
    volumeUpgraded,
    steps,
  };
}

function estimateVolumeFor(item: ParcelItem | null, weightKg: number): number {
  if (
    item?.name &&
    /pillow|blanket|matress|mattress|bulky|furniture|sofa|couch|chair/i.test(item.name)
  ) {
    return Math.max(0.5, round2(weightKg * 0.02));
  }
  if (item?.id === 'container_20') return 25;
  if (item?.id === 'container_40') return 50;
  if (item?.id === 'sand') return weightKg / 1500;
  return weightKg <= 15
    ? 0.02
    : weightKg <= 100
      ? 0.3
      : weightKg <= 500
        ? 1.0
        : weightKg <= 2000
          ? 4.0
          : weightKg <= 5000
            ? 12.0
            : weightKg <= 10000
              ? 28.0
              : 50.0;
}

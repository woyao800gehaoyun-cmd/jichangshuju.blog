export interface AirportPackage {
  id: string;
  name: string;
  price: string;
  price_numeric: number;
  monthly_equivalent: number | null;
  currency: string;
  billing_type: '月付' | '年付' | '一次性套餐' | string;
  traffic: string;
  traffic_gb: number | null;
  traffic_period: string;
  device_limit: string;
  route_info: string;
  notes: string;
  source: string;
  last_verified: string;
  recommended: boolean;
  status: 'active' | 'expired';
}

export interface AirportBrand {
  slug: string;
  name: string;
  archive_code: string;
  logo: string;
  tagline: string;
  description: string;
  official_url: string;
  register_url: string;
  promo_code?: string;
  pricing: string;
  packages: AirportPackage[];
  traffic: string;
  traffic_period: string;
  billing_type: string[];
  route_type: string[];
  protocols: string[];
  clients: string[];
  ip_type: string[];
  advantages: string[];
  limitations: string[];
  target_audience: string[];
  source: string;
  verification_status: string;
  last_verified: string;
  updated_at: string;
  display_order: number;
  promotion_status: string;
  promotion_note: string;
  ranking_reason?: string;
  cta_enabled: boolean;
  review_slug?: string;
}

const modules = import.meta.glob<{ default: AirportBrand }>('../data/airports/*.json', {
  eager: true,
});

export function getAllAirports(): AirportBrand[] {
  const list = Object.values(modules).map((mod) => mod.default);
  return list.sort((a, b) => a.display_order - b.display_order);
}

export function getAirportBySlug(slug: string): AirportBrand | undefined {
  return getAllAirports().find((item) => item.slug === slug);
}

export function getLowestMonthlyPrice(brand: AirportBrand): number | null {
  const active = brand.packages.filter((p) => p.status === 'active' && p.monthly_equivalent !== null);
  if (active.length === 0) return null;
  return Math.min(...active.map((p) => p.monthly_equivalent as number));
}

export function getMaxTrafficGB(brand: AirportBrand): number {
  const nums = brand.packages
    .filter((p) => p.status === 'active' && typeof p.traffic_gb === 'number')
    .map((p) => p.traffic_gb as number);
  return nums.length > 0 ? Math.max(...nums) : 0;
}

export function getAllBillingTypes(): string[] {
  const set = new Set<string>();
  for (const b of getAllAirports()) {
    for (const t of b.billing_type) set.add(t);
  }
  return Array.from(set);
}

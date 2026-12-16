import { getAllAirports, type AirportPackage } from '@utils/airports';

export interface FlatPackageRecord extends AirportPackage {
  brand_slug: string;
  brand_name: string;
  brand_archive_code: string;
  brand_display_order: number;
  brand_register_url: string;
  brand_promo_code?: string;
  unit_price_per_gb: number | null;
}

export function getAllActivePackages(): FlatPackageRecord[] {
  const brands = getAllAirports();
  const records: FlatPackageRecord[] = [];

  for (const brand of brands) {
    for (const pkg of brand.packages) {
      if (pkg.status !== 'active') continue;
      let unitPrice: number | null = null;
      if (pkg.traffic_gb && pkg.traffic_gb > 0) {
        if (pkg.billing_type === '年付' && pkg.monthly_equivalent) {
          unitPrice = Number((pkg.monthly_equivalent / pkg.traffic_gb).toFixed(3));
        } else {
          unitPrice = Number((pkg.price_numeric / pkg.traffic_gb).toFixed(3));
        }
      }
      records.push({
        ...pkg,
        brand_slug: brand.slug,
        brand_name: brand.name,
        brand_archive_code: brand.archive_code,
        brand_display_order: brand.display_order,
        brand_register_url: brand.register_url,
        brand_promo_code: brand.promo_code,
        unit_price_per_gb: unitPrice,
      });
    }
  }

  return records;
}

export function getPackageStats() {
  const pkgs = getAllActivePackages();
  const monthly = pkgs.filter((p) => p.billing_type === '月付');
  const annual = pkgs.filter((p) => p.billing_type === '年付');
  const onetime = pkgs.filter((p) => p.billing_type === '一次性套餐');
  const minMonthly = monthly.length ? Math.min(...monthly.map((p) => p.price_numeric)) : 0;
  const minAnnual = annual.length ? Math.min(...annual.map((p) => p.price_numeric)) : 0;
  const maxTraffic = Math.max(...pkgs.map((p) => p.traffic_gb ?? 0));

  return {
    total: pkgs.length,
    monthlyCount: monthly.length,
    annualCount: annual.length,
    onetimeCount: onetime.length,
    minMonthly,
    minAnnual,
    maxTraffic,
  };
}

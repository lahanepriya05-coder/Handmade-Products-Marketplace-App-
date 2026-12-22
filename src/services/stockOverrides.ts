const STOCK_OVERRIDES_KEY = 'kinara_stock_overrides';

type ProductSource = 'catalog' | 'seller';

interface StockOverrideItem {
  stock: number;
  updatedAt: number;
}

export interface StockAdjustmentItem {
  productId: string;
  quantity: number;
  source?: ProductSource;
}

const buildKey = (productId: string, source: ProductSource) => `${source}:${productId}`;

const readOverrides = (): Record<string, StockOverrideItem> => {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const raw = localStorage.getItem(STOCK_OVERRIDES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    console.error('Failed to read stock overrides', error);
    return {};
  }
};

const writeOverrides = (overrides: Record<string, StockOverrideItem>) => {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(STOCK_OVERRIDES_KEY, JSON.stringify(overrides));
};

export const getOverriddenStock = (
  productId: string,
  source: ProductSource,
  fallbackStock: number
) => {
  const overrides = readOverrides();
  const match = overrides[buildKey(productId, source)];
  return match ? Number(match.stock) : fallbackStock;
};

export const decreaseLocalStock = (
  items: StockAdjustmentItem[],
  options?: { includeSellerProducts?: boolean }
) => {
  const includeSellerProducts = Boolean(options?.includeSellerProducts);
  const overrides = readOverrides();

  items.forEach((item) => {
    const source: ProductSource = item.source === 'seller' ? 'seller' : 'catalog';
    if (source === 'seller' && !includeSellerProducts) {
      return;
    }

    const key = buildKey(item.productId, source);
    const existingStock = overrides[key]?.stock;
    const nextStock = Math.max(0, Number(existingStock ?? 0) - Number(item.quantity || 0));

    overrides[key] = {
      stock: nextStock,
      updatedAt: Date.now(),
    };
  });

  writeOverrides(overrides);
};

export const seedStockOverrides = (
  products: Array<{ id: string; stock: number; source?: ProductSource }>
) => {
  const overrides = readOverrides();
  let hasChanges = false;

  products.forEach((product) => {
    const source: ProductSource = product.source === 'seller' ? 'seller' : 'catalog';
    const key = buildKey(product.id, source);

    if (!overrides[key]) {
      overrides[key] = {
        stock: Number(product.stock || 0),
        updatedAt: Date.now(),
      };
      hasChanges = true;
    }
  });

  if (hasChanges) {
    writeOverrides(overrides);
  }
};

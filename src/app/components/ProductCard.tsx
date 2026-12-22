import { Heart, MapPin, ShoppingCart, Star } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { MarketplaceProduct } from '@/services/marketplaceProducts';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import { useState } from 'react'; // ✅ added

interface ProductCardProps {
  product: MarketplaceProduct;
  onAddToCart?: (id: string) => void;
}

const getStockDisplay = (stock: number) => {
  if (stock <= 0) {
    return {
      label: 'Out of stock',
      className: 'bg-red-100 text-red-700',
    };
  }

  if (stock <= 5) {
    return {
      label: `Only ${stock} left`,
      className: 'bg-amber-100 text-amber-800',
    };
  }

  return {
    label: `${stock} available`,
    className: 'bg-emerald-100 text-emerald-700',
  };
};

export function ProductCard({ product, onAddToCart }: ProductCardProps) {

  const [selectedSize, setSelectedSize] = useState<string>(""); // ✅ added
  const stock = Number(product.stock || 0);
  const stockDisplay = getStockDisplay(stock);
  const isOutOfStock = stock <= 0;

  return (
    <Card className="group overflow-hidden transition-all hover:shadow-lg card card-product">
      
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden" style={{ backgroundColor: 'var(--kinara-cream-light)' }}>
          <ImageWithFallback
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-3 right-3 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.preventDefault();
            }}
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </Link>

      <div className="p-4">
        <div className="mb-2">
          <Badge className="text-xs badge-peach">
            {product.category}
          </Badge>
        </div>

        <Link to={`/product/${product.id}`}>
          <h3 className="font-semibold text-base mb-1 line-clamp-1" style={{ color: 'var(--kinara-brown-primary)' }}>
            {product.name}
          </h3>
        </Link>

        <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--kinara-text-medium)' }}>
          {product.description}
        </p>

        <div className="mb-3">
          <Badge className={`text-xs ${stockDisplay.className}`}>
            {stockDisplay.label}
          </Badge>
        </div>

        {/* 🔥 SIZE SELECT */}
        {product.sizes && (
          <div className="flex gap-2 mb-3 flex-wrap">
            {product.sizes.map((size) => (
              <button
                key={size}
                onClick={(e) => {
                  e.preventDefault(); // 🔥 IMPORTANT
                  setSelectedSize(size);
                }}
                className={`px-2 py-1 text-xs border rounded transition 
                  ${selectedSize === size 
                    ? "bg-black text-white" 
                    : "bg-gray-100 hover:bg-gray-200"}`}
              >
                {size}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1 mb-3">
          <Star className="h-4 w-4" style={{ color: 'var(--kinara-gold)' }} />
          <span className="text-sm font-medium">{product.rating}</span>
          <span className="text-sm" style={{ color: 'var(--kinara-gray-dark)' }}>({product.reviews})</span>
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ImageWithFallback
              src={product.artisan.avatar}
              alt={product.artisan.name}
              className="h-6 w-6 rounded-full object-cover"
            />
            <span className="text-xs" style={{ color: 'var(--kinara-text-medium)' }}>{product.artisan.name}</span>
          </div>
        </div>

        <Link
          to={`/artisans/${product.artisan.id}`}
          className="mb-3 flex items-center justify-between rounded-lg border border-orange-100 bg-orange-50 px-3 py-2 transition hover:border-orange-200 hover:bg-orange-100/70"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">Artisan Profile</p>
            <p className="text-sm font-medium text-gray-900">{product.artisan.name}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-gray-600">
              <MapPin className="h-3.5 w-3.5" />
              {product.artisan.location}
            </p>
          </div>
          <span className="text-xs font-semibold text-orange-700">View</span>
        </Link>

        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold" style={{ color: 'var(--kinara-brown-primary)' }}>
            ₹{product.price.toLocaleString('en-IN')}
          </span>

          <Button
            size="sm"
            variant="primaryBlack"
            disabled={isOutOfStock}
            onClick={(e) => {
              e.preventDefault();

              if (isOutOfStock) {
                return;
              }
              
              if (!selectedSize && product.sizes) {
                alert("Please select size"); // 🔥 validation
                return;
              }

              onAddToCart?.(product.id);
            }}
          >
            <ShoppingCart className="h-4 w-4 mr-1" />
            {isOutOfStock ? 'Sold Out' : 'Add'}
          </Button>
        </div>
      </div>
    </Card>
  );
}

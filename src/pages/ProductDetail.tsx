import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { ProductDetailSkeleton } from '@/app/components/ui/LoadingSkeleton';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import { useCart } from '@/contexts/CartContext';
import { fetchMarketplaceProductById, fetchMarketplaceProducts, MarketplaceProduct } from '@/services/marketplaceProducts';
import { toast } from 'sonner';

const getStockMessage = (stock: number) => {
  if (stock <= 0) {
    return {
      title: 'Out of stock',
      detail: 'This product is currently unavailable.',
      className: 'bg-red-50 text-red-700 border border-red-200',
    };
  }

  if (stock <= 5) {
    return {
      title: `Only ${stock} left`,
      detail: 'Limited stock available. Order soon.',
      className: 'bg-amber-50 text-amber-800 border border-amber-200',
    };
  }

  return {
    title: `${stock} available`,
    detail: 'Ready to ship from the artisan.',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  };
};

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>(""); // ✅ ADDED
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [product, setProduct] = useState<MarketplaceProduct | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<MarketplaceProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { addToCart } = useCart();

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;
      setIsLoading(true);

      const [productData, allProducts] = await Promise.all([
        fetchMarketplaceProductById(id),
        fetchMarketplaceProducts(),
      ]);

      setProduct(productData);
      setRelatedProducts(
        allProducts
          .filter((item) => item.category === productData?.category && item.id !== productData?.id)
          .slice(0, 4)
      );

      setCurrentImageIndex(0);
      setIsLoading(false);
    };

    void loadProduct();
  }, [id]);

  if (isLoading) return <ProductDetailSkeleton />;

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1>Product Not Found</h1>
      </div>
    );
  }

  const stock = Number(product.stock || 0);
  const isOutOfStock = stock <= 0;
  const stockMessage = getStockMessage(stock);

  // ✅ FIXED ADD TO CART
  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error("This product is out of stock");
      return;
    }

    if (product.sizes && !selectedSize) {
      toast.error("Please select size");
      return;
    }

    addToCart({ ...product, selectedSize }, quantity);

    toast.success(`Added ${quantity} item(s)`, {
      description: selectedSize ? `${product.name} (${selectedSize}) added` : `${product.name} added`,
    });

    setQuantity(1);
  };

  // ✅ FIXED BUY NOW
  const handleBuyNow = () => {
    if (isOutOfStock) {
      toast.error("This product is out of stock");
      return;
    }

    if (product.sizes && !selectedSize) {
      toast.error("Please select size");
      return;
    }

    addToCart({ ...product, selectedSize }, quantity);

    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">

      <div className="mx-auto max-w-7xl">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">

          {/* IMAGE */}
          <div>
            <ImageWithFallback
              src={product.images[currentImageIndex]}
              alt={product.name}
              className="h-[420px] w-full rounded-2xl object-cover shadow-sm md:h-[560px] lg:h-[720px]"
            />
          </div>

          {/* DETAILS */}
          <div className="rounded-2xl bg-white p-6 shadow-sm lg:p-8">
            <h1 className="mb-3 text-3xl font-bold text-gray-950">{product.name}</h1>

            <p className="mb-4 text-base leading-7 text-gray-600">{product.description}</p>

            <h3 className="mb-4 text-3xl font-bold text-gray-950">
              ₹{product.price.toLocaleString('en-IN')}
            </h3>

            <div className={`mb-6 rounded-xl px-4 py-3 text-sm ${stockMessage.className}`}>
              <p className="font-semibold">{stockMessage.title}</p>
              <p className="mt-1">{stockMessage.detail}</p>
            </div>

            {product.sizes && (
              <div className="mb-6">
                <h3 className="mb-3 text-lg font-semibold text-gray-950">Available Sizes</h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-full border px-4 py-2 text-sm font-medium transition
                        ${selectedSize === size
                          ? "bg-black text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-gray-100 pt-6">
              <div className="mb-6 flex flex-wrap items-center gap-4">
                <span className="text-sm font-medium text-gray-600">Quantity</span>
                <div className="flex items-center overflow-hidden rounded-full border border-gray-200 bg-white">
                  <button
                    className="px-4 py-2 text-lg text-gray-700 disabled:cursor-not-allowed disabled:text-gray-300"
                    disabled={isOutOfStock}
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </button>
                  <span className="min-w-12 px-4 text-center font-semibold">{quantity}</span>
                  <button
                    className="px-4 py-2 text-lg text-gray-700 disabled:cursor-not-allowed disabled:text-gray-300"
                    disabled={isOutOfStock || quantity >= stock}
                    onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <Button disabled={isOutOfStock} onClick={handleAddToCart}>
                  {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                </Button>

                <Button disabled={isOutOfStock} onClick={handleBuyNow}>
                  Buy Now
                </Button>
              </div>
            </div>
          </div>
        </div>

        <Card className="mt-8 rounded-2xl border-0 bg-white p-6 shadow-sm lg:p-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="flex items-center gap-4">
              <ImageWithFallback
                src={product.artisan.avatar}
                alt={product.artisan.name}
                className="h-16 w-16 rounded-full object-cover"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">Artisan Profile</p>
                <p className="mt-1 text-2xl font-semibold text-gray-950">{product.artisan.name}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-gray-600">
                  <MapPin className="h-4 w-4" />
                  {product.artisan.location}
                </p>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Explore more handmade work from this artisan and learn more about their shop.
                </p>
              </div>
            </div>

            <div className="flex lg:justify-end">
              <Link
                to={`/artisans/${product.artisan.id}`}
                className="inline-flex items-center rounded-full bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-900"
              >
                View Profile
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

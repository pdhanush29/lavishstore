import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft, ShoppingBag, Heart, Star, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Product, CartItem } from "./App";
import { cn } from "@/lib/utils";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [wishlist, setWishlist] = useState<Set<string>>(() => {
    const saved = localStorage.getItem("lavish_wish");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [cartCount, setCartCount] = useState<number>(0);

  useEffect(() => {
    const syncState = () => {
      const savedCart = localStorage.getItem("lavish_cart");
      if (savedCart) {
        const cart = JSON.parse(savedCart);
        const count = cart.reduce((sum: number, item: CartItem) => sum + item.quantity, 0);
        setCartCount(count);
      }
      const savedWish = localStorage.getItem("lavish_wish");
      if (savedWish) setWishlist(new Set(JSON.parse(savedWish)));
    };
    syncState();
    window.addEventListener("cart_updated", syncState);
    window.addEventListener("storage", syncState);
    return () => {
      window.removeEventListener("cart_updated", syncState);
      window.removeEventListener("storage", syncState);
    };
  }, []);

  const addToBag = () => {
    if (!selectedSize) {
      alert("Please select a size first.");
      return;
    }
    const saved = localStorage.getItem("lavish_cart");
    const cart = saved ? JSON.parse(saved) : [];
    const existing = cart.find((i: CartItem) => i.id === product?.id && i.size === selectedSize);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...product, size: selectedSize, quantity: 1 });
    }
    localStorage.setItem("lavish_cart", JSON.stringify(cart));
    
    // Quick and dirty cart counter update via dispatching custom event
    window.dispatchEvent(new Event('cart_updated'));
    alert(`Added ${product?.name} (Size: ${selectedSize}) to Bag!`);
  };

  const toggleWish = () => {
    if(!product) return;
    setWishlist(prev => {
      const next = new Set(prev);
      next.has(product.id) ? next.delete(product.id) : next.add(product.id);
      localStorage.setItem("lavish_wish", JSON.stringify(Array.from(next)));
      window.dispatchEvent(new Event('cart_updated'));
      return next;
    });
  };

  useEffect(() => {
    fetch(`http://localhost:5000/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) setProduct(data);
      })
      .catch(console.error);
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-sm uppercase tracking-widest text-slate-500">Loading Product...</p>
      </div>
    );
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="min-h-screen bg-white">
      {/* Basic Navigation Header */}
      <nav className="border-b border-slate-100 py-4 px-6 md:px-10 flex items-center justify-between sticky top-0 bg-white z-50">
        <Link to="/" className="flex items-center gap-2 text-xs uppercase tracking-widest hover:text-slate-500 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Store
        </Link>
        <div className="font-serif text-xl tracking-widest uppercase font-bold text-black">
          The Lavish Store
        </div>
        <div className="flex items-center gap-6">
          <Link to="/" className="relative hover:text-gold transition-colors outline-none cursor-pointer">
            <Heart className="w-5 h-5 cursor-pointer hover:text-red-500 transition-colors" />
            {wishlist.size > 0 && (
              <span className="absolute top-4 ml-2 bg-gold text-white text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
                {wishlist.size}
              </span>
            )}
          </Link>
          <Link to="/" className="relative cursor-pointer group outline-none">
            <ShoppingBag className="w-5 h-5 group-hover:text-gold transition-colors" />
            {cartCount > 0 && (
              <span className="absolute top-4 ml-2 bg-midnight text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </nav>

      <div className="container mx-auto px-6 md:px-12 py-10 md:py-16 flex flex-col md:flex-row gap-10 md:gap-20">
        
        {/* Left Side: Product Images */}
        <div className="w-full md:w-1/2 flex flex-col gap-4">
          <div className="w-full aspect-[3/4] bg-slate-50 relative flex items-center justify-center p-8 overflow-hidden group">
            <img 
              src={product.images ? product.images[activeImageIndex] : (product as any).image} 
              alt={product.name} 
              className="w-full h-full object-contain mix-blend-multiply transition-transform duration-700 hover:scale-110" 
            />
          </div>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar py-2">
            {(product.images || [product.image]).map((img, i) => (
              <div 
                key={i} 
                onClick={() => setActiveImageIndex(i)}
                className={cn(
                  "w-24 aspect-[3/4] bg-slate-50 border cursor-pointer p-2 shrink-0 transition-all",
                  activeImageIndex === i ? "border-black ring-1 ring-black" : "border-slate-200 hover:border-slate-400"
                )}
              >
                <img src={img} alt={`thumbnail-${i}`} className="w-full h-full object-contain" />
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Product Details */}
        <div className="w-full md:w-1/2 flex flex-col">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-500 mb-6">
            <Link to="/" className="hover:text-black">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/" className="hover:text-black">{product.category}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-black font-semibold">{product.name}</span>
          </div>

          <h2 className="text-xs uppercase tracking-[0.3em] font-bold text-black mb-2">
            {product.category} Brand
          </h2>
          <h1 className="text-2xl md:text-3xl text-slate-800 font-serif leading-tight mb-4">
            {product.name}
          </h1>
          
          <div className="flex items-center gap-3 mb-6">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((_, i) => (
                <Star key={i} className={cn("w-4 h-4", i < Math.floor(product.rating) ? "fill-black text-black" : "text-slate-300")} />
              ))}
            </div>
            <span className="text-xs text-slate-500 underline cursor-pointer">
              {product.reviews} Reviews
            </span>
          </div>

          <div className="mb-8">
            <div className="flex items-end gap-3 mb-1">
              <span className="text-3xl font-semibold tracking-tight text-black">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-slate-400 line-through mb-1">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
            <span className="text-[10px] uppercase tracking-widest text-slate-500">
              Price inclusive of all taxes
            </span>
          </div>

          <Separator className="bg-slate-100 mb-8" />

          {/* Color Selection */}
          <div className="mb-8">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-black mb-4">
              Color
            </h4>
            <div className="flex gap-4">
              <div className="flex flex-col items-center gap-2 cursor-pointer group">
                <div className="w-12 h-12 rounded-full border border-black flex items-center justify-center p-[2px]">
                  <div className="w-full h-full rounded-full bg-slate-500"></div>
                </div>
                <span className="text-[10px] uppercase font-medium">Slate</span>
              </div>
            </div>
          </div>

          {/* Size Selection */}
          <div className="mb-10">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-black">
                Size
              </h4>
              <span className="text-[10px] uppercase tracking-widest text-slate-500 underline cursor-pointer hover:text-black">
                Size Guide
              </span>
            </div>
            
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {SIZES.map((size) => {
                const stock = product.inventory?.[size] || 0;
                const isSelected = selectedSize === size;
                const outOfStock = stock === 0;

                return (
                  <button
                    key={size}
                    disabled={outOfStock}
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "h-12 border relative overflow-hidden transition-all duration-200 flex flex-col items-center justify-center",
                      outOfStock 
                        ? "border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed" 
                        : isSelected
                          ? "border-black text-black ring-1 ring-black bg-slate-50"
                          : "border-slate-200 text-slate-700 hover:border-black hover:text-black"
                    )}
                  >
                    <span className="text-xs font-medium uppercase">{size}</span>
                    
                    {!outOfStock && stock <= 3 && (
                      <div className="absolute inset-x-0 bottom-0 bg-black text-white text-[7px] uppercase font-bold py-[2px] text-center w-full">
                        {stock} left
                      </div>
                    )}
                    
                    {outOfStock && (
                      <div className="absolute inset-0 size-full w-full h-[1px] bg-slate-300 origin-bottom-left -rotate-[25deg] top-1/2" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-4 mb-10">
            <Button onClick={addToBag} className="w-full h-14 bg-black hover:bg-slate-800 text-white rounded-none text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              ADD TO BAG
            </Button>
            <Button onClick={toggleWish} variant="outline" className={cn("w-full h-14 border-black text-black hover:bg-slate-50 rounded-none text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2", wishlist.has(product.id) ? "bg-red-50 text-red-500 border-red-200" : "")}>
              <Heart className={cn("w-5 h-5", wishlist.has(product.id) && "fill-red-500 text-red-500")} />
              {wishlist.has(product.id) ? "SAVED" : "SAVE TO WISHLIST"}
            </Button>
          </div>

          {/* Product Description */}
          <div className="space-y-6">
            <div>
              <h3 className="text-xs uppercase font-bold tracking-widest text-black mb-3">Product Details</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>
            </div>
            
            <Separator className="bg-slate-100" />
            
            <div>
              <h3 className="text-xs uppercase font-bold tracking-widest text-black mb-3">Fabric & Care</h3>
              <p className="text-sm text-slate-600">
                {product.fabric}
              </p>
            </div>

            <Separator className="bg-slate-100" />
            
            <div>
              <h3 className="text-xs uppercase font-bold tracking-widest text-black mb-3">Features</h3>
              <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                {(Array.isArray(product.features) ? product.features : []).map(f => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

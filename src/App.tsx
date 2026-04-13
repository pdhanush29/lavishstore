/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { 
  ShoppingBag, 
  ChevronRight, 
  Menu, 
  Star, 
  ShieldCheck, 
  Truck, 
  X, 
  Plus, 
  Minus, 
  Search,
  Heart,
  Award,
  ArrowRight,
  Mail,
  MapPin,
  Gift,
  CreditCard,
  Phone,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { useState, useRef, useEffect, useMemo } from "react";
import { cn } from "@/lib/utils";
import AdminPanel from "./AdminPanel";

// --- Types ---

export interface Product {
  id: string;
  name: string;
  category: "Premium" | "Imported";
  price: number;
  originalPrice?: number;
  image?: string; // Legacy support
  images: string[];
  description: string;
  features: string[];
  fabric: string;
  isNew?: boolean;
  isBestseller?: boolean;
  rating: number;
  reviews: number;
  inventory?: Record<string, number>;
}

export interface CartItem extends Product {
  quantity: number;
  size: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error";
}

// --- Mock Data ---

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "The Midnight Silk Pinstripe",
    category: "Premium",
    price: 39900,
    images: ["/shirt_hero.png"],
    description: "A masterpiece of textile engineering, woven from a proprietary blend of ultra-fine Italian silk and long-staple cotton. The midnight navy pinstripe commands every room.",
    features: ["Slim-fit tailored", "Mother-of-Pearl buttons", "Spread collar", "French cuffs"],
    fabric: "80% Italian Silk, 20% Long-Staple Cotton",
    isNew: true,
    rating: 4.9,
    reviews: 128,
    inventory: { M: 12, L: 8, XL: 5 },
  },
  {
    id: "2",
    name: "Azure Herringbone Twill",
    category: "Premium",
    price: 29900,
    images: ["/shirt_formal.png"],
    description: "Classic herringbone weave in a breathable Egyptian cotton twill. The azure hue flows effortlessly from boardroom to dinner.",
    features: ["Double-cuff design", "Non-iron finish", "Cutaway collar", "Hidden placket"],
    fabric: "100% Egyptian Cotton Twill",
    isBestseller: true,
    rating: 4.8,
    reviews: 214,
    inventory: { XS: 5, S: 10, M: 20 },
  },
  {
    id: "3",
    name: "Sienna Linen Safari",
    category: "Imported",
    price: 24900,
    images: ["/shirt_linen.png"],
    description: "Premium Irish linen in a warm sienna tone. Relaxed yet refined — the perfect companion for coastal escapes and summer evenings.",
    features: ["Breathable linen", "Chest pockets", "Soft-wash finish", "Button-down collar"],
    fabric: "100% Premium Irish Linen",
    rating: 4.7,
    reviews: 97,
    inventory: { M: 15, L: 15 },
  },
  {
    id: "4",
    name: "Onyx Tuxedo Shirt",
    category: "Premium",
    price: 44900,
    originalPrice: 52900,
    images: ["/shirt_tuxedo.png"],
    description: "The ultimate black-tie essential. Pleated bib front with hidden placket and silk-covered buttons. An ode to timeless elegance.",
    features: ["Pleated bib", "Silk buttons", "Wing collar", "Marcella bib weave"],
    fabric: "Sea Island Cotton Marcella",
    isNew: true,
    rating: 5.0,
    reviews: 56,
    inventory: { S: 5, M: 5 },
  },
  {
    id: "5",
    name: "White Sea Island Cotton",
    category: "Premium",
    price: 34900,
    images: ["https://images.unsplash.com/photo-1621072156002-e2fcced0b170?auto=format&fit=crop&q=90&w=800"],
    description: "The world's rarest cotton. Unmatched softness and luminosity in a crisp optic white that dazzles under any light.",
    features: ["Sea Island Cotton", "Hand-rolled seams", "Classic fit", "Spread collar"],
    fabric: "100% Sea Island Cotton",
    isBestseller: true,
    rating: 4.6,
    reviews: 83,
    inventory: { M: 30, L: 20, XL: 10 },
  },
  {
    id: "6",
    name: "Sage Brushed Flannel",
    category: "Imported",
    price: 22900,
    images: ["/shirt_flannel.png"],
    description: "Ultra-soft brushed cotton flannel in a sage green that speaks of understated luxury. A refined take on weekend dressing.",
    features: ["Brushed finish", "Button-down collar", "Horn buttons", "Chest pocket"],
    fabric: "100% Brushed Cotton Flannel",
    rating: 4.6,
    reviews: 142,
    isNew: true,
    inventory: { M: 25, L: 15 },
  },
  {
    id: "7",
    name: "Ivory Chambray Oxford",
    category: "Imported",
    price: 19900,
    originalPrice: 24900,
    images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=90&w=800"],
    description: "Our signature chambray weave in a warm ivory tone. Breathable, versatile, and unmistakably Lavish.",
    features: ["Oxford weave", "Button-down collar", "Regular fit", "Two-ply fabric"],
    fabric: "100% Chambray Cotton",
    rating: 4.5,
    reviews: 89,
    inventory: { S: 10, M: 10, L: 10 },
  },
  {
    id: "8",
    name: "Slate Grey Merino",
    category: "Imported",
    price: 31900,
    images: ["https://images.unsplash.com/photo-1620012253295-c05818796192?auto=format&fit=crop&q=90&w=800"],
    description: "Extra-fine Merino wool blend for the cooler months. Drapes impeccably, resists wrinkles, and regulates temperature.",
    features: ["Merino wool blend", "Slim fit", "Stand collar", "Anti-wrinkle"],
    fabric: "70% Merino Wool, 30% Cotton",
    isNew: false,
    rating: 4.8,
    reviews: 64,
    inventory: { M: 20, L: 20 },
  },
];

// --- Utility ---

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

// --- Components ---

function StarRating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              "w-2.5 h-2.5",
              star <= Math.floor(rating)
                ? "fill-gold text-gold"
                : star - 0.5 <= rating
                ? "fill-gold/50 text-gold"
                : "fill-transparent text-slate-300"
            )}
          />
        ))}
      </div>
      <span className="text-[9px] uppercase tracking-widest text-slate-400">
        ({reviews})
      </span>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-3 md:gap-5 cursor-pointer group">
      <div className="relative w-14 h-14 md:w-16 md:h-16 flex items-center justify-center overflow-hidden rounded-full shadow-sm border border-slate-200/50 group-hover:border-gold transition-colors duration-500">
        <img
          src="/logo.jpg"
          alt="The Lavish Store Emblem"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex flex-col items-start justify-center pt-1 md:pt-1.5 hidden sm:flex">
        <span className="font-serif text-xl md:text-2xl tracking-[0.2em] md:tracking-[0.25em] uppercase text-midnight font-bold leading-none">
          The Lavish Store
        </span>
        <span className="text-[9px] md:text-[10px] uppercase tracking-[0.4em] text-gold font-medium mt-1">
          Premium Collection
        </span>
      </div>
    </div>
  );
}

function SizeSelector({
  selectedSize,
  onSelect,
}: {
  selectedSize: string;
  onSelect: (size: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {SIZES.map((size) => (
        <button
          key={size}
          onClick={() => onSelect(size)}
          className={cn(
            "w-9 h-9 text-[10px] font-semibold uppercase tracking-wider border transition-all duration-200",
            selectedSize === size
              ? "bg-midnight text-white border-midnight"
              : "bg-white text-midnight border-slate-200 hover:border-gold hover:text-gold"
          )}
        >
          {size}
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("lavish_cart");
    return saved ? JSON.parse(saved) : [];
  });
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [wishlist, setWishlist] = useState<Set<string>>(() => {
    const saved = localStorage.getItem("lavish_wish");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [customerData, setCustomerData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    giftWrap: false,
    notes: ""
  });

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) setProducts(data);
      })
      .catch(console.error);
  }, []);
  const [showAdmin, setShowAdmin] = useState(() => window.location.pathname === '/admin');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 1.08]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0.7]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, -40]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const syncState = () => {
      const savedCart = localStorage.getItem("lavish_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem("lavish_wish");
      if (savedWish) setWishlist(new Set(JSON.parse(savedWish)));
    };
    window.addEventListener("cart_updated", syncState);
    window.addEventListener("storage", syncState);
    return () => {
      window.removeEventListener("cart_updated", syncState);
      window.removeEventListener("storage", syncState);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("lavish_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("lavish_wish", JSON.stringify(Array.from(wishlist)));
  }, [wishlist]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "All") return products;
    return products.filter((p) => p.category === activeCategory);
  }, [activeCategory, products]);

  const addToCart = (product: Product, size: string) => {
    const cartSize = size || "M";
    const available = product.inventory ? (product.inventory[cartSize] || 0) : 0;

    if (available <= 0) {
      showToast(`Sorry, size ${cartSize} is currently out of stock!`, "error");
      return;
    }

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.size === cartSize
      );

      if (existing) {
        if (existing.quantity >= available) {
             showToast(`Maximum stock reached. We only have ${available}.`, "error");
             return prev;
        }

        setTimeout(() => showToast(`Added one more size ${cartSize} to wardrobe`, "success"), 0);

        return prev.map((item) =>
          item.id === product.id && item.size === cartSize
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      setTimeout(() => showToast(`Added to your wardrobe`, "success"), 0);
      return [...prev, { ...product, quantity: 1, size: cartSize }];
    });
  };

  const handleAddProduct = async (p: Product) => {
    try {
      const res = await fetch("http://localhost:5000/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      if (res.ok) {
        setProducts(prev => [p, ...prev]);
        showToast("Product added to collection", "success");
      }
    } catch (e) { console.error(e); }
  };

  const handleUpdateProduct = async (id: string, updated: Product) => {
    try {
      const res = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        setProducts(prev => prev.map(p => p.id === id ? updated : p));
        showToast("Product details updated", "success");
      }
    } catch (e) { console.error(e); }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
        showToast("Product removed from collection", "success");
      }
    } catch (e) { console.error(e); }
  };

  const removeFromCart = (productId: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.id === productId && item.size === size))
    );
  };

  const updateQuantity = (productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === productId && item.size === size) {
          const available = item.inventory ? (item.inventory[size] || 0) : 0;
          const newQty = Math.max(1, Math.min(item.quantity + delta, available));
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleWhatsAppCheckout = () => {
    if (!customerData.name || !customerData.phone || !customerData.address || !customerData.email) {
      showToast("Please fill in all required fields", "error");
      return;
    }

    const WHATSAPP_NUMBER = "+919876543210"; 

    let message = `*NEW LUXURY ORDER - THE LAVISH STORE*\n`;
    message += `=========================\n`;
    message += `*CLIENT PROFILE*\n`;
    message += `Name: ${customerData.name}\n`;
    message += `Email: ${customerData.email}\n`;
    message += `Phone: ${customerData.phone}\n`;
    message += `Address: ${customerData.address}\n`;
    message += `Gift Packaging: ${customerData.giftWrap ? "YES" : "NO"}\n`;
    if (customerData.notes) message += `Notes: ${customerData.notes}\n`;
    
    message += `\n*SELECTED PIECES*\n`;

    cart.forEach((item, index) => {
      message += `${index + 1}. ${item.name.toUpperCase()}\n`;
      message += `   Size: ${item.size} | Qty: ${item.quantity}\n`;
      message += `   Value: ${formatCurrency(item.price * item.quantity)}\n`;
    });

    message += `\n*TOTAL INVESTMENT: ${formatCurrency(cartTotal)}*\n`;
    message += `=========================\n`;
    message += `_Thank you for choosing excellence._\n`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodedMessage}`;

    window.open(whatsappUrl, "_blank");
    
    setCart([]);
    setIsCheckoutOpen(false);
    showToast("Opening WhatsApp for order confirmation...", "success");
    setCustomerData({ name: "", phone: "", email: "", address: "", giftWrap: false, notes: "" });
  };

  return (
    <div
      ref={containerRef}
      style={{ position: "relative" }}
      className="relative min-h-screen overflow-x-hidden selection:bg-gold selection:text-white"
    >
      {/* Ambient Lighting */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[70%] h-full golden-glow opacity-50" />
        <div className="absolute bottom-0 left-0 w-full h-[40vh] atmospheric-mist z-10" />
        <div className="absolute inset-0 infinite-void -z-10" />
      </div>

      {/* ── Navigation ──────────────────────────── */}
      <nav
        className={cn(
          "fixed top-0 left-0 w-full z-50 transition-all duration-500 px-4 md:px-10 flex items-center justify-between",
          isScrolled
            ? "bg-white/90 backdrop-blur-lg py-5 shadow-sm border-b border-slate-100"
            : "bg-transparent py-8 md:py-10"
        )}
      >
        {/* Left: Hamburger + Nav Links */}
        <div className="flex items-center gap-5 md:gap-8">
          <Sheet>
            <SheetTrigger
              render={
                <button className="outline-none">
                  <Menu className="w-5 h-5 cursor-pointer hover:text-gold transition-colors" />
                </button>
              }
            />
            <SheetContent side="left" className="w-[300px] bg-white">
              <SheetHeader className="mb-10">
                <div className="flex justify-center">
                  <img src="/logo.jpg" alt="The Lavish Store" className="w-24 h-24 object-contain rounded-full" />
                </div>
              </SheetHeader>
              <div className="flex flex-col gap-7 text-[11px] uppercase tracking-[0.3em] font-semibold text-center">
                <a href="#hero" className="hover:text-gold transition-colors">Home</a>
                <a href="#shop" className="hover:text-gold transition-colors">Shop Shirts</a>
                <a href="#premium" className="hover:text-gold transition-colors">Premium</a>
                <a href="#imported" className="hover:text-gold transition-colors">Imported Shirts</a>
                <Separator className="bg-slate-100" />
                <a href="#" className="hover:text-gold transition-colors">Bespoke</a>
                <a href="#" className="hover:text-gold transition-colors">Size Guide</a>
                <a href="#" className="hover:text-gold transition-colors">Contact</a>
              </div>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <div className="hidden sm:block">
             <Logo />
          </div>
        </div>

        {/* Mobile Center Logo */}
        <div className="absolute left-1/2 -translate-x-1/2 sm:hidden">
          <Logo />
        </div>

        {/* Right: Icons */}
        <div className="flex items-center gap-5 md:gap-6">
          <button className="hidden sm:block hover:text-gold transition-colors outline-none">
            <Search className="w-4.5 h-4.5" />
          </button>
          <button className="hidden sm:block hover:text-gold transition-colors outline-none">
            <Heart className="w-4.5 h-4.5" />
            {wishlist.size > 0 && (
              <span className="absolute top-4 ml-2 bg-gold text-white text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
                {wishlist.size}
              </span>
            )}
          </button>

          {/* Cart */}
          <Sheet>
            <SheetTrigger
              render={
                <button className="relative cursor-pointer group outline-none">
                  <ShoppingBag className="w-5 h-5 group-hover:text-gold transition-colors" />
                  {cartCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1.5 -right-1.5 bg-gold text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </button>
              }
            />
            <SheetContent className="w-full sm:max-w-md bg-white border-l border-slate-100 flex flex-col p-0">
              <SheetHeader className="p-6 md:p-8 border-b border-slate-50 shrink-0">
                <SheetTitle className="font-serif text-2xl tracking-tight">
                  Your Wardrobe
                </SheetTitle>
                <p className="text-[9px] uppercase tracking-widest text-slate-400">
                  {cartCount} {cartCount === 1 ? "piece" : "pieces"} selected
                </p>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto px-6 md:px-8 min-h-0">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-20">
                    <ShoppingBag className="w-12 h-12 text-slate-200 mb-4" />
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      Your cart is empty
                    </p>
                    <p className="text-[10px] text-slate-300 mt-2 tracking-wider">
                      Discover our curated shirt collection
                    </p>
                  </div>
                ) : (
                  <div className="space-y-8 py-6">
                    {cart.map((item) => (
                      <div key={`${item.id}-${item.size}`} className="flex gap-4 group">
                        <div className="w-20 h-24 bg-slate-50 overflow-hidden flex-shrink-0">
                          <img
                            src={item.images ? item.images[0] : (item as any).image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div>
                            <div className="flex justify-between items-start">
                              <h4 className="text-[11px] uppercase tracking-wider font-semibold text-midnight pr-2">
                                {item.name}
                              </h4>
                              <button
                                onClick={() => removeFromCart(item.id, item.size)}
                                className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-[9px] text-slate-400 uppercase tracking-widest mt-1">
                              {item.category} · Size {item.size}
                            </p>
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3 border border-slate-100 px-2 py-1">
                              <button
                                onClick={() => updateQuantity(item.id, item.size, -1)}
                                className="text-slate-400 hover:text-midnight"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-[10px] font-medium w-4 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.size, 1)}
                                className="text-slate-400 hover:text-midnight"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-xs font-serif">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <SheetFooter className="shrink-0 p-6 md:p-8 bg-slate-50/50 border-t border-slate-100 flex-col gap-4">
                  <div className="w-full space-y-2 mb-2">
                    <div className="flex justify-between text-[10px] uppercase tracking-widest text-slate-400">
                      <span>Subtotal</span>
                      <span className="font-serif text-sm text-midnight">{formatCurrency(cartTotal)}</span>
                    </div>
                    <div className="flex justify-between text-[10px] uppercase tracking-widest text-slate-400">
                      <span>Shipping</span>
                      <span className="text-gold">Complimentary</span>
                    </div>
                    <Separator className="bg-slate-100 my-2" />
                    <div className="flex justify-between text-[10px] uppercase tracking-widest">
                      <span className="font-semibold">Total</span>
                      <span className="font-serif text-lg text-midnight">{formatCurrency(cartTotal)}</span>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setIsCheckoutOpen(true)}
                    className="w-full bg-midnight hover:bg-gold text-white py-7 rounded-none text-[10px] uppercase tracking-[0.3em] transition-all duration-500"
                  >
                    Proceed to Checkout
                    <ArrowRight className="w-3.5 h-3.5 ml-2" />
                  </Button>
                  <p className="text-[9px] text-center text-slate-400 uppercase tracking-widest">
                    White-glove packaging · Free returns
                  </p>
                </SheetFooter>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </nav>

      {/* ── Hero Section ────────────────────────── */}
      <main id="hero" className="relative z-10 pt-28 md:pt-36">
        <div className="container mx-auto px-6 md:px-12 min-h-[85vh] flex flex-col md:flex-row items-center justify-center gap-8 md:gap-20">

          {/* Hero Image */}
          <div className="flex-1 w-full flex justify-center items-center order-1 md:order-none relative">
            <motion.div
              style={{ scale: heroScale, opacity: heroOpacity, y: heroY }}
              initial={{ opacity: 0, y: 60, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.6, ease: [0.23, 1, 0.32, 1] }}
              className="relative group w-full max-w-[300px] md:max-w-none"
            >
              <div className="relative z-10">
                <img
                  src={PRODUCTS[0].images ? PRODUCTS[0].images[0] : (PRODUCTS[0] as any).image}
                  alt={PRODUCTS[0].name}
                  className="w-full h-auto md:max-h-[82vh] object-contain drop-shadow-[0_60px_100px_rgba(0,0,0,0.12)]"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
              </div>
              {/* Glow beneath */}
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[70%] h-10 bg-gold/20 blur-3xl rounded-full -z-10" />
            </motion.div>
          </div>

          {/* Hero Text */}
          <div className="flex-1 max-w-xl text-center md:text-left">
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, delay: 0.4, ease: [0.23, 1, 0.32, 1] }}
            >
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="text-[10px] uppercase tracking-[0.4em] text-gold font-bold mb-5 block"
              >
                The Lavish Store · SS 2026
              </motion.span>

              <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl leading-[1.05] mb-6 text-midnight">
                {PRODUCTS[0].name.split(" ").slice(0, 2).join(" ")}{" "}
                <br />
                <span className="italic font-normal text-gold/90">
                  {PRODUCTS[0].name.split(" ").slice(2).join(" ")}
                </span>
              </h1>

              <p className="text-sm md:text-base text-slate-500 leading-relaxed mb-4 font-light px-4 md:px-0">
                {PRODUCTS[0].description}
              </p>

              <div className="flex items-center justify-center md:justify-start gap-3 mb-8">
                <StarRating rating={PRODUCTS[0].rating} reviews={PRODUCTS[0].reviews} />
                <span className="text-[9px] uppercase tracking-widest text-slate-300">|</span>
                <span className="text-[9px] uppercase tracking-widest text-slate-400">{PRODUCTS[0].fabric}</span>
              </div>

              {/* Features */}
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-10">
                {PRODUCTS[0].features.map((f) => (
                  <span key={f} className="text-[9px] uppercase tracking-widest border border-slate-200 px-3 py-1.5 text-slate-500 hover:border-gold hover:text-gold transition-colors duration-300">
                    {f}
                  </span>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center md:items-start gap-6 justify-center md:justify-start">
                <div className="flex flex-col items-center md:items-start">
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 mb-1">Investment</span>
                  <span className="font-serif text-3xl text-midnight">
                    {formatCurrency(PRODUCTS[0].price)}
                  </span>
                </div>
                <div className="flex flex-col gap-3 w-full sm:w-auto">
                  <Button
                    onClick={() => addToCart(PRODUCTS[0], selectedSizes["1"] || "M")}
                    className="bg-midnight hover:bg-gold text-white px-10 py-7 rounded-none text-[10px] uppercase tracking-[0.3em] transition-all duration-500 group"
                  >
                    Add to Wardrobe
                    <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                  <a href="#shop" className="text-[9px] uppercase tracking-[0.3em] text-slate-400 hover:text-gold transition-colors text-center">
                    Explore Full Collection →
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[8px] uppercase tracking-[0.4em] text-slate-300">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-slate-300 to-transparent animate-pulse" />
        </motion.div>
      </main>

      {/* ── Brand Strip ─────────────────────────── */}
      <section className="bg-midnight py-6 relative z-10 overflow-hidden">
        <div className="flex items-center gap-12 brand-marquee">
          {[
            "Italian Silk", "Egyptian Cotton", "Sea Island Cotton", "Irish Linen",
            "Merino Wool", "Slim Fit", "Classic Fit", "Bespoke Available",
            "Hand-finished Seams", "Mother-of-Pearl Buttons", "Italian Silk", "Egyptian Cotton",
          ].map((text, i) => (
            <span key={i} className="text-[9px] uppercase tracking-[0.4em] text-gold/60 whitespace-nowrap font-medium">
              {text}
            </span>
          ))}
        </div>
      </section>

      {/* ── Collection Grid ──────────────────────── */}
      <section id="shop" className="bg-white py-20 md:py-32 relative z-10">
        <div className="container mx-auto px-6">

          {/* Section Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-8">
            <div>
              <span className="text-[10px] uppercase tracking-[0.4em] text-gold font-bold mb-3 block">
                The Collection
              </span>
              <h2 className="font-serif text-3xl md:text-5xl text-midnight">
                Curated Shirt Atelier
              </h2>
              <p className="text-xs text-slate-400 mt-3 uppercase tracking-wider max-w-sm">
                Every piece handpicked for its fabric, construction, and sartorial excellence.
              </p>
            </div>

            {/* Category Tabs */}
            <Tabs
              defaultValue="All"
              className="w-full md:w-auto overflow-x-auto"
              onValueChange={setActiveCategory}
            >
              <TabsList className="bg-transparent border-b border-slate-100 rounded-none h-auto p-0 gap-5 md:gap-8 flex-nowrap">
                {["All", "Formal", "Casual", "Evening", "Linen"].map((cat) => (
                  <TabsTrigger
                    key={cat}
                    value={cat}
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:text-midnight px-0 py-4 text-[9px] md:text-[10px] uppercase tracking-[0.25em] font-bold transition-all whitespace-nowrap text-slate-400"
                  >
                    {cat}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-8 gap-y-12 md:gap-y-16">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product, idx) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.5, delay: idx * 0.07 }}
                  className="group"
                >
                  {/* Image Container */}
                  <div className="relative aspect-[3/4] bg-slate-50 overflow-hidden mb-4">
                    <img
                      src={product.images ? product.images[0] : (product as any).image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      {product.isNew && (
                        <Badge className="bg-gold text-white rounded-none text-[7px] uppercase tracking-widest px-2 py-0.5 border-none font-semibold">
                          New
                        </Badge>
                      )}
                      {product.isBestseller && (
                        <Badge className="bg-midnight text-white rounded-none text-[7px] uppercase tracking-widest px-2 py-0.5 border-none font-semibold">
                          Bestseller
                        </Badge>
                      )}
                      {product.originalPrice && (
                        <Badge className="bg-red-500 text-white rounded-none text-[7px] uppercase tracking-widest px-2 py-0.5 border-none font-semibold">
                          Sale
                        </Badge>
                      )}
                    </div>

                    {/* Wishlist Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      className="absolute bottom-3 right-3 w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center opacity-100 md:opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 z-10"
                    >
                      <Heart
                        className={cn(
                          "w-4 h-4 transition-colors",
                          wishlist.has(product.id) ? "fill-red-500 text-red-500" : "text-midnight"
                        )}
                      />
                    </button>
                    
                    {/* Quick View Quick Action */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setQuickViewProduct(product);
                      }}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-6 py-2 text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-sm border border-slate-200 hover:bg-black hover:text-white"
                    >
                      Quick View
                    </button>
                    
                    {/* Click overlay for future quick view (optional) */}
                    <Link 
                      className="absolute inset-0 z-0" 
                      to={`/product/${product.id}`}
                    />
                  </div>

                  {/* Product Info */}
                  <Link to={`/product/${product.id}`} className="block space-y-1 mt-2 text-center md:text-left group/info">
                    <p className="text-[12px] uppercase text-midnight font-bold tracking-wide">
                      {product.category} Brand
                    </p>
                    <h3 className="text-sm text-slate-600 line-clamp-1">
                      {product.name}
                    </h3>

                    <div className="flex items-center justify-center md:justify-start gap-2 pt-1 font-sans">
                      <span className="font-semibold text-sm">
                        {formatCurrency(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[12px] text-slate-400 line-through">
                          {formatCurrency(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Load More */}
          <div className="flex justify-center mt-16">
            <Button
              variant="outline"
              className="rounded-none border-midnight text-midnight hover:bg-midnight hover:text-white px-16 py-7 text-[10px] uppercase tracking-[0.3em] transition-all duration-500"
            >
              View All Shirts
            </Button>
          </div>
        </div>
      </section>

      {/* ── Brand Story Banner ─────────────────── */}
      <section className="relative z-10 overflow-hidden">
        <div className="grid md:grid-cols-2 min-h-[500px]">
          <div className="bg-midnight flex flex-col justify-center px-10 md:px-20 py-16 md:py-24 text-white">
            <span className="text-[9px] uppercase tracking-[0.4em] text-gold font-bold mb-6 block">Our Philosophy</span>
            <h2 className="font-serif text-3xl md:text-4xl leading-tight mb-6">
              A Shirt Worth<br />
              <span className="italic font-normal">Every Thread</span>
            </h2>
            <p className="text-[11px] md:text-sm text-slate-300 leading-relaxed mb-8 uppercase tracking-wider font-light max-w-md">
              At The Lavish Store, we believe a shirt is not merely a garment — it is a statement of identity. Each piece is crafted with obsessive attention to fabric, construction, and fit.
            </p>
            <div className="grid grid-cols-3 gap-6 mb-10">
              {[
                { num: "200+", label: "Fabrics Curated" },
                { num: "12", label: "Master Tailors" },
                { num: "48hr", label: "Bespoke Turnaround" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-2xl md:text-3xl text-gold">{stat.num}</p>
                  <p className="text-[8px] uppercase tracking-widest text-slate-400 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
            <Button className="bg-gold hover:bg-white hover:text-midnight text-white rounded-none px-10 py-6 text-[10px] uppercase tracking-[0.3em] transition-all duration-500 w-fit">
              Our Story
              <ArrowRight className="w-3.5 h-3.5 ml-2" />
            </Button>
          </div>
          <div className="relative overflow-hidden min-h-[300px] md:min-h-auto">
            <img
              src="/shirt_tuxedo.png"
              alt="Lavish craftsmanship"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-midnight/30 to-transparent" />
          </div>
        </div>
      </section>

      {/* ── Features Strip ─────────────────────── */}
      <section className="bg-white py-16 md:py-24 relative z-10 border-t border-slate-50">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              {
                icon: <ShieldCheck className="w-6 h-6 text-gold" />,
                title: "Unrivaled Quality",
                desc: "Every stitch inspected by our master tailors in Milan.",
              },
              {
                icon: <Truck className="w-6 h-6 text-gold" />,
                title: "Complimentary Delivery",
                desc: "White-glove worldwide shipping on all collection pieces.",
              },
              {
                icon: <Award className="w-6 h-6 text-gold" />,
                title: "Lifetime Guarantee",
                desc: "Complimentary repairs and maintenance for life.",
              },
              {
                icon: <Star className="w-6 h-6 text-gold" />,
                title: "Bespoke Service",
                desc: "Custom measurements and monogramming available.",
              },
            ].map((feat) => (
              <div key={feat.title} className="flex flex-col items-center text-center group">
                <div className="w-14 h-14 rounded-full border border-slate-100 flex items-center justify-center mb-5 group-hover:border-gold transition-colors duration-500">
                  {feat.icon}
                </div>
                <h3 className="font-serif text-base md:text-lg mb-2">{feat.title}</h3>
                <p className="text-[9px] md:text-[10px] text-slate-400 leading-relaxed uppercase tracking-wider">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────── */}
      <section className="bg-slate-50 py-16 md:py-24 relative z-10">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-[10px] uppercase tracking-[0.4em] text-gold font-bold mb-3 block">Clientele</span>
            <h2 className="font-serif text-3xl md:text-4xl text-midnight">What They Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                quote: "The Midnight Silk Pinstripe is the finest shirt I have ever worn. The attention to detail is extraordinary.",
                author: "Arjun Mehta",
                role: "Creative Director, Mumbai",
                rating: 5,
              },
              {
                quote: "I ordered the Onyx Tuxedo Shirt for a gala event. Multiple people asked where I got it. Simply sublime.",
                author: "Rahul Singhania",
                role: "Investment Director, Delhi",
                rating: 5,
              },
              {
                quote: "The Sea Island Cotton shirt is indescribably soft. Worth every paisa. The Lavish Store has a lifelong customer.",
                author: "Vikram Bose",
                role: "Architect, Bengaluru",
                rating: 5,
              },
            ].map((t) => (
              <div key={t.author} className="bg-white p-8 border border-slate-100 hover:border-gold/30 transition-colors duration-500">
                <div className="flex gap-0.5 mb-6">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-gold text-gold" />
                  ))}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed font-light italic mb-6">
                  "{t.quote}"
                </p>
                <Separator className="bg-slate-100 mb-6" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-midnight">{t.author}</p>
                  <p className="text-[9px] uppercase tracking-widest text-slate-400 mt-1">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter ──────────────────────────── */}
      <section className="bg-midnight py-16 md:py-24 relative z-10">
        <div className="container mx-auto px-6 text-center">
          <span className="text-[9px] uppercase tracking-[0.4em] text-gold font-bold mb-4 block">Private Access</span>
          <h2 className="font-serif text-3xl md:text-4xl text-white mb-4">
            Join The Inner Circle
          </h2>
          <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-10 max-w-md mx-auto">
            First access to new arrivals, exclusive offers, and invitations to private trunk shows.
          </p>
          <div className="flex flex-col sm:flex-row gap-0 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 bg-white/5 border border-white/10 text-white placeholder-slate-500 text-[11px] uppercase tracking-widest px-6 py-4 outline-none focus:border-gold transition-colors"
            />
            <Button className="bg-gold hover:bg-white hover:text-midnight text-white rounded-none px-8 py-4 text-[10px] uppercase tracking-[0.3em] transition-all duration-500 h-full">
              Subscribe
            </Button>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────── */}
      <footer className="bg-[#06091a] text-white py-16 md:py-24 relative z-10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-12">
            {/* Brand */}
            <div className="max-w-xs w-full text-center md:text-left">
              <div className="flex justify-center md:justify-start mb-4">
                <img src="/logo.jpg" alt="The Lavish Store" className="w-16 h-16 rounded-full object-contain" />
              </div>
              <h4 className="font-serif text-xl mb-3 text-white">The Lavish Store</h4>
              <p className="text-[9px] uppercase tracking-[0.2em] text-slate-500 leading-relaxed">
                Premium collection destination. Defining the pinnacle of sartorial excellence through the world's finest fabrics.
              </p>
            </div>

            {/* Links */}
            <div className="grid grid-cols-3 gap-10 md:gap-16 w-full md:w-auto">
              <div className="space-y-5">
                <span className="text-[9px] uppercase tracking-[0.3em] text-gold font-bold">Shop</span>
                <ul className="space-y-3 text-[9px] uppercase tracking-widest text-slate-400">
                  {["New Arrivals", "Formal Shirts", "Casual Shirts", "Evening Wear", "Linen Collection"].map((l) => (
                    <li key={l}><a href="#" className="hover:text-white transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
              <div className="space-y-5">
                <span className="text-[9px] uppercase tracking-[0.3em] text-gold font-bold">Atelier</span>
                <ul className="space-y-3 text-[9px] uppercase tracking-widest text-slate-400">
                  {["Bespoke", "Size Guide", "Fabric Guide", "Care Guide", "Gift Cards"].map((l) => (
                    <li key={l}><a href="#" className="hover:text-white transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
              <div className="space-y-5">
                <span className="text-[9px] uppercase tracking-[0.3em] text-gold font-bold">Service</span>
                <ul className="space-y-3 text-[9px] uppercase tracking-widest text-slate-400">
                  {["Contact Us", "Shipping", "Returns", "Privacy", "Terms"].map((l) => (
                    <li key={l}><a href="#" className="hover:text-white transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <Separator className="bg-white/5 mb-8" />

          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
            <span className="text-[8px] uppercase tracking-[0.3em] text-slate-600">
              © 2026 The Lavish Store. All Rights Reserved. Premium Collection Destination.
            </span>
            <div className="flex gap-6 text-[8px] uppercase tracking-[0.3em] text-slate-600">
              <a href="#" className="hover:text-gold transition-colors">Privacy</a>
              <a href="#" className="hover:text-gold transition-colors">Terms</a>
              <button onClick={() => { setShowAdmin(true); window.history.pushState({}, '', '/admin'); }} className="hover:text-gold transition-colors">Admin Portal</button>
            </div>
          </div>
        </div>
      </footer>

      {/* Toasts */}
      <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              className={cn(
                "px-6 py-4 shadow-xl pointer-events-auto border",
                t.type === "success" ? "bg-midnight text-white border-midnight" : "bg-white text-red-600 border-red-100"
              )}
            >
              <p className="text-[10px] uppercase tracking-widest font-semibold">{t.message}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewProduct(null)}
            className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-5xl h-[85vh] md:h-[600px] flex flex-col md:flex-row relative shadow-2xl rounded-sm overflow-hidden"
            >
              <button
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center bg-white rounded-full text-slate-500 hover:text-black transition-colors shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left Side: Images */}
              <div className="w-full md:w-[60%] flex h-[50vh] md:h-full bg-slate-50 p-6 gap-4">
                {/* Thumbnails (Mocked) */}
                <div className="hidden md:flex flex-col gap-3 overflow-y-auto w-20 hide-scrollbar py-2">
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <div key={idx} className="w-full aspect-[3/4] bg-white border border-slate-200 p-1 cursor-pointer hover:border-black transition-colors shrink-0">
                      <img src={quickViewProduct.images ? quickViewProduct.images[0] : (quickViewProduct as any).image} alt="thumbnail" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
                
                {/* Main Image */}
                <div className="flex-1 relative bg-white flex items-center justify-center">
                  <div className="absolute top-4 left-4 bg-black text-white text-[10px] uppercase font-bold px-3 py-1">
                    NEW
                  </div>
                  <img
                    src={quickViewProduct.images ? quickViewProduct.images[0] : (quickViewProduct as any).image}
                    alt={quickViewProduct.name}
                    className="w-full h-full object-contain max-h-full"
                  />
                </div>
              </div>

              {/* Right Side: Details */}
              <div className="w-full md:w-[40%] flex flex-col h-[35vh] md:h-full bg-white border-l border-slate-100 min-h-0">
                <div className="flex-1 pr-4 overflow-y-auto">
                  <div className="p-8 pb-4">
                    <h2 className="text-xl font-bold tracking-wider uppercase text-black mb-1">
                      {quickViewProduct.category} Brand
                    </h2>
                    <p className="text-sm text-slate-600 mb-6">
                      {quickViewProduct.name}
                    </p>

                    <div className="mb-2">
                      <span className="text-2xl font-semibold text-black block tracking-tight">
                        {formatCurrency(quickViewProduct.price)}
                      </span>
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest mt-1 block">
                        Price inclusive of all taxes
                      </span>
                    </div>
                  </div>

                  <Separator className="bg-slate-100 mb-6 mx-8" />

                  <div className="px-8 space-y-6">
                    {/* Color Options */}
                    <div>
                      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-black mb-3">
                        Select Color
                      </h4>
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center gap-1 cursor-pointer group">
                          <div className="w-10 h-10 rounded-full border-2 border-black flex items-center justify-center p-0.5">
                            <div className="w-full h-full rounded-full bg-slate-500"></div>
                          </div>
                          <span className="text-[9px] text-slate-500 uppercase">Gray</span>
                        </div>
                      </div>
                    </div>

                    {/* Size Options */}
                    <div className="pb-8">
                      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-black mb-3">
                        Select Size
                      </h4>
                      <div className="grid grid-cols-4 gap-2">
                        {SIZES.map((size) => {
                          const stock = quickViewProduct.inventory?.[size] || 0;
                          const isSelected = selectedSizes[quickViewProduct.id] === size;
                          const outOfStock = stock === 0;

                          return (
                            <button
                              key={size}
                              disabled={outOfStock}
                              onClick={() => setSelectedSizes(prev => ({ ...prev, [quickViewProduct.id]: size }))}
                              className={cn(
                                "flex flex-col items-center justify-center py-2 px-1 border relative overflow-hidden transition-all duration-200",
                                outOfStock 
                                  ? "border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50" 
                                  : isSelected
                                    ? "border-black text-black ring-1 ring-black"
                                    : "border-slate-200 text-slate-600 hover:border-black hover:text-black",
                              )}
                            >
                              <span className="text-xs font-medium uppercase">{size}</span>
                              
                              {!outOfStock && stock <= 3 && (
                                <div className="absolute inset-x-0 bottom-0 bg-black text-white text-[8px] font-semibold uppercase py-[1px] text-center w-full">
                                  {stock} left
                                </div>
                              )}
                              {outOfStock && (
                                <div className="absolute inset-0 size-full w-full h-[1px] bg-slate-300 origin-bottom-left -rotate-45 top-1/2" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-6 md:p-8 pt-4 bg-white mt-auto flex flex-col gap-3 shrink-0 border-t border-slate-100">
                  <Button
                    onClick={() => {
                        const targetSize = selectedSizes[quickViewProduct.id] || "M";
                        addToCart(quickViewProduct, targetSize);
                    }}
                    className="w-full bg-[#111] hover:bg-black text-white h-12 md:h-14 rounded-none text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    ADD TO CART
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-black text-black hover:bg-slate-50 h-12 md:h-14 rounded-none text-xs uppercase tracking-widest font-semibold"
                  >
                    PRODUCT DETAILS
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showAdmin && (
        <AdminPanel 
          products={products}
          onAddProduct={handleAddProduct} 
          onUpdateProduct={handleUpdateProduct} 
          onDeleteProduct={handleDeleteProduct} 
          onClose={() => { setShowAdmin(false); window.history.pushState({}, '', '/'); }} 
        />
      )}

      {/* Checkout Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="max-w-4xl bg-white p-0 rounded-none border border-slate-100 overflow-y-auto max-h-[95vh] md:max-h-[90vh]">
          <div className="flex flex-col md:flex-row min-h-fit md:min-h-[500px]">
            {/* Left: Form */}
            <div className="flex-1 p-8 md:p-12 border-r border-slate-50">
              <DialogHeader className="mb-10">
                 <div className="flex items-center gap-2 mb-4">
                    <ShieldCheck className="w-4 h-4 text-gold" />
                    <span className="text-[9px] uppercase tracking-[0.4em] text-gold font-bold">Secure Checkout</span>
                 </div>
                <DialogTitle className="font-serif text-3xl tracking-tight text-midnight uppercase mb-2">
                  Client Information
                </DialogTitle>
                <DialogDescription className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-medium">
                  Complete your details for white-glove delivery
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label htmlFor="name" className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold flex items-center gap-2">
                      <Star className="w-3 h-3 text-gold" /> Full Name *
                    </Label>
                    <div className="relative">
                      <Input 
                        id="name" 
                        placeholder="e.g. Alexander Hamilton" 
                        className="rounded-none border-0 border-b border-slate-200 focus:border-gold h-12 text-xs px-0 bg-transparent transition-all"
                        value={customerData.name}
                        onChange={(e) => setCustomerData(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label htmlFor="email" className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold flex items-center gap-2">
                       <Mail className="w-3 h-3 text-gold" /> Email Address *
                    </Label>
                    <Input 
                      id="email" 
                      type="email"
                      placeholder="alexander@luxury.com" 
                      className="rounded-none border-0 border-b border-slate-200 focus:border-gold h-12 text-xs px-0 bg-transparent transition-all"
                      value={customerData.email}
                      onChange={(e) => setCustomerData(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label htmlFor="phone" className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold flex items-center gap-2">
                      <Phone className="w-3 h-3 text-gold" /> WhatsApp Number *
                    </Label>
                    <Input 
                      id="phone" 
                      placeholder="+91 98XXX XXXXX" 
                      className="rounded-none border-0 border-b border-slate-200 focus:border-gold h-12 text-xs px-0 bg-transparent transition-all"
                      value={customerData.phone}
                      onChange={(e) => setCustomerData(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                  
                  <div className="flex items-center gap-3 pt-6">
                    <button 
                      onClick={() => setCustomerData(prev => ({ ...prev, giftWrap: !prev.giftWrap }))}
                      className={cn(
                        "w-5 h-5 border flex items-center justify-center transition-all duration-300",
                        customerData.giftWrap ? "bg-midnight border-midnight text-white" : "border-slate-200"
                      )}
                    >
                      {customerData.giftWrap && <Gift className="w-3 h-3" />}
                    </button>
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Complimentary Gift Packaging</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor="address" className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-gold" /> Delivery Address *
                  </Label>
                  <textarea 
                    id="address" 
                    placeholder="Enter your full shipping address for courier dispatch"
                    className="w-full min-h-[80px] py-4 text-xs border-0 border-b border-slate-200 rounded-none focus:border-gold focus:outline-none bg-transparent transition-all"
                    value={customerData.address}
                    onChange={(e) => setCustomerData(prev => ({ ...prev, address: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor="notes" className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold">Sartorial Preferences (Optional)</Label>
                  <Input 
                    id="notes" 
                    placeholder="Any specific instructions for our tailors or delivery team?" 
                    className="rounded-none border-0 border-b border-slate-200 focus:border-gold h-12 text-xs px-0 bg-transparent transition-all"
                    value={customerData.notes}
                    onChange={(e) => setCustomerData(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </div>
              
              <div className="mt-12">
                <Button 
                  onClick={handleWhatsAppCheckout}
                  className="w-full bg-midnight hover:bg-gold text-white py-8 rounded-none text-[11px] uppercase tracking-[0.4em] font-bold transition-all duration-700 relative group overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-3">
                    Complete Order via WhatsApp <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gold translate-y-full group-hover:translate-y-0 transition-transform duration-500 -z-0" />
                </Button>
                <div className="flex items-center justify-center gap-6 mt-6">
                   <div className="flex items-center gap-1.5 grayscale opacity-50">
                      <ShieldCheck className="w-3 h-3" />
                      <span className="text-[8px] uppercase tracking-widest">SSL Secure</span>
                   </div>
                   <div className="flex items-center gap-1.5 grayscale opacity-50">
                      <CreditCard className="w-3 h-3" />
                      <span className="text-[8px] uppercase tracking-widest">CoD Available</span>
                   </div>
                </div>
              </div>
            </div>

            {/* Right: Summary */}
            <div className="w-full md:w-[320px] bg-slate-50 p-8 md:p-10 flex flex-col">
              <h4 className="font-serif text-lg mb-8 uppercase tracking-tight text-midnight">Order Summary</h4>
              
              <div className="flex-1 overflow-y-auto space-y-6 max-h-[300px] pr-2 custom-scrollbar">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex gap-3">
                    <div className="w-16 h-20 bg-white border border-slate-100 p-1 flex-shrink-0">
                       <img src={item.images ? item.images[0] : (item as any).image} className="w-full h-full object-cover" alt={item.name} />
                    </div>
                    <div>
                       <p className="text-[9px] font-bold uppercase tracking-wider text-midnight line-clamp-2">{item.name}</p>
                       <p className="text-[8px] text-slate-400 mt-1 uppercase tracking-widest">Size {item.size} · Qty {item.quantity}</p>
                       <p className="text-[10px] font-serif mt-2">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-8 space-y-3">
                 <div className="flex justify-between text-[9px] uppercase tracking-widest text-slate-400">
                    <span>Subtotal</span>
                    <span className="text-midnight">{formatCurrency(cartTotal)}</span>
                 </div>
                 <div className="flex justify-between text-[9px] uppercase tracking-widest text-slate-400">
                    <span>Delivery</span>
                    <span className="text-gold font-bold">Complimentary</span>
                 </div>
                 <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                    <div>
                       <span className="text-[8px] uppercase tracking-widest text-slate-400 block mb-1">Final Amount</span>
                       <span className="text-[9px] uppercase tracking-[0.2em] font-bold">Total Investment</span>
                    </div>
                    <span className="text-xl font-serif text-midnight">{formatCurrency(cartTotal)}</span>
                 </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Product } from "./App";
import { Button } from "@/components/ui/button";
import { X, Upload, Edit, Trash2, Plus, ArrowRight, Package, ShieldCheck, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

interface AdminPanelProps {
  products: Product[];
  onAddProduct: (p: Product) => void;
  onUpdateProduct: (id: string, p: Product) => void;
  onDeleteProduct: (id: string) => void;
  onClose: () => void;
}

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export default function AdminPanel({ products, onAddProduct, onUpdateProduct, onDeleteProduct, onClose }: AdminPanelProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [activeTab, setActiveTab] = useState<"manage" | "add" | "edit">("manage");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Casual");
  const [description, setDescription] = useState("");
  const [fabric, setFabric] = useState("");
  const [features, setFeatures] = useState(""); // Comma-separated
  const [isNew, setIsNew] = useState(true);
  const [isBestseller, setIsBestseller] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [inventory, setInventory] = useState<Record<string, number>>({});

  useEffect(() => {
    if (activeTab === "add") {
      resetForm();
    }
  }, [activeTab]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "admin" && password === "admin") {
      setIsLoggedIn(true);
    } else {
      alert("Invalid credentials. Try admin / admin.");
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleInventoryChange = (size: string, qty: string) => {
    setInventory(prev => ({
      ...prev,
      [size]: parseInt(qty) || 0
    }));
  };

  const resetForm = () => {
    setName("");
    setPrice("");
    setCategory("Casual");
    setDescription("");
    setFabric("");
    setFeatures("");
    setIsNew(true);
    setIsBestseller(false);
    setImagePreviews([]);
    setInventory({});
    setEditingId(null);
  }

  const startEdit = (product: Product) => {
    setName(product.name);
    setPrice(product.price.toString());
    setCategory(product.category);
    setDescription(product.description || "");
    setFabric(product.fabric || "");
    setFeatures(product.features ? product.features.join(", ") : "");
    setIsNew(!!product.isNew);
    setIsBestseller(!!product.isBestseller);
    setImagePreviews(Array.isArray(product.images) ? product.images : ([product.images || product.image].filter(Boolean) as string[]));
    setInventory(product.inventory || {});
    setEditingId(product.id);
    setActiveTab("edit");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productData: Product = {
      id: editingId || Math.random().toString(36).substr(2, 9),
      name,
      category: category as any,
      price: Number(price),
      images: imagePreviews.length > 0 ? imagePreviews : ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=90&w=800"],
      description,
      features: features.split(",").map(f => f.trim()).filter(Boolean),
      fabric,
      rating: editingId ? (products.find(p => p.id === editingId)?.rating || 5.0) : 5.0,
      reviews: editingId ? (products.find(p => p.id === editingId)?.reviews || 0) : 0,
      isNew,
      isBestseller,
      inventory,
    };

    if (editingId) {
      onUpdateProduct(editingId, productData);
    } else {
      onAddProduct(productData);
    }
    
    resetForm();
    setActiveTab("manage");
  };

  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 bg-white/95 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="max-w-md w-full bg-white border border-slate-200 p-8 md:p-12 shadow-2xl relative">
          <button type="button" onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-midnight transition-colors">
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center mb-10">
            <span className="text-[10px] uppercase tracking-[0.4em] text-gold font-bold mb-3 block">Secured Access</span>
            <h2 className="font-serif text-3xl text-midnight">Admin Portal</h2>
          </div>

          <div className="space-y-5 mb-8">
            <div className="relative group/input">
              <input required className="w-full border-b border-slate-200 bg-transparent py-3 text-sm focus:border-gold outline-none transition-colors" placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} />
            </div>
            <div className="relative group/input">
              <input required className="w-full border-b border-slate-200 bg-transparent py-3 text-sm focus:border-gold outline-none transition-colors" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
            </div>
          </div>
          
          <Button type="submit" className="w-full bg-midnight hover:bg-gold text-white py-7 rounded-none uppercase tracking-[0.3em] text-[10px] transition-all duration-500">
            Authenticate
          </Button>
          
          <p className="text-[9px] text-center text-slate-400 mt-6 uppercase tracking-widest">Authorized personnel only</p>
        </form>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-white z-[100] overflow-y-auto p-4 md:p-10">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-8 border-b border-slate-100 pb-6">
          <div>
            <span className="text-[10px] uppercase tracking-[0.4em] text-gold font-bold mb-2 block">Dashboard</span>
            <h2 className="font-serif text-4xl text-midnight">Inventory Management</h2>
          </div>
          <button onClick={onClose} className="hover:text-gold transition-colors flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-400">
            <X className="w-4 h-4" /> Close Panel
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button 
            onClick={() => setActiveTab("manage")}
            className={`text-[10px] uppercase tracking-[0.2em] font-semibold pb-2 border-b-2 transition-colors ${activeTab === 'manage' ? 'border-gold text-midnight' : 'border-transparent text-slate-400 hover:text-midnight'}`}
          >
            Manage Products
          </button>
          <button 
            onClick={() => setActiveTab("add")}
            className={`text-[10px] uppercase tracking-[0.2em] font-semibold pb-2 border-b-2 transition-colors ${activeTab === 'add' ? 'border-gold text-midnight' : 'border-transparent text-slate-400 hover:text-midnight'}`}
          >
            Add Product
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-8 relative min-h-[500px]">
          {activeTab === "manage" && (
            <div className="animate-in fade-in duration-500">
              {/* Stats Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                {[
                  { label: "Total Collection Value", value: formatCurrency(products.reduce((acc, p) => acc + p.price, 0)), icon: <Award className="w-5 h-5 text-gold" /> },
                  { label: "Active Collection", value: `${products.length} Pieces`, icon: <Package className="w-5 h-5 text-gold" /> },
                  { label: "Attention Required", value: `${products.filter(p => !p.inventory || Object.values(p.inventory).reduce((a,b)=>a+b,0) <= 5).length} Low Stock`, icon: <ShieldCheck className="w-5 h-5 text-red-500" />, highlight: true },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 border border-slate-100 flex items-center justify-between group hover:border-gold transition-all duration-500 shadow-sm">
                    <div>
                      <p className="text-[8px] uppercase tracking-[0.3em] text-slate-400 mb-1">{stat.label}</p>
                      <p className={`font-serif text-xl ${stat.highlight ? 'text-red-600' : 'text-midnight'}`}>{stat.value}</p>
                    </div>
                    <div className="p-3 bg-slate-50 group-hover:bg-gold/10 transition-colors">
                      {stat.icon}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center mb-6">
                 <h3 className="font-serif text-xl text-midnight">All Items</h3>
                 <span className="text-[10px] text-slate-500 uppercase tracking-widest">{products.length} Products</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {products.map((p, idx) => {
                    const totalQty = p.inventory ? Object.values(p.inventory).reduce((acc, v) => acc + (v || 0), 0) : 0;
                    
                    return (
                      <motion.div
                        key={p.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.3, delay: idx * 0.05 }}
                        className="group bg-white border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-500"
                      >
                        <div className="relative aspect-[4/5] bg-slate-50 overflow-hidden">
                          <img 
                            src={p.images ? p.images[0] : (p as any).image} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                            alt={p.name} 
                          />
                          <div className="absolute top-3 left-3 flex flex-col gap-1">
                            <Badge className="bg-midnight/80 backdrop-blur-md text-white border-none rounded-none text-[8px] uppercase tracking-widest px-2 py-0.5">{p.category}</Badge>
                            {p.isNew && <Badge className="bg-gold text-white border-none rounded-none text-[8px] uppercase tracking-widest px-2 py-0.5">New</Badge>}
                            {p.isBestseller && <Badge className="bg-midnight text-white border-none rounded-none text-[8px] uppercase tracking-widest px-2 py-0.5">Bestseller</Badge>}
                            {totalQty <= 5 && totalQty > 0 && <Badge className="bg-red-500 text-white border-none rounded-none text-[8px] uppercase tracking-widest px-2 py-0.5">Low Stock: {totalQty}</Badge>}
                            {totalQty === 0 && <Badge className="bg-slate-500 text-white border-none rounded-none text-[8px] uppercase tracking-widest px-2 py-0.5">Out of Stock</Badge>}
                          </div>
                          <div className="absolute inset-0 bg-midnight/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3">
                             <Button onClick={() => startEdit(p)} className="bg-white text-midnight px-6 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-gold hover:text-white transition-colors h-auto rounded-none">Modify Details <Edit className="w-3 h-3 ml-2" /></Button>
                             <button onClick={() => { if(confirm("Permanently remove this piece?")) onDeleteProduct(p.id) }} className="text-white/80 hover:text-red-400 text-[9px] uppercase tracking-widest font-semibold flex items-center gap-1 transition-colors"><Trash2 className="w-3 h-3" /> Permanent Delete</button>
                          </div>
                        </div>
                        <div className="p-4 bg-white border-t border-slate-50">
                          <div className="flex justify-between items-start mb-3">
                             <div>
                               <h4 className="font-serif text-sm text-midnight line-clamp-1">{p.name}</h4>
                               <p className="text-[8px] uppercase tracking-widest text-slate-400 mt-1">{p.category}</p>
                             </div>
                             <span className="font-sans font-bold text-xs bg-slate-50 px-2 py-1 rounded-sm">{formatCurrency(p.price)}</span>
                          </div>
                          <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                            {SIZES.map(sz => {
                              const qty = p.inventory ? (p.inventory[sz] || 0) : 0;
                              return (
                                <div key={sz} className={cn(
                                  "flex-shrink-0 w-8 h-8 flex flex-col items-center justify-center border text-[8px] transition-colors",
                                  qty === 0 ? "border-slate-100 bg-slate-50 text-slate-300" :
                                  qty <= 5 ? "border-red-100 bg-red-50 text-red-600 font-bold" :
                                  "border-slate-100 bg-white text-slate-500"
                                )}>
                                  <span className="font-black opacity-40 uppercase tracking-tighter">{sz}</span>
                                  <span>{qty}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {products.length === 0 && (
                  <div className="col-span-full py-20 text-center">
                    <Package className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-sm text-slate-400 uppercase tracking-[0.2em]">No products in your collection</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {(activeTab === "add" || activeTab === "edit") && (
            <div className="animate-in fade-in duration-500 max-w-4xl">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="font-serif text-xl text-midnight">
                   {activeTab === "edit" ? "Edit Product" : "Add New Item"}
                 </h3>
                 {activeTab === "edit" && (
                   <button onClick={() => {resetForm(); setActiveTab("manage")}} className="text-[10px] text-slate-400 hover:text-midnight uppercase tracking-widest flex items-center gap-1">
                     Return to list
                   </button>
                 )}
              </div>
              <form onSubmit={handleSubmit} className="space-y-12">
              
                {/* Section: Basic Identity */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                    <span className="text-[10px] bg-midnight text-white w-5 h-5 flex items-center justify-center rounded-full font-bold">1</span>
                    <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold text-midnight">Basic Identity</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold">Product Title</label>
                      <input required value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white border border-slate-200 p-4 text-xs focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-all" placeholder="e.g. The Midnight Silk Pinstripe" />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold">Atelier Classification</label>
                      <select value={category} onChange={e=>setCategory(e.target.value)} className="w-full bg-white border border-slate-200 p-4 text-xs focus:border-gold outline-none transition-all cursor-pointer">
                        <option value="Premium">Premium Collection</option>
                        <option value="Imported">Imported Selection</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section: Pricing & Sartorial Details */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                    <span className="text-[10px] bg-midnight text-white w-5 h-5 flex items-center justify-center rounded-full font-bold">2</span>
                    <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold text-midnight">Pricing & Sartorial Details</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-2">
                      <label className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold">Investment (INR)</label>
                      <input required type="number" min="1" value={price} onChange={e=>setPrice(e.target.value)} className="w-full bg-white border border-slate-200 p-4 text-xs focus:border-gold outline-none" placeholder="e.g. 39900" />
                    </div>
                    <div className="col-span-1 md:col-span-2 flex gap-10 items-center pt-8">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-4 h-4 border flex items-center justify-center transition-all ${isNew ? 'bg-gold border-gold text-white' : 'border-slate-300'}`}>
                          {isNew && <Plus className="w-3 h-3" />}
                        </div>
                        <input type="checkbox" className="hidden" checked={isNew} onChange={e=>setIsNew(e.target.checked)} />
                        <span className="text-[10px] uppercase tracking-widest text-slate-500 group-hover:text-midnight font-bold">New Arrival Status</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-4 h-4 border flex items-center justify-center transition-all ${isBestseller ? 'bg-midnight border-midnight text-white' : 'border-slate-300'}`}>
                          {isBestseller && <ArrowRight className="w-3 h-3" />}
                        </div>
                        <input type="checkbox" className="hidden" checked={isBestseller} onChange={e=>setIsBestseller(e.target.checked)} />
                        <span className="text-[10px] uppercase tracking-widest text-slate-500 group-hover:text-midnight font-bold">Bestseller Recognition</span>
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold">Fabric Composition</label>
                      <input value={fabric} onChange={e=>setFabric(e.target.value)} className="w-full bg-white border border-slate-200 p-4 text-xs focus:border-gold outline-none" placeholder="e.g. 80% Italian Silk, 20% Cotton" />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold">Sartorial Features (Comma Sep)</label>
                      <input value={features} onChange={e=>setFeatures(e.target.value)} className="w-full bg-white border border-slate-200 p-4 text-xs focus:border-gold outline-none" placeholder="e.g. Slim fit, Mother-of-Pearl buttons" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold">Sartorial Description</label>
                    <textarea value={description} onChange={e=>setDescription(e.target.value)} className="w-full bg-white border border-slate-200 p-4 text-xs focus:border-gold outline-none min-h-[80px]" placeholder="Briefly describe the craftsmanship..." />
                  </div>
                </div>

                {/* Section: Inventory Allocation */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                    <span className="text-[10px] bg-midnight text-white w-5 h-5 flex items-center justify-center rounded-full font-bold">3</span>
                    <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold text-midnight">Inventory Allocation</h4>
                  </div>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {SIZES.map(sz => (
                      <div key={sz} className="border border-slate-100 bg-white p-4 flex flex-col items-center hover:border-gold transition-colors">
                        <span className="text-[10px] font-bold text-slate-400 mb-2">{sz}</span>
                        <input 
                          type="number" 
                          min="0"
                          className="w-full text-center border-b border-slate-100 py-1 text-sm outline-none focus:border-gold font-bold" 
                          placeholder="0"
                          value={inventory[sz] || ""}
                          onChange={e => handleInventoryChange(sz, e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section: Product Gallery */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                    <span className="text-[10px] bg-midnight text-white w-5 h-5 flex items-center justify-center rounded-full font-bold">4</span>
                    <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold text-midnight">Product Gallery</h4>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                    {imagePreviews.map((img, idx) => (
                      <div key={idx} className="relative aspect-[3/4] border border-slate-100 bg-white p-1 group/img overflow-hidden shadow-sm">
                        <img src={img} className="w-full h-full object-cover grayscale group-hover/img:grayscale-0 transition-all duration-500" />
                        <button 
                          type="button" 
                          onClick={() => removeImage(idx)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <label className="aspect-[3/4] border-2 border-dashed border-slate-200 bg-white flex flex-col items-center justify-center cursor-pointer hover:border-gold hover:bg-gold/5 transition-all group">
                      <input type="file" multiple accept="image/*" onChange={handleImageChange} className="hidden" />
                      <Plus className="w-8 h-8 text-slate-300 group-hover:text-gold transition-colors" />
                      <span className="text-[8px] uppercase tracking-widest text-slate-400 mt-2 font-bold group-hover:text-midnight">Acquire Media</span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="submit" className="bg-midnight hover:bg-gold text-white px-12 py-7 rounded-none text-[10px] uppercase tracking-[0.3em] transition-all duration-500 shadow-xl shadow-midnight/10 flex items-center gap-2">
                    {activeTab === "edit" ? "Update Item" : "Add to Collection"}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

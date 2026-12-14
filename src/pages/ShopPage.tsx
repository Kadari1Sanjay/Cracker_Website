import React, { useState, useMemo } from 'react';
import { Product, Category } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Search, SlidersHorizontal, X, Sparkles, AlertCircle } from 'lucide-react';

interface ShopPageProps {
  products: Product[];
  categories: Category[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategorySlug?: string;
  onOpenDetails: (product: Product) => void;
  onBuyNow: (product: Product, quantity?: number) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  categories,
  searchQuery,
  onSearchChange,
  selectedCategorySlug,
  onOpenDetails,
  onBuyNow,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(selectedCategorySlug || 'all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync selectedCategory if prop changes
  React.useEffect(() => {
    if (selectedCategorySlug) {
      setSelectedCategory(selectedCategorySlug);
    }
  }, [selectedCategorySlug]);

  // Dynamic max price
  const highestPriceInCatalog = useMemo(() => {
    if (products.length === 0) return 1000;
    return Math.max(...products.map((p) => p.price));
  }, [products]);

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Active check
        if (!p.isActive) return false;

        // Search check
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchCat = p.categoryName.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          if (!matchName && !matchCat && !matchDesc) return false;
        }

        // Category check
        if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) {
          return false;
        }

        // In stock check
        if (inStockOnly && p.stock <= 0) {
          return false;
        }

        // Price check
        if (p.price > maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        // Featured by default
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [products, searchQuery, selectedCategory, inStockOnly, maxPrice, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setInStockOnly(false);
    setMaxPrice(highestPriceInCatalog || 1000);
    onSearchChange('');
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title & Subheader */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#F59E0B]/15">
        <div>
          <span className="text-xs font-bold text-[#F59E0B] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Complete Diwali Catalog</span>
          </span>
          <h1 className="font-serif-diwali text-3xl md:text-4xl font-bold text-[#FFFDF7] mt-1">
            Shop All Crackers & Fireworks
          </h1>
          <p className="text-xs md:text-sm text-[#D8C3AD] mt-1">
            Showing {filteredProducts.length} of {products.length} crackers available for immediate shipping.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="md:hidden py-2 px-3 rounded-lg bg-[#1C1829] border border-[#F59E0B]/30 text-xs font-bold text-[#FBBF24] flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 bg-[#1C1829] border border-[#F59E0B]/30 rounded-lg px-3 py-1.5">
            <span className="text-xs text-[#857F9B] hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-xs font-semibold text-[#FFFDF7] focus:outline-hidden cursor-pointer"
            >
              <option value="featured" className="bg-[#1C1829] text-white">Featured First</option>
              <option value="price-asc" className="bg-[#1C1829] text-white">Price: Low to High</option>
              <option value="price-desc" className="bg-[#1C1829] text-white">Price: High to Low</option>
              <option value="name" className="bg-[#1C1829] text-white">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
            selectedCategory === 'all'
              ? 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] shadow-md'
              : 'bg-[#1C1829] text-[#D8C3AD] hover:text-white border border-white/5'
          }`}
        >
          All Varieties ({products.length})
        </button>
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id && p.isActive).length;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] shadow-md'
                  : 'bg-[#1C1829] text-[#D8C3AD] hover:text-white border border-white/5'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Main Content Layout (Sidebar Filters + Products Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Filters Desktop */}
        <aside
          className={`md:block space-y-6 bg-[#13111C] border border-[#F59E0B]/20 rounded-xl p-5 h-fit ${
            mobileFilterOpen ? 'block fixed inset-4 z-50 overflow-y-auto bg-[#13111C]/95' : 'hidden'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h3 className="text-sm font-bold text-[#FFFDF7] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#F59E0B]" />
              <span>Filters & Refinements</span>
            </h3>
            {mobileFilterOpen && (
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Search inside filter */}
          <div>
            <label className="text-xs font-bold text-[#D8C3AD] block mb-2">Search Name</label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. Laxmi, Chakkar, 12 Shots..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-[#1C1829] border border-white/10 rounded-lg px-3 py-2 text-xs text-[#FFFDF7] placeholder-[#857F9B] focus:outline-hidden focus:border-[#F59E0B]"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-2.5" />
            </div>
          </div>

          {/* Price Range Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-[#D8C3AD]">Max Price</label>
              <span className="text-xs font-extrabold text-[#FBBF24]">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min={25}
              max={highestPriceInCatalog || 1000}
              step={25}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#F59E0B] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#857F9B] mt-1">
              <span>₹25</span>
              <span>₹{highestPriceInCatalog || 1000}</span>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#E6E0F0]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#F59E0B] rounded w-4 h-4 cursor-pointer"
              />
              <span>In Stock Only</span>
            </label>
          </div>

          {/* Reset Filters */}
          <div className="pt-2">
            <button
              onClick={resetFilters}
              className="w-full py-2 px-3 rounded-lg bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-xs font-semibold text-[#D8C3AD] hover:text-white transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="md:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl p-12 text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-[#F59E0B] mx-auto" />
              <h3 className="text-lg font-bold text-[#FFFDF7]">No Crackers Found</h3>
              <p className="text-xs text-[#C9C4D8] max-w-md mx-auto">
                No items matched your current search filters. Try adjusting the category or price range to find your festive fireworks.
              </p>
              <button
                onClick={resetFilters}
                className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] text-xs font-bold"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenDetails={onOpenDetails}
                  onBuyNow={(prod) => onBuyNow(prod, 1)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

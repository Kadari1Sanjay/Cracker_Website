import React from 'react';
import { Category, Product } from '../types';
import { DiyaIcon } from '../components/DiyaIcon';
import { ArrowRight, Sparkles } from 'lucide-react';

interface CategoriesPageProps {
  categories: Category[];
  products: Product[];
  onSelectCategory: (categoryId: string) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories,
  products,
  onSelectCategory,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-[#F59E0B] uppercase tracking-wider flex items-center justify-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          <span>Artisanal Craftsmanship</span>
        </span>
        <h1 className="font-serif-diwali text-3xl md:text-4xl font-bold text-[#FFFDF7]">
          Cracker Categories
        </h1>
        <p className="text-xs md:text-sm text-[#D8C3AD]">
          Explore our expansive festive lineup: sparkling ground wheels, majestic floral showers, towering sound rockets, and dazzling aerial shells.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const categoryProducts = products.filter(
            (p) => p.categoryId === cat.id && p.isActive
          );
          const startingPrice =
            categoryProducts.length > 0
              ? Math.min(...categoryProducts.map((p) => p.price))
              : null;

          return (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className="group bg-[#13111C] hover:bg-[#1C1829] border border-[#F59E0B]/20 hover:border-[#F59E0B]/60 rounded-2xl p-6 transition-all duration-300 shadow-md hover:shadow-xl hover:shadow-[#F59E0B]/10 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#1C1829] group-hover:bg-[#F59E0B]/20 border border-[#F59E0B]/30 flex items-center justify-center transition-colors">
                    <DiyaIcon size={30} />
                  </div>
                  <span className="text-xs font-bold bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/30 px-3 py-1 rounded-full">
                    {categoryProducts.length} Items
                  </span>
                </div>

                <h3 className="font-serif-diwali text-xl font-bold text-[#FFFDF7] group-hover:text-[#FBBF24] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-[#C9C4D8] mt-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F59E0B]/15 flex items-center justify-between">
                <div>
                  {startingPrice !== null ? (
                    <span className="text-xs text-[#D8C3AD]">
                      Starts from <strong className="text-[#FBBF24] font-bold">₹{startingPrice}</strong>
                    </span>
                  ) : (
                    <span className="text-xs text-gray-500">Explore items</span>
                  )}
                </div>
                <div className="w-8 h-8 rounded-full bg-[#1C1829] group-hover:bg-[#F59E0B] text-[#FBBF24] group-hover:text-[#0B0A10] flex items-center justify-center transition-all">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, ShoppingBag, Eye, X, HelpCircle, RefreshCcw } from 'lucide-react';
import { Product } from '../types';

interface ShopViewProps {
  products: Product[];
  setSelectedProduct: (product: Product) => void;
  addToCart: (product: Product, quantity: number) => void;
}

const ALL_CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Tubers', 'Grains', 'Poultry', 'Livestock'];

export default function ShopView({ products, setSelectedProduct, addToCart }: ShopViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('default');

  // Sync category pick from homepage clicks
  useEffect(() => {
    const handleCategoryChange = () => {
      const preferred = localStorage.getItem('preferred_category');
      if (preferred && ALL_CATEGORIES.includes(preferred)) {
        setSelectedCategory(preferred);
        localStorage.removeItem('preferred_category'); // immediate consume
      }
    };

    // Run once on load
    handleCategoryChange();

    window.addEventListener('category_changed', handleCategoryChange);
    return () => {
      window.removeEventListener('category_changed', handleCategoryChange);
    };
  }, []);

  // Filtering products over search text and category choice
  const filteredProducts = products.filter((prod) => {
    const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sorting products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // default state
  });

  const clearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('default');
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-200" id="shop-view-container">
      {/* Search Header Banner */}
      <div className="bg-emerald-50 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-emerald-100 shadow-2xs">
        <div className="space-y-1 text-center md:text-left">
          <h1 className="text-3xl font-heading font-black text-emerald-950">Market Fresh Sourcing</h1>
          <p className="text-xs text-emerald-800 font-sans">
            Direct farmer aggregates with real-time stock counting and fully transparent price quotes.
          </p>
        </div>

        {/* Dynamic Search Box and Sort select controls */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-grow">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="Search tomatoes, yam, eggs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-9 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-[#0B5D1E] focus:ring-1 focus:ring-[#0B5D1E]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-hidden"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-[#0B5D1E] focus:ring-1 focus:ring-[#0B5D1E]"
          >
            <option value="default">Sort by: Default</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Customer Ratings</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Category filtering Sidebar panel */}
        <div className="w-full lg:w-64 space-y-6 shrink-0">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm tracking-wide text-gray-800 uppercase flex items-center">
                <Filter className="w-4 h-4 mr-2 text-[#0B5D1E]" /> Filters
              </span>
              {(selectedCategory !== 'All' || searchQuery || sortBy !== 'default') && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center space-x-0.5"
                >
                  <RefreshCcw className="w-3 h-3 mr-0.5" /> Clear All
                </button>
              )}
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Category</span>
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 flex items-center justify-between cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-emerald-50 text-[#0B5D1E] font-semibold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>{cat}</span>
                  {selectedCategory === cat && <span className="w-1.5 h-1.5 rounded-full bg-[#0B5D1E]"></span>}
                </button>
              ))}
            </div>
          </div>

          {/* Sourcing guarantee badge */}
          <div className="bg-emerald-950 text-white rounded-2xl p-6 border border-emerald-900 space-y-3">
            <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">Guaranteed Fresh</span>
            <h4 className="font-heading font-bold text-base leading-snug">Zero Warehouse Holding</h4>
            <p className="text-xs text-emerald-200/80 leading-relaxed">
              We coordinate harvests real-time. Products are packed with extreme care from farm hubs directly, retaining pristine vitamins and flavor tags without cold storage decay.
            </p>
          </div>
        </div>

        {/* Dynamic products display grid */}
        <div className="flex-grow space-y-6">
          <div className="flex justify-between items-center text-sm text-gray-500">
            <span>Showing <span className="font-semibold text-gray-800">{sortedProducts.length}</span> fresh products</span>
            {selectedCategory !== 'All' && (
              <span className="bg-[#0B5D1E]/10 text-[#0B5D1E] px-2.5 py-0.5 rounded-full text-xs">
                Category: <strong>{selectedCategory}</strong>
              </span>
            )}
          </div>

          {sortedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 space-y-4">
              <div className="text-4xl">🥦</div>
              <h3 className="text-lg font-heading font-bold text-gray-800">No Harvest matches found</h3>
              <p className="text-gray-500 text-sm max-w-sm mx-auto">
                No items matching &ldquo;{searchQuery}&rdquo; are currently logged in database for {selectedCategory} section.
              </p>
              <button
                onClick={clearFilters}
                className="px-5 py-2.5 bg-emerald-50 text-[#0B5D1E] hover:bg-[#0B5D1E] hover:text-white font-bold text-xs rounded-xl transition-all duration-200 cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6" id="products-listing-grid">
              {sortedProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 group flex flex-col h-full"
                >
                  {/* Photo area */}
                  <div className="relative aspect-video overflow-hidden bg-gray-150 shrink-0">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350"
                    />
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      <span className="bg-white/95 backdrop-blur-xs text-gray-700 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                        {prod.category}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedProduct(prod)}
                      className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs text-[#0B5D1E] p-2 rounded-lg hover:bg-[#0B5D1E] hover:text-white transition-all shadow-md cursor-pointer pointer-events-auto opacity-0 group-hover:opacity-100"
                      title="Inspect Product details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Body details */}
                  <div className="p-4 flex flex-col justify-between flex-grow">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 fill-current text-amber-400" />
                        <span className="text-xs text-gray-600 font-semibold">{prod.rating}</span>
                      </div>
                      <button
                        onClick={() => setSelectedProduct(prod)}
                        className="font-heading font-extrabold text-lg text-[#0B5D1E] group-hover:underline text-left block focus:outline-hidden"
                      >
                        {prod.name}
                      </button>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>
                    </div>

                    <div className="pt-4 space-y-3 mt-4 border-t border-gray-50">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-gray-400">Unit: {prod.unit}</span>
                        <div className="text-right">
                          <span className="text-xs text-gray-400 mr-1">GHS</span>
                          <span className="text-xl font-mono font-black text-gray-900">{prod.price.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 bg-gray-50/50 p-2 rounded-xl">
                        <span className={`text-[10px] font-semibold ${prod.stock > 0 ? 'text-emerald-700' : 'text-red-500'}`}>
                          {prod.stock > 0 ? `In Stock (${prod.stock})` : 'Out of Stock'}
                        </span>

                        <button
                          onClick={() => addToCart(prod, 1)}
                          disabled={prod.stock <= 0}
                          className="px-3 py-1.5 rounded-lg bg-[#0B5D1E] text-white hover:bg-[#084516] disabled:bg-gray-150 disabled:text-gray-400 disabled:cursor-not-allowed font-sans font-bold text-xs transition-colors cursor-pointer"
                        >
                          + Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

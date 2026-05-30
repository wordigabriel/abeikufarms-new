import React from 'react';
import { Leaf, ArrowRight, Truck, CheckCircle, Flame, Star, ShieldCheck, Compass } from 'lucide-react';
import { Product, Testimonial } from '../types';

interface HomeViewProps {
  setView: (view: string) => void;
  products: Product[];
  setSelectedProduct: (product: Product) => void;
  addToCart: (product: Product, quantity: number) => void;
}

const CATEGORIES = [
  { name: 'Vegetables', icon: '🌽', desc: 'Freshly harvested greens & peppers' },
  { name: 'Fruits', icon: '🍎', desc: 'Sweet high-grade orchard varieties' },
  { name: 'Tubers', icon: '🥔', desc: 'Ghanaian Pona yams & cassavas' },
  { name: 'Grains', icon: '🌾', desc: 'Fragrant local rice & premium dry corn' },
  { name: 'Poultry', icon: '🐔', desc: 'Healthy broilers & jumbo brown farm eggs' },
  { name: 'Livestock', icon: '🐐', desc: 'Vaccinated grazing goats & sheep' }
];

const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Abena Osei',
    role: 'Home Cook & Nutritionist, Accra',
    text: 'Abeiku Farms yams and tomatoes are the freshest I have seen in Accra. Prompt, organized drop-off with clear updates at every stage of the process!',
    rating: 5
  },
  {
    id: 't2',
    name: 'Kofi Mensah',
    role: 'Restaurant Proprietor, Airport Residentials',
    text: 'Getting wholesale fresh broiler chickens and eggs delivered regularly keeps my kitchen running smoothly. Highly professional service and clean products.',
    rating: 5
  },
  {
    id: 't3',
    name: 'Esi Ampah',
    role: 'Caterer, East Legon',
    text: 'The billing transparency is wonderful! Our fruits arrived in crisp condition, neatly stored. I no longer waste energy going to the crowded local markets.',
    rating: 5
  }
];

export default function HomeView({ setView, products, setSelectedProduct, addToCart }: HomeViewProps) {
  const featuredProducts = products.filter(p => p.featured).slice(0, 4);

  return (
    <div className="space-y-16 pb-20 animate-in fade-in duration-300" id="home-view-container">
      {/* Immersive Agriculture Hero Section */}
      <section className="relative bg-teal-950 text-white py-16 md:py-24 rounded-3xl overflow-hidden shadow-xl" id="hero-banner">
        {/* Ambient Dark Green Layer over stunning agriculture fields image */}
        <div className="absolute inset-0 z-0 opacity-40 mix-blend-multiply">
          <img
            src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1600&auto=format&fit=crop&q=80"
            alt="Abeiku Farms green fields background"
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* Beautiful leaf illustration ambient patterns */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial-gradient from-emerald-800/20 to-transparent pointer-events-none"></div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-12 text-center space-y-8">
          <span className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold uppercase tracking-widest border border-emerald-500/30">
            <Leaf className="w-3.5 h-3.5" />
            <span>Middleman Farm Gate to Tabletop Service</span>
          </span>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-heading font-extrabold tracking-tight leading-tight max-w-4xl mx-auto" id="hero-headline">
            Fresh Farm Produce <br />
            <span className="text-emerald-400">Delivered To Your Doorstep</span>
          </h1>

          <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-light">
            We purchase directly from local farmers and deliver fresh, inspected agricultural items straight to your home or shop. Premium food sources without market stress.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => setView('shop')}
              className="w-full sm:w-auto px-8 py-4 bg-[#0B5D1E] hover:bg-[#084516] text-white font-semibold rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 group cursor-pointer"
              id="hero-shop-cta"
            >
              <span>Shop All Produce</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setView('contact')}
              className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white/60 hover:bg-white/10 text-white font-semibold rounded-xl transition-all duration-200 cursor-pointer"
              id="hero-contact-cta"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>

      {/* Product Categories Picker */}
      <section className="space-y-6" id="categories-section">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-heading font-bold text-gray-900">Explore Categorized Harvests</h2>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Choose from a rich catalog of organic Ghanaian tubers, fresh poultry, grains, and livestock.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-4" id="categories-grid">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => {
                // Change view with filters set (handled parent-side)
                setView('shop');
                // We'll set the category key in parent using custom event or localStorage
                localStorage.setItem('preferred_category', cat.name);
                window.dispatchEvent(new Event('category_changed'));
              }}
              className="p-5 bg-white hover:bg-emerald-50/50 border border-gray-100 rounded-2xl text-center flex flex-col items-center space-y-3 cursor-pointer transition-all duration-300 hover:shadow-md group hover:border-emerald-200"
            >
              <span className="text-4xl group-hover:scale-110 transition-transform duration-300">{cat.icon}</span>
              <div>
                <h3 className="font-semibold text-sm text-gray-900 group-hover:text-[#0B5D1E]">{cat.name}</h3>
                <p className="text-[10px] text-gray-400 mt-1 leading-snug">{cat.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* How It Works section */}
      <section className="bg-white rounded-3xl p-8 md:p-12 border border-gray-100 shadow-xs" id="how-it-works-section">
        <div className="text-center space-y-2 mb-12">
          <h2 className="text-3xl font-heading font-bold text-gray-900">How Abeiku Farms Works</h2>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            We operate transparently to get crops to your kitchen table in four easy phases:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            {
              num: '1',
              title: 'Browse fresh items',
              desc: 'Select premium grade tubers, greens, grain quantities or healthy livestock directly from our digital inventory list.',
              icon: '📱'
            },
            {
              num: '2',
              title: 'Order online',
              desc: 'Fill your farm cart, specify preferred weights and state dynamic dropping locations inside service zones.',
              icon: '🛒'
            },
            {
              num: '3',
              title: 'Pay securely',
              desc: 'Select preferred options: MTN MoMo, Telecel Cash, AirtelTigo Money, or credit cards handled safely.',
              icon: '💳'
            },
            {
              num: '4',
              title: 'Delivery or Pickup',
              desc: 'Get rapid temperature-controlled shipping to your home or schedule easy pickup at our Spintex office point.',
              icon: '🚚'
            }
          ].map((step, idx) => (
            <div key={idx} className="relative space-y-4 text-center p-4 rounded-xl group hover:bg-gray-50/50 transition-colors">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-[#0B5D1E] font-heading font-bold text-md flex items-center justify-center mx-auto border border-emerald-100 shadow-2xs">
                <span>{step.num}</span>
              </div>
              <div className="text-3xl">{step.icon}</div>
              <h3 className="font-bold text-base text-gray-800">{step.title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-6" id="featured-harvest-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-heading font-bold text-gray-900 flex items-center">
              <Flame className="w-6 h-6 text-orange-500 mr-2 shrink-0 animate-bounce" />
              Featured Harvest Freshness
            </h2>
            <p className="text-gray-500 text-sm pt-1">
              Handpicked customer highlights of the week at optimized price points.
            </p>
          </div>
          <button
            onClick={() => setView('shop')}
            className="text-sm font-semibold text-[#0B5D1E] hover:text-[#084516] flex items-center space-x-1 hover:underline cursor-pointer self-start"
          >
            <span>Browse complete shop list</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
            <p className="text-gray-400">Loading seasonal farm selections...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6" id="featured-products-grid">
            {featuredProducts.map((prod) => (
              <div
                key={prod.id}
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 group flex flex-col h-full"
              >
                <div className="relative aspect-video overflow-hidden bg-gray-100 shrink-0">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-emerald-700 text-white font-sans text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold">
                    {prod.category}
                  </span>
                </div>

                <div className="p-4 flex flex-col justify-between flex-grow">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-semibold text-gray-600">{prod.rating}</span>
                    </div>
                    <button
                      onClick={() => setSelectedProduct(prod)}
                      className="font-heading font-extrabold text-[#0B5D1E] group-hover:underline text-left block text-lg leading-tight focus:outline-hidden cursor-pointer"
                    >
                      {prod.name}
                    </button>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed h-8">
                      {prod.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-auto space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-gray-400">Price / {prod.unit}</span>
                      <span className="text-lg font-black text-gray-900 font-mono">GHS {prod.price.toFixed(2)}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-50">
                      <span className={`text-[10px] font-semibold ${prod.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        {prod.stock > 0 ? `In Stock (${prod.stock})` : 'Out of Stock'}
                      </span>

                      <button
                        onClick={() => addToCart(prod, 1)}
                        disabled={prod.stock <= 0}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-50 text-[#0B5D1E] hover:bg-[#0B5D1E] hover:text-white font-sans font-bold text-xs transition-colors duration-200 cursor-pointer disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                      >
                        + Add To Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Customer Testimonials Section */}
      <section className="bg-emerald-950 text-white rounded-3xl p-8 md:p-12 space-y-8 relative overflow-hidden" id="testimonials-section">
        <div className="text-center space-y-2 max-w-lg mx-auto">
          <span className="text-xs uppercase font-extrabold tracking-widest text-[#0B5D1E] bg-[#0B5D1E]/20 text-white border border-emerald-500 px-3 py-1 rounded-full inline-block">
            Verified Experiences
          </span>
          <h2 className="text-3xl font-heading font-extrabold text-white">Loved by Ghanaian Kitchens</h2>
          <p className="text-gray-300 text-xs">
            See exactly how customers enjoy cooking with Abeiku Farms fresh supplies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((test) => (
            <div
              key={test.id}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 relative flex flex-col justify-between hover:bg-white/10 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center space-x-1 text-yellow-400">
                  {Array.from({ length: test.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-100 italic text-sm leading-relaxed">&ldquo;{test.text}&rdquo;</p>
              </div>
              <div className="pt-6 border-t border-white/10 mt-4">
                <h4 className="font-bold text-sm text-white">{test.name}</h4>
                <p className="text-[11px] text-emerald-400 mt-0.5">{test.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Structured Delivery Coverage Matrix */}
      <section className="bg-white border border-gray-100 rounded-3xl p-8 md:p-12 space-y-6" id="coverage-matrix">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs uppercase tracking-widest font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
              Full Transit Map
            </span>
            <h2 className="text-3xl font-heading font-bold text-gray-900 leading-tight">
              Rapid Food Delivery Zone Map
            </h2>
            <p className="text-sm text-gray-500 leading-relaxed">
              We operate an optimized agricultural logistics system to deliver farm goods fresh. Our dynamic routing calculates flat rates based on regions:
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start space-x-3 text-sm">
                <div className="p-1 rounded-md bg-emerald-50 text-[#0B5D1E] shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Greater Accra (GHS 20.00 Flat)</h4>
                  <p className="text-xs text-gray-400">Covers Spintex, East Legon, Cantonments, Tema, Osu, and central capitals.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-sm">
                <div className="p-1 rounded-md bg-emerald-50 text-[#0B5D1E] shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Ashanti / Kumasi (GHS 25.00 Flat)</h4>
                  <p className="text-xs text-gray-400">Covers Adum, Kumasi central, KNUST hubs, and peripheral agricultural warehouses.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-sm">
                <div className="p-1 rounded-md bg-emerald-50 text-[#0B5D1E] shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Other Regions (GHS 35.00 Flat)</h4>
                  <p className="text-xs text-gray-400">Includes Koforidua, Akuse and peri-urban centers around farm gates.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-gray-150 h-64 md:h-80 shadow-inner group">
            {/* Visual placeholder representation of transportation routes in Ghana */}
            <div className="absolute inset-0 bg-[#0B5D1E]/5 mix-blend-multiply flex items-center justify-center p-6 text-center">
              <div className="space-y-4">
                <Compass className="w-12 h-12 text-[#0B5D1E] mx-auto animate-spin duration-1000" />
                <h4 className="font-heading text-lg font-bold text-emerald-900">Ghana Dispatch Logistics Active</h4>
                <p className="text-xs text-gray-500 max-w-xs">
                  Abeiku Farms temperature-controlled trucks depart three times daily (6:00 AM, 11:00 AM, 3:30 PM) ensuring peak flavor retention.
                </p>
                <div className="inline-flex items-center space-x-1.5 bg-[#0B5D1E] text-white px-3 py-1 rounded-full text-[10px] font-bold">
                  <Truck className="w-3.5 h-3.5" /> <span>Real-time delivery fleet monitoring enabled</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import React from 'react';
import { ShieldCheck, Leaf, Users, Award, Target, Eye } from 'lucide-react';

export default function AboutView() {
  return (
    <div className="space-y-16 pb-20 animate-in fade-in duration-200" id="about-view-container">
      {/* Editorial Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <span className="text-xs uppercase font-extrabold tracking-widest text-[#0B5D1E] bg-emerald-50 border border-emerald-100 px-3.5 py-1.5 rounded-full inline-block">
          Our Farming heritage
        </span>
        <h1 className="text-4xl md:text-5xl font-heading font-black text-gray-900 leading-tight">
          Eliminating Market Waste, <br />
          <span className="text-[#0B5D1E]">Connecting Ghana Farms</span>
        </h1>
        <p className="text-sm text-gray-500 leading-relaxed">
          Abeiku Farms was founded with a singular, beautiful mission: to eliminate multiple levels of middlemen, reduce transport wastage, and provide fresh, affordable farm crops directly to urban consumers.
        </p>
      </div>

      {/* Grid of Values */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-3xs space-y-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-heading font-bold text-lg text-gray-800">Direct Farm Gate Link</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            We work directly with smallholder farming clusters in the Eastern, Volta, and Ashanti regions. By purchasing straight from the field, farmers receive premium payments and you receive maximum freshness.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-3xs space-y-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#0B5D1E] flex items-center justify-center">
            <Leaf className="w-6 h-6" />
          </div>
          <h3 className="font-heading font-bold text-lg text-gray-800">Freshness Integrity</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Most markets store crops in ambient heat for days. Our logistics system schedules pickups within hours of harvest, transporting them inside clean, temperature-managed containers to ensure nutritional levels.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-3xs space-y-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-heading font-bold text-lg text-gray-800">Transparent Pricing</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            No dynamic bidding structures or hidden cargo fees. What you browse on the website is standard, direct wholesale rate. Enjoy flat, reliable delivery rates calculated exactly by regional hubs.
          </p>
        </div>
      </section>

      {/* Vision & Mission section */}
      <section className="bg-emerald-950 text-white rounded-3xl p-8 md:p-12" id="mission-vision-block">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5 text-emerald-400">
              <Target className="w-5 h-5 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">Our Core Mission</span>
            </div>
            <h3 className="font-heading font-extrabold text-2xl text-white">Providing Affordable Food with Dignity</h3>
            <p className="text-xs text-emerald-150 leading-relaxed font-light">
              We leverage modern technology, routing calculations and swift local transport connections to construct a highly resilient and clean food delivery network across Ghana. By removing complex, manipulative physical brokers, we lower costs for families and empower agrarian communities.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2.5 text-emerald-400">
              <Eye className="w-5 h-5 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">Our Bold Vision</span>
            </div>
            <h3 className="font-heading font-extrabold text-2xl text-white">Ghana&apos;s Leading Agricultural Connection Point</h3>
            <p className="text-xs text-emerald-150 leading-relaxed font-light">
              We envision a future where high-quality, organic farm produce is readily available to every home and eatery in Ghana at the touch of a button. We are working toward setting up sustainable packaging hubs, encouraging environmentally friendly crop irrigation, and minimizing the global carbon footprint of food transit.
            </p>
          </div>
        </div>
      </section>

      {/* Corporate profile image statement */}
      <section className="bg-white border border-gray-100 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-12">
        <div className="space-y-4 max-w-lg">
          <h3 className="font-heading font-extrabold text-2xl text-gray-900">Why Cook or Sells With Us?</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            By choosing Abeiku Farms, you are actively supporting local farming families in the countryside. Our middleman logistics network makes sure that actual agricultural workers are rewarded fairly, while optimizing storage methods to pass wholesale discounts directly to you.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            {[
              { title: '850+ farmers supported', icon: '🧑‍🌾' },
              { title: '100% inspected quality', icon: '📝' },
              { title: 'Zero market hassle', icon: '🛡️' },
              { title: 'Full payment security', icon: '💳' }
            ].map((stat, idx) => (
              <div key={idx} className="flex items-center space-x-2 text-xs font-semibold text-gray-700">
                <span className="text-lg">{stat.icon}</span>
                <span>{stat.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full md:w-80 h-56 rounded-2xl overflow-hidden bg-gray-150 relative">
          <img
            src="https://images.unsplash.com/photo-1593113598332-cd288d649433?w=600&auto=format&fit=crop&q=80"
            alt="Farmers harvest"
            className="w-full h-full object-cover"
          />
        </div>
      </section>
    </div>
  );
}

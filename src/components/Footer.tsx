import { Leaf, Phone, Mail, MapPin, CheckCircle } from 'lucide-react';
import Logo from './Logo';

interface FooterProps {
  setView: (view: string) => void;
}

export default function Footer({ setView }: FooterProps) {
  return (
    <footer className="bg-gray-900 text-gray-300 border-t border-gray-800" id="abf-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Brand Plate */}
          <div className="space-y-4">
            <button
              onClick={() => setView('home')}
              className="flex items-center focus:outline-hidden cursor-pointer group animate-in fade-in"
            >
              <Logo className="w-24 h-24 -ml-2 group-hover:scale-105 transition-transform duration-200" light={true} />
            </button>
            <p className="text-sm text-gray-400 leading-relaxed pt-2">
              Ensuring a premium, reliable marketplace bridge connecting fresh, sustainable, handpicked local farm commodities straight to Ghanaian kitchen tables. Order today, eat fresh tomorrow!
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950 text-emerald-400 border border-emerald-800">
                <CheckCircle className="w-3 h-3 mr-1" /> Premium Quality
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950 text-emerald-400 border border-emerald-800">
                <CheckCircle className="w-3 h-3 mr-1" /> Prompt Delivery
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => setView('shop')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Shop Fresh Produce
                </button>
              </li>
              <li>
                <button
                  onClick={() => setView('track')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Track Your Shipment
                </button>
              </li>
              <li>
                <button
                  onClick={() => setView('about')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Our Mission & About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => setView('contact')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Contact Our Support
                </button>
              </li>
            </ul>
          </div>

          {/* Delivery Coverage */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Delivery Coverage</h3>
            <p className="text-sm text-gray-400 mb-3 leading-relaxed">
              Serving key parts of Ghana with quick temperature-controlled logistics networks:
            </p>
            <div className="flex flex-wrap gap-2">
              {['Accra', 'Tema', 'Kumasi', 'Koforidua', 'Akuse', 'East Legon', 'Airport Residential'].map((loc) => (
                <span
                  key={loc}
                  className="bg-gray-800 text-gray-300 text-xs px-2.5 py-1.5 rounded-md hover:bg-gray-700 transition-colors border border-gray-700"
                >
                  {loc}
                </span>
              ))}
            </div>
          </div>

          {/* Support Contacts */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase">Farm Gate Office</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start space-x-2">
                <MapPin className="w-5 h-5 text-[#0B5D1E] shrink-0 mt-0.5" />
                <span>Nii Kojo Armah Crescent, Spintex Road, Accra, Ghana</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-5 h-5 text-[#0B5D1E] shrink-0" />
                <span>+233 (0) 24 456 7890 / +233 (0) 50 123 4567</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-5 h-5 text-[#0B5D1E] shrink-0" />
                <span>orders@abeikufarms.com</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-gray-800 my-10" />

        {/* Payment Partner Logos & Legal Row */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} ABEIKU FARMS LTD. All rights reserved. Managed with premium local care.
          </p>

          <div className="flex flex-col items-center md:items-end gap-2">
            <span className="text-[10px] text-gray-500 font-sans tracking-wide">SECURE CHANNELS</span>
            <div className="flex items-center space-x-3 grayscale opacity-75 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
              {/* Payment partner icon chips */}
              <span className="bg-gray-800 border border-gray-700 font-bold text-gray-300 text-[10px] px-2 py-1 rounded">MTN MoMo</span>
              <span className="bg-gray-800 border border-gray-700 font-bold text-gray-300 text-[10px] px-2 py-1 rounded">Telecel Cash</span>
              <span className="bg-gray-800 border border-gray-700 font-bold text-gray-300 text-[10px] px-2 py-1 rounded">AirtelTigo</span>
              <span className="bg-gray-800 border border-gray-700 font-bold text-gray-300 text-[10px] px-2 py-1 rounded">Paystack</span>
              <span className="bg-gray-800 border border-gray-700 font-bold text-gray-300 text-[10px] px-2 py-1 rounded">Hubtel</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

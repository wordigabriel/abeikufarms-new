import React from 'react';
import { ShoppingCart, User, LogOut, LayoutDashboard, Truck, Menu, X, Leaf } from 'lucide-react';
import { User as UserType } from '../types';
import Logo from './Logo';

interface NavbarProps {
  currentView: string;
  setView: (view: string) => void;
  cartCount: number;
  currentUser: UserType | null;
  onLogout: () => void;
}

export default function Navbar({
  currentView,
  setView,
  cartCount,
  currentUser,
  onLogout
}: NavbarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop Farm' },
    { id: 'track', label: 'Track Order' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleLinkClick = (viewId: string) => {
    setView(viewId);
    setIsOpen(false);
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-xs" id="abf-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo Brand Plate */}
          <div className="flex items-center">
            <button
              onClick={() => handleLinkClick('home')}
              className="flex items-center cursor-pointer group focus:outline-hidden"
              id="abf-logo-btn"
            >
              <Logo className="w-20 h-20 -my-2 group-hover:scale-105 transition-transform duration-200" />
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`font-sans font-medium text-sm transition-all duration-200 py-2 cursor-pointer border-b-2 hover:text-[#0B5D1E] hover:border-[#0B5D1E]/40 ${
                  currentView === link.id
                    ? 'text-[#0B5D1E] border-[#0B5D1E] font-semibold'
                    : 'text-gray-600 border-transparent'
                }`}
                id={`nav-${link.id}`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right Action Icons Panel */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Quick Track link icon */}
            <button
              onClick={() => handleLinkClick('track')}
              className={`p-2 rounded-lg hover:bg-gray-50 text-gray-600 hover:text-[#0B5D1E] cursor-pointer transition-all duration-200 flex items-center space-x-1 ${
                currentView === 'track' ? 'text-[#0B5D1E] bg-gray-50' : ''
              }`}
              title="Track Order"
            >
              <Truck className="w-5 h-5" />
            </button>

            {/* Shopping Cart button with counter badge */}
            <button
              onClick={() => handleLinkClick('cart')}
              className={`p-2 rounded-lg hover:bg-gray-50 text-gray-600 hover:text-[#0B5D1E] relative cursor-pointer transition-all duration-200 ${
                currentView === 'cart' ? 'text-[#0B5D1E] bg-gray-50 animate-pulse' : ''
              }`}
              id="cart-trigger-btn"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white font-sans text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>

            <span className="h-6 w-px bg-gray-200"></span>

            {/* Auth section */}
            {currentUser ? (
              <div className="flex items-center space-x-3">
                {currentUser.role === 'admin' ? (
                  <button
                    onClick={() => handleLinkClick('admin')}
                    className="flex items-center space-x-1 px-4 py-2 bg-[#0B5D1E] text-white text-xs font-semibold rounded-lg hover:bg-[#084516] transition-colors shadow-xs hover:shadow-md cursor-pointer"
                    id="admin-dash-btn"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Admin Panel</span>
                  </button>
                ) : (
                  <span className="text-gray-700 text-sm font-medium">
                    Hello, <span className="text-[#0B5D1E]">{currentUser.name.split(' ')[0]}</span>
                  </span>
                )}

                <button
                  onClick={onLogout}
                  className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-all duration-200 cursor-pointer"
                  title="Logout"
                  id="logout-btn"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleLinkClick('auth')}
                className="flex items-center space-x-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                id="login-register-btn"
              >
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Quick Mobile Menu toggle button */}
          <div className="md:hidden flex items-center space-x-3">
            <button
              onClick={() => handleLinkClick('cart')}
              className="p-2 rounded-lg text-gray-600 relative hover:bg-gray-100 ml-1"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 cursor-pointer transition-colors"
              id="mobile-menu-btn"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay drop and panel */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-3 pb-6 space-y-3 shadow-md animate-in fade-in slide-in-from-top-4 duration-200">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                currentView === link.id
                  ? 'bg-emerald-50 text-[#0B5D1E] font-semibold'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {link.label}
            </button>
          ))}
          <hr className="border-gray-100 my-2" />
          {currentUser ? (
            <div className="space-y-2 px-3">
              <div className="text-gray-800 font-medium text-sm">
                Signed in as: <span className="font-semibold text-emerald-800">{currentUser.name}</span>
              </div>
              {currentUser.role === 'admin' && (
                <button
                  onClick={() => handleLinkClick('admin')}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-[#0B5D1E] text-white text-sm font-medium rounded-lg"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Admin Panel</span>
                </button>
              )}
              <button
                onClick={() => {
                  onLogout();
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 border border-red-200 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="px-3">
              <button
                onClick={() => handleLinkClick('auth')}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-slate-800 text-sm font-semibold rounded-lg"
              >
                <User className="w-4 h-4" />
                <span>Log In / Sign Up</span>
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

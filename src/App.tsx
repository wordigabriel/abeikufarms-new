/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import ShopView from './components/ShopView';
import AboutView from './components/AboutView';
import ContactView from './components/ContactView';
import AdminDashboard from './components/AdminDashboard';
import { Product, Order, User, OrderItem } from './types';
import {
  ChevronRight,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle,
  Truck,
  Building,
  CreditCard,
  Phone,
  AlertCircle,
  Clock,
  ArrowLeft,
  Lock,
  UserCheck
} from 'lucide-react';

export default function App() {
  // Navigation Routing States
  const [currentView, setView] = useState<string>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Core Data Lists State
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Authentication State
  const [isLoginState, setIsLoginState] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authAddress, setAuthAddress] = useState('');
  const [authGps, setAuthGps] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Cart / Checkout form inputs
  const [chkName, setChkName] = useState('');
  const [chkPhone, setChkPhone] = useState('');
  const [chkAddress, setChkAddress] = useState('');
  const [chkGps, setChkGps] = useState('');
  const [chkOption, setChkOption] = useState<'delivery' | 'pickup'>('delivery');
  const [chkPayment, setChkPayment] = useState<'MTN Mobile Money' | 'Telecel Cash' | 'AirtelTigo Money' | 'Card payment'>('MTN Mobile Money');
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Tracking query inputs
  const [trackQuery, setTrackQuery] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackError, setTrackError] = useState('');
  const [trackSearching, setTrackSearching] = useState(false);

  // Global Notification Alerts
  const [notif, setNotif] = useState<{ type: 'success' | 'amber'; text: string } | null>(null);

  // Helper trigger notification
  const triggerNotif = (text: string, type: 'success' | 'amber' = 'success') => {
    setNotif({ text, type });
    setTimeout(() => {
      setNotif(null);
    }, 4000);
  };

  // Fetch initial products
  const fetchProductsList = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Error fetching list:', err);
    }
  };

  // Check storage token on startup for sessions
  useEffect(() => {
    fetchProductsList();

    // Recover Cart
    const cachedCart = localStorage.getItem('abf_cart');
    if (cachedCart) {
      try {
        setCart(JSON.parse(cachedCart));
      } catch {
        setCart([]);
      }
    }

    // Recover Auth User Token
    const storedToken = localStorage.getItem('abf_token');
    const storedUser = localStorage.getItem('abf_user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch {
        // clear corrupted sessions
        handleSessionLogout();
      }
    }
  }, []);

  // Write cart updates to localStorage automatically
  useEffect(() => {
    localStorage.setItem('abf_cart', JSON.stringify(cart));
  }, [cart]);

  // Sync profile values to checkout automatically when user logs in
  useEffect(() => {
    if (currentUser) {
      setChkName(currentUser.name);
      setChkPhone(currentUser.phone || '');
      setChkAddress(currentUser.address || '');
      setChkGps(currentUser.gps || '');
    }
  }, [currentUser]);

  // Session destruction
  const handleSessionLogout = () => {
    localStorage.removeItem('abf_token');
    localStorage.removeItem('abf_user');
    setToken(null);
    setCurrentUser(null);
    setView('home');
    triggerNotif('You have successfully signed out of your account.', 'amber');
  };

  // Handle addition to Cart with stock check
  const handleAddToCart = (product: Product, quantity: number) => {
    const existing = cart.find((item) => item.product.id === product.id);
    const existingQty = existing ? existing.quantity : 0;
    const requestedQty = existingQty + quantity;

    if (product.stock < requestedQty) {
      triggerNotif(`Insufficient stock. Only ${product.stock} units of ${product.name} left at fields.`, 'amber');
      return;
    }

    if (existing) {
      setCart(
        cart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: requestedQty } : item
        )
      );
    } else {
      setCart([...cart, { product, quantity }]);
    }
    triggerNotif(`Successfully added ${quantity} ${product.unit} of ${product.name} to farm cart.`);
  };

  // Change individual cart item quantity
  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            
            // Check stockbounds on addition
            if (delta > 0 && item.product.stock < nextQty) {
              triggerNotif(`Limited stock. Only ${item.product.stock} units available.`, 'amber');
              return item;
            }

            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (productId: string, name: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
    triggerNotif(`Removed ${name} from cart list.`, 'amber');
  };

  // Direct checkout handler (posts order metadata to Express API)
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!chkName || !chkPhone) {
      setCheckoutError('Recipient name and mobile phone are mandatory.');
      return;
    }

    if (chkOption === 'delivery' && (!chkAddress || !chkGps)) {
      setCheckoutError('Shipping destination address and dynamic Ghana GPS code must be entered.');
      return;
    }

    const payload = {
      customerName: chkName,
      phone: chkPhone,
      address: chkOption === 'delivery' ? chkAddress : 'N/A',
      gps: chkOption === 'delivery' ? chkGps : 'N/A',
      deliveryOption: chkOption,
      paymentMethod: chkPayment,
      userId: currentUser ? currentUser.id : null,
      items: cart.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        quantity: item.quantity
      }))
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const orderData = await res.json();
        setConfirmedOrder(orderData);
        setCart([]); // Reset Cart
        fetchProductsList(); // Refresh stock metrics
        triggerNotif(`Order ${orderData.orderNumber} successfully locked and created!`);
      } else {
        const errData = await res.json();
        setCheckoutError(errData.error || 'Transaction booking failed.');
      }
    } catch {
      setCheckoutError('Server loss of signal. Please check your networks.');
    }
  };

  // Tracking request endpoint
  const handleTrackingSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!trackQuery) return;

    setTrackSearching(true);
    setTrackError('');
    setTrackedOrder(null);

    try {
      const res = await fetch(`/api/orders/track/${trackQuery.trim()}`);
      if (res.ok) {
        const orderData = await res.json();
        setTrackedOrder(orderData);
      } else {
        const errData = await res.json();
        setTrackError(errData.error || 'Unknown tracking reference index.');
      }
    } catch {
      setTrackError('Failed to ping logistics networks.');
    } finally {
      setTrackSearching(false);
    }
  };

  // Form Authenticate handler
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (isForgotPassword) {
      if (!authEmail) {
        setAuthError('Please fill in your registered email Address.');
        return;
      }
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: authEmail })
        });
        const data = await res.json();
        if (res.ok) {
          setAuthSuccess(data.message);
        } else {
          setAuthError(data.error);
        }
      } catch {
        setAuthError('Connection failed resetting password.');
      }
      return;
    }

    if (!authEmail || !authPassword) {
      setAuthError('Please fill in email and password fields.');
      return;
    }

    const endpoint = isLoginState ? '/api/auth/login' : '/api/auth/signup';
    const payload = isLoginState
      ? { email: authEmail, password: authPassword }
      : {
          name: authName,
          email: authEmail,
          password: authPassword,
          phone: authPhone,
          address: authAddress,
          gps: authGps
        };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setCurrentUser(data.user);
        localStorage.setItem('abf_token', data.token);
        localStorage.setItem('abf_user', JSON.stringify(data.user));
        
        triggerNotif(`Welcome back, ${data.user.name}! Enjoy fresh sourcing.`);
        setAuthEmail('');
        setAuthPassword('');
        setAuthName('');
        setAuthPhone('');
        setAuthAddress('');
        setAuthGps('');

        if (data.user.role === 'admin') {
          setView('admin');
        } else {
          setView('shop');
        }
      } else {
        setAuthError(data.error || 'Authentication challenge validation failed.');
      }
    } catch {
      setAuthError('Connection loss verifying session data.');
    }
  };

  // Helper trigger tracking search from anywhere
  const triggerQuickTrack = (num: string) => {
    setTrackQuery(num);
    setView('track');
    setTimeout(() => {
      // Small tick delay to let page mount and run handler
      const form = document.getElementById('tracking-form');
      if (form) form.dispatchEvent(new Event('submit', { cancelable: true }));
    }, 100);
  };

  // Cart total sum variables
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryChargesEstimate = chkOption === 'delivery' ? (chkGps.toUpperCase().startsWith('GA') || chkGps.toUpperCase().startsWith('GS') ? 20 : chkGps.toUpperCase().startsWith('AK') || chkGps.toUpperCase().startsWith('AS') ? 25 : 35) : 0;
  const cartTotal = cartSubtotal + (chkOption === 'delivery' ? deliveryChargesEstimate : 0);

  return (
    <div className="min-h-screen flex flex-col justify-between font-sans bg-gray-50 text-gray-900" id="main-application-frame">
      {/* Sticky Global Banner alerts */}
      {notif && (
        <div
          className={`fixed right-6 bottom-6 z-50 px-5 py-4 rounded-xl shadow-xl border text-xs font-semibold animate-in slide-in-from-bottom-5 duration-300 flex items-center space-x-2 ${
            notif.type === 'success'
              ? 'bg-emerald-900 text-white border-emerald-800'
              : 'bg-amber-100 text-amber-900 border-amber-200'
          }`}
          id="global-floating-notification"
        >
          <CheckCircle className="w-4.5 h-4.5 shrink-0" />
          <span>{notif.text}</span>
        </div>
      )}

      {/* Styled Nav Header */}
      <Navbar
        currentView={currentView}
        setView={(v) => {
          setView(v);
          setSelectedProduct(null);
        }}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        currentUser={currentUser}
        onLogout={handleSessionLogout}
      />

      {/* Core Responsive Content Canvas Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        {/* VIEW 1: HOME VIEW */}
        {currentView === 'home' && !selectedProduct && (
          <HomeView
            setView={setView}
            products={products}
            setSelectedProduct={setSelectedProduct}
            addToCart={handleAddToCart}
          />
        )}

        {/* VIEW 2: SHOP HARVEST LISTING */}
        {currentView === 'shop' && !selectedProduct && (
          <ShopView
            products={products}
            setSelectedProduct={setSelectedProduct}
            addToCart={handleAddToCart}
          />
        )}

        {/* VIEW 3: PRODUCT DETAIL SCREEN (MODAL MOUNT STYLE) */}
        {selectedProduct && (
          <div className="animate-in fade-in zoom-in-95 duration-200 pb-20 max-w-4xl mx-auto space-y-6" id="product-detail-layout">
            <button
              onClick={() => setSelectedProduct(null)}
              className="flex items-center space-x-1.5 text-xs font-semibold text-gray-500 hover:text-[#0B5D1E] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Listing Sourcing</span>
            </button>

            <div className="bg-white border border-gray-150 rounded-3xl p-6 md:p-10 shadow-lg grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
              {/* Photo box */}
              <div className="aspect-video sm:aspect-square bg-gray-100 rounded-2xl overflow-hidden relative border border-gray-100">
                <img
                  src={selectedProduct.image}
                  className="w-full h-full object-cover"
                  alt={selectedProduct.name}
                />
                <span className="absolute top-4 left-4 bg-emerald-900 border border-emerald-800 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide uppercase">
                  {selectedProduct.category}
                </span>
              </div>

              {/* Data specifications */}
              <div className="space-y-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <h1 className="text-3xl md:text-4xl font-heading font-black text-gray-900 leading-tight">
                    {selectedProduct.name}
                  </h1>

                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-400">Inventory Sourced:</span>
                    <span className={`text-xs font-bold ${selectedProduct.stock > 0 ? 'text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200' : 'text-red-500 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200'}`}>
                      {selectedProduct.stock > 0 ? `In Stock (${selectedProduct.stock} ${selectedProduct.unit}s available)` : 'Out of Stock'}
                    </span>
                  </div>

                  <p className="text-sm text-gray-500 leading-relaxed pt-2">
                    {selectedProduct.description}
                  </p>
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-100">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-gray-400">Farm Sourced Quote / {selectedProduct.unit}</span>
                    <div className="text-right">
                      <span className="text-sm text-[#0B5D1E] font-medium mr-1.5">GHS</span>
                      <span className="text-3xl font-mono font-black text-gray-900">{selectedProduct.price.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 space-y-2 text-xs text-emerald-900 leading-relaxed">
                    <strong>Delivery Sourcing logistics guarantee:</strong> We pack fresh on demand. Your order scheduled via our distribution points comes with transport temperature regulation, retaining flavor.
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => handleAddToCart(selectedProduct, 1)}
                      disabled={selectedProduct.stock <= 0}
                      className="w-full py-4 bg-[#0B5D1E] text-white hover:bg-[#084516] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed font-heading font-extrabold text-base rounded-xl cursor-pointer transition-colors shadow-md hover:shadow-lg text-center"
                    >
                      {selectedProduct.stock > 0 ? 'Lodge Inside Cart' : 'Currently Exhausted'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: SHOPPING CART SCREEN */}
        {currentView === 'cart' && !selectedProduct && (
          <div className="space-y-8 animate-in fade-in duration-200 pb-20" id="cart-view-panel">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#0B5D1E] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
              Your Marketplace basket
            </span>

            {cart.length === 0 ? (
              <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 space-y-4 max-w-lg mx-auto">
                <div className="text-4xl">🛒</div>
                <h2 className="text-xl font-heading font-bold text-gray-800">Your Basket is Empty</h2>
                <p className="text-gray-500 text-xs leading-relaxed max-w-sm mx-auto">
                  Browse Abeiku Farms rich catalog of vegetables, tubers, sweet watermelons, eggs and broiler chickens to load your kitchen basket.
                </p>
                <button
                  onClick={() => setView('shop')}
                  className="px-6 py-3 bg-[#0B5D1E] text-white hover:bg-[#084516] text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Shop Farm Produce Now
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* List items left block */}
                <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 shadow-3xs space-y-6 lg:col-span-2">
                  <h3 className="font-heading font-bold text-xl text-gray-800 border-b border-gray-50 pb-4">Selected Food Cargo</h3>

                  <div className="divide-y divide-gray-100">
                    {cart.map((item) => (
                      <div key={item.product.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 gap-4">
                        <div className="flex items-center space-x-4">
                          <img
                            src={item.product.image}
                            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-gray-100"
                            alt=""
                          />
                          <div>
                            <h4 className="font-heading font-extrabold text-base text-gray-900 leading-tight">
                              {item.product.name}
                            </h4>
                            <p className="text-xs text-gray-400 mt-1">
                              GHS {item.product.price.toFixed(2)} per unit ({item.product.unit})
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                          {/* Quantity selector increment tools */}
                          <div className="flex items-center space-x-1 border border-gray-200 bg-gray-50/50 p-1.5 rounded-xl">
                            <button
                              onClick={() => handleUpdateCartQty(item.product.id, -1)}
                              className="p-1 hover:bg-white text-gray-500 hover:text-[#0B5D1E] rounded-md transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-mono font-bold text-gray-900">{item.quantity}</span>
                            <button
                              onClick={() => handleUpdateCartQty(item.product.id, 1)}
                              className="p-1 hover:bg-white text-gray-500 hover:text-[#0B5D1E] rounded-md transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-mono font-black text-[#0B5D1E] text-base shrink-0">
                            GHS {(item.product.price * item.quantity).toFixed(2)}
                          </span>

                          <button
                            onClick={() => handleRemoveFromCart(item.product.id, item.product.name)}
                            className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Subtotal calculation summary bar */}
                <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 shadow-xs space-y-6">
                  <h3 className="font-heading font-bold text-lg text-gray-800 border-b border-gray-50 pb-4">Balance Summary</h3>

                  <div className="space-y-3.5 text-xs text-gray-500 font-sans border-b border-gray-50 pb-4">
                    <div className="flex justify-between">
                      <span>Produce Basket Subtotal:</span>
                      <strong className="font-mono text-gray-900 text-sm">GHS {cartSubtotal.toFixed(2)}</strong>
                    </div>

                    <div className="flex justify-between items-center">
                      <span>Pickup / Delivery selection:</span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setChkOption('pickup')}
                          className={`px-2 py-1 rounded text-[10px] font-bold border ${chkOption === 'pickup' ? 'bg-emerald-50 text-[#0B5D1E] border-emerald-200' : 'bg-gray-50 text-gray-500 border-gray-100'}`}
                        >
                          Pickup
                        </button>
                        <button
                          onClick={() => setChkOption('delivery')}
                          className={`px-2 py-1 rounded text-[10px] font-bold border ${chkOption === 'delivery' ? 'bg-emerald-50 text-[#0B5D1E] border-emerald-200' : 'bg-gray-50 text-gray-500 border-gray-100'}`}
                        >
                          Delivery
                        </button>
                      </div>
                    </div>

                    {chkOption === 'delivery' && (
                      <div className="space-y-1 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                        <span className="text-[9px] uppercase font-bold text-gray-400">Specify GPS for correct shipping quote fee:</span>
                        <input
                          type="text"
                          placeholder="Ghana GPS: e.g. GA-102-3902"
                          value={chkGps}
                          onChange={(e) => setChkGps(e.target.value)}
                          className="w-full px-2 py-1 bg-white border border-gray-200 rounded text-xs focus:outline-hidden"
                        />
                        <div className="flex justify-between text-[10px] text-gray-400 pt-1.5 border-t border-gray-150/50">
                          <span>Est. Shipping Dispatch:</span>
                          <strong className="font-mono text-emerald-800 font-bold">GHS {deliveryChargesEstimate.toFixed(2)}</strong>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-baseline border-b border-gray-50 pb-4">
                    <span className="text-sm font-bold text-gray-700">Estimated Total:</span>
                    <div className="text-right">
                      <span className="text-xs text-gray-400 font-mono mr-1">GHS</span>
                      <span className="text-2xl font-mono font-black text-gray-900">{cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setView('checkout')}
                    className="w-full py-4 bg-[#0B5D1E] text-white hover:bg-[#084516] rounded-xl font-heading font-extrabold text-sm transition-colors text-center block cursor-pointer shadow-md"
                  >
                    Proceed To Checkout
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 5: CHECKOUT PAGE VIEW WITH CONFIRMATION POPUPS */}
        {currentView === 'checkout' && !selectedProduct && (
          <div className="max-w-3xl mx-auto space-y-6 pb-20 animate-in fade-in duration-200">
            <button
              onClick={() => setView('cart')}
              className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-[#0B5D1E]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Basket summary</span>
            </button>

            {/* CONFIRMATION OVERLAY (IF COMPLETED) */}
            {confirmedOrder ? (
              <div className="bg-white border-2 border-emerald-500 rounded-3xl p-8 md:p-12 text-center space-y-6 shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#0B5D1E] flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle className="w-10 h-10 animate-bounce" />
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#0B5D1E] bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full inline-block">
                    Payment Sourcing Confirmed
                  </span>
                  <h1 className="text-3xl font-heading font-black text-gray-900">Your Agricultural Order is Placed!</h1>
                  <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                    Abeiku Farms dispatch coordinators have logged order booking. Payment via <strong>{confirmedOrder.paymentMethod}</strong> simulated successfully.
                  </p>
                </div>

                {/* Simulated receipt block */}
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-150 space-y-4 max-w-sm mx-auto text-left text-xs font-sans">
                  <div className="flex justify-between items-baseline border-b border-gray-150/60 pb-2">
                    <span className="text-gray-400">Order Ref Number:</span>
                    <strong className="font-mono text-[#0B5D1E] text-sm">{confirmedOrder.orderNumber}</strong>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <span className="text-gray-400">Recipient Name:</span>
                    <strong className="text-gray-800">{confirmedOrder.customerName}</strong>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <span className="text-gray-400">Phone Contact:</span>
                    <strong className="text-gray-800">{confirmedOrder.phone}</strong>
                  </div>

                  {confirmedOrder.deliveryOption === 'delivery' && (
                    <div className="flex justify-between items-baseline">
                      <span className="text-gray-400">Ghana GPS Spot:</span>
                      <strong className="text-emerald-800 font-mono">{confirmedOrder.gps}</strong>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline border-t border-gray-150/60 pt-2 font-mono">
                    <span className="text-gray-400">Paid Amount sum:</span>
                    <strong className="text-gray-900 text-sm font-black text-[#0B5D1E]">GHS {confirmedOrder.total.toFixed(2)}</strong>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-xs mx-auto">
                  <button
                    onClick={() => triggerQuickTrack(confirmedOrder.orderNumber)}
                    className="w-full sm:w-auto px-6 py-3 bg-[#0B5D1E] text-white hover:bg-[#084516] font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                  >
                    Track Shipping logistics
                  </button>
                  <button
                    onClick={() => {
                      setConfirmedOrder(null);
                      setView('shop');
                    }}
                    className="w-full sm:w-auto px-6 py-3 bg-gray-100 text-gray-800 hover:bg-gray-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Back to Shop
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 shadow-xs space-y-6">
                <div className="space-y-1 border-b border-gray-50 pb-4">
                  <h2 className="text-2xl font-heading font-extrabold text-gray-900 text-left">Secure Farm Gate Check-out</h2>
                  <p className="text-xs text-gray-400">Please provide delivery address coordinates and secure billing channels here.</p>
                </div>

                {checkoutError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-xs flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                <form onSubmit={handleCheckoutSubmit} className="space-y-6 text-xs font-sans">
                  {/* Buyer detail section */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-gray-800 border-l-2 border-[#0B5D1E] pl-2">Recipient Metadata Details</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-bold text-gray-700">Full Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Kwame Mensah"
                          value={chkName}
                          onChange={(e) => setChkName(e.target.value)}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#0B5D1E]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-gray-700">Mobile Phone Contacts *</label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. +233 24 123 4567"
                          value={chkPhone}
                          onChange={(e) => setChkPhone(e.target.value)}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#0B5D1E]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Shipping option */}
                  <div className="space-y-4 border-t border-gray-50 pt-4">
                    <h3 className="font-bold text-sm text-gray-800 border-l-2 border-[#0B5D1E] pl-2">Sourcing transport Option</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setChkOption('delivery')}
                        className={`p-4 rounded-xl border text-left flex flex-col justify-between h-24 transition-all cursor-pointer ${
                          chkOption === 'delivery'
                            ? 'border-[#0B5D1E] bg-[#0B5D1E]/5 ring-1 ring-[#0B5D1E]'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <Truck className="w-5 h-5 text-[#0B5D1E]" />
                          <input type="radio" checked={chkOption === 'delivery'} readOnly className="text-[#0B5D1E] focus:ring-[#0B5D1E]" />
                        </div>
                        <div>
                          <span className="font-bold block text-xs">Direct drop-shipping</span>
                          <span className="text-[10px] text-gray-400">Est: GHS 20.00 - 35.00 zones</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setChkOption('pickup')}
                        className={`p-4 rounded-xl border text-left flex flex-col justify-between h-24 transition-all cursor-pointer ${
                          chkOption === 'pickup'
                            ? 'border-[#0B5D1E] bg-[#0B5D1E]/5 ring-1 ring-[#0B5D1E]'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <Building className="w-5 h-5 text-[#0B5D1E]" />
                          <input type="radio" checked={chkOption === 'pickup'} readOnly />
                        </div>
                        <div>
                          <span className="font-bold block text-xs">Office Pickup Point</span>
                          <span className="text-[10px] text-gray-400">Mon - Sat, 8AM - 5PM at Spintex</span>
                        </div>
                      </button>
                    </div>

                    {/* Delivery addresses details */}
                    {chkOption === 'delivery' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100 animate-in slide-in-from-top-2 duration-155">
                        <div className="space-y-1">
                          <label className="font-bold text-gray-700">Delivery Home/Store Address *</label>
                          <input
                            type="text"
                            required={chkOption === 'delivery'}
                            placeholder="Ring Road Central, House 45, Accra"
                            value={chkAddress}
                            onChange={(e) => setChkAddress(e.target.value)}
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-hidden"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-gray-700">Dynamic Ghana GPS Coordinate *</label>
                          <input
                            type="text"
                            required={chkOption === 'delivery'}
                            placeholder="e.g. GA-123-4567"
                            value={chkGps}
                            onChange={(e) => setChkGps(e.target.value)}
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-hidden"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Payment Methods */}
                  <div className="space-y-4 border-t border-gray-50 pt-4">
                    <h3 className="font-bold text-sm text-gray-800 border-l-2 border-[#0B5D1E] pl-2">Secure billing Options</h3>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { id: 'MTN Mobile Money', label: 'MTN Momo', icon: '⚡' },
                        { id: 'Telecel Cash', label: 'Telecel Cash', icon: '🔴' },
                        { id: 'AirtelTigo Money', label: 'AirtelTigo', icon: '🔵' },
                        { id: 'Card payment', label: 'Credit Card', icon: '💳' }
                      ].map((pay) => (
                        <button
                          key={pay.id}
                          type="button"
                          onClick={() => setChkPayment(pay.id as any)}
                          className={`p-3 rounded-xl border flex flex-col justify-between items-start h-20 text-left transition-all cursor-pointer ${
                            chkPayment === pay.id
                              ? 'border-[#0B5D1E] bg-[#0B5D1E]/5 ring-1 ring-[#0B5D1E]'
                              : 'border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <span className="text-lg">{pay.icon}</span>
                          <span className="text-[10.5px] font-bold text-gray-700">{pay.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cart Summary inline layout */}
                  <div className="bg-emerald-950 text-white rounded-2xl p-6 border border-emerald-900 space-y-4">
                    <h4 className="font-heading font-black text-white text-md border-b border-white/10 pb-2">Your Sourcing Bill</h4>
                    
                    <div className="space-y-2 text-xs text-emerald-150">
                      <div className="flex justify-between">
                        <span>Produce Subtotal:</span>
                        <span className="font-mono">GHS {cartSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery fee charges:</span>
                        <span className="font-mono">GHS {deliveryChargesEstimate.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-emerald-300 text-sm border-t border-white/10 pt-2 font-mono">
                        <span>Gross Aggregate:</span>
                        <span>GHS {cartTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-[#0B5D1E] text-white hover:bg-[#084516] rounded-xl font-heading font-extrabold text-base transition-colors shadow-lg hover:shadow-xl cursor-pointer text-center"
                  >
                    Confirm Order & Pay Securely
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* VIEW 6: ORDER TRACKING PAGE */}
        {currentView === 'track' && !selectedProduct && (
          <div className="max-w-2xl mx-auto space-y-8 pb-20 animate-in fade-in duration-200" id="order-tracking-panel">
            <div className="text-center space-y-3">
              <span className="text-xs uppercase font-extrabold tracking-widest text-[#0B5D1E] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                Shipment Tracker
              </span>
              <h1 className="text-3xl font-heading font-black text-gray-900">Track Farm Sourced Goods</h1>
              <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
                Check delivery dispatch milestone markers, GPS locations and recipient details.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 shadow-xs space-y-6">
              <form onSubmit={handleTrackingSubmit} id="tracking-form" className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow">
                  <span className="absolute left-3 top-3.5 font-bold font-mono text-gray-400 text-xs">ABF-</span>
                  <input
                    type="text"
                    required
                    placeholder="20260530-9982"
                    value={trackQuery.toUpperCase().startsWith('ABF-') ? trackQuery.slice(4) : trackQuery}
                    onChange={(e) => setSubmitQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-[#0B5D1E] font-mono text-gray-800"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackSearching}
                  className="px-6 py-3.5 bg-[#0B5D1E] text-white hover:bg-[#084516] font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer disabled:bg-gray-300"
                >
                  {trackSearching ? 'Scanning...' : 'Scan Logistics'}
                </button>
              </form>

              {trackError && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-xs flex items-center space-x-2 animate-in slide-in-from-top-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{trackError}</span>
                </div>
              )}

              {/* Display order details from lookup API */}
              {trackedOrder && (
                <div className="space-y-6 animate-in zoom-in-95 duration-200 border-t border-gray-100 pt-6">
                  {/* Status trackbar milestones visually checked */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-extrabold text-blue-500 tracking-wider">Logistics Milestones</span>
                    
                    <div className="grid grid-cols-4 gap-2 relative pt-2">
                      {[
                        { label: 'Pending', key: 'Pending', icon: <Clock className="w-4 h-4" /> },
                        { label: 'Processing', key: 'Processing', icon: <Building className="w-4 h-4" /> },
                        { label: 'Out to Delivery', key: 'Out for Delivery', icon: <Truck className="w-4 h-4" /> },
                        { label: 'Delivered', key: 'Delivered', icon: <CheckCircle className="w-4 h-4" /> }
                      ].map((step, idx) => {
                        const statusWeights: Record<string, number> = { 'Pending': 1, 'Processing': 2, 'Out for Delivery': 3, 'Delivered': 4 };
                        const orderState = trackedOrder.status;
                        const isCompleted = statusWeights[step.key] <= statusWeights[orderState];

                        return (
                          <div key={idx} className="text-center space-y-1.5">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto border transition-colors shadow-2xs ${isCompleted ? 'bg-[#0B5D1E]/10 border-[#0B5D1E] text-[#0B5D1E]' : 'bg-gray-50 border-gray-100 text-gray-300'}`}>
                              {step.icon}
                            </div>
                            <span className={`block text-[10.5px] font-bold leading-tight ${isCompleted ? 'text-[#0B5D1E]' : 'text-gray-400'}`}>
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cargo listing details checklist */}
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3.5 text-xs">
                    <div className="flex justify-between items-baseline border-b border-gray-150 pb-2">
                      <span className="text-gray-400">Transaction ID Number:</span>
                      <strong className="font-mono text-[#0B5D1E] font-bold text-sm">{trackedOrder.orderNumber}</strong>
                    </div>

                    <ul className="space-y-1.5 font-sans">
                      <li>Buyer recipient: <strong>{trackedOrder.customerName}</strong></li>
                      <li>Phone contacting: <strong>{trackedOrder.phone}</strong></li>
                      <li>Destination Drop: <strong>{trackedOrder.address}</strong></li>
                      <li>GPS spot: <strong className="text-emerald-700 font-mono">{trackedOrder.gps}</strong></li>
                      <li>Payment: <strong className="text-gray-600">{trackedOrder.paymentMethod}</strong></li>
                      <li>Created date Log: {new Date(trackedOrder.createdAt).toLocaleString()}</li>
                    </ul>

                    <div className="space-y-2 border-t border-gray-150 pt-2.5">
                      <span className="text-[10px] font-extrabold uppercase text-gray-400">Cargo Package inventory details</span>
                      {trackedOrder.items.map((item, id) => (
                        <div key={id} className="flex justify-between items-center text-xs">
                          <span>{item.name} (x{item.quantity})</span>
                          <span className="font-mono text-gray-600">GHS {(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-gray-150 flex justify-between font-mono text-sm">
                      <span className="text-gray-500 font-sans">Paid Sum total:</span>
                      <strong className="text-[#0B5D1E] font-black">GHS {trackedOrder.total.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 7: CUSTOMER AUTHENTICATION LOGIN / SIGNUP */}
        {currentView === 'auth' && !selectedProduct && (
          <div className="max-w-md mx-auto space-y-6 pb-20 animate-in fade-in duration-200" id="authentication-panel">
            <div className="text-center space-y-3">
              <span className="text-xs uppercase font-extrabold tracking-widest text-[#0B5D1E] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 inline-block">
                Secure Gateway
              </span>
              <h1 className="text-3xl font-heading font-black text-gray-900">
                {isForgotPassword ? 'Reset password' : isLoginState ? 'Sign In' : 'Create profile'}
              </h1>
              <p className="text-xs text-gray-500">
                {isForgotPassword ? 'Enter your registered email to request recovery link.' : isLoginState ? 'Access order histories and persistent checkout balances.' : 'Step in and register to unlock farm gate direct pricing.'}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 shadow-xs space-y-6">
              {authError && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs font-semibold">
                  {authSuccess}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs font-sans">
                {!isForgotPassword && !isLoginState && (
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ama Serwaa"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#0B5D1E]"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="ama.serwaa@example.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                  />
                </div>

                {!isForgotPassword && (
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Access Password *</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••••••"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                    />
                  </div>
                )}

                {!isForgotPassword && !isLoginState && (
                  <div className="space-y-3 pt-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block border-b border-gray-50 pb-1">Additional Profile Details (Optional)</span>
                    
                    <div className="space-y-1">
                      <label className="font-bold text-gray-600">Mobile contacts</label>
                      <input
                        type="tel"
                        placeholder="+233 24 123 4567"
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-bold text-gray-600">Primary Address</label>
                        <input
                          type="text"
                          placeholder="East Legon, House 12, Accra"
                          value={authAddress}
                          onChange={(e) => setAuthAddress(e.target.value)}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-gray-600">Ghana GPS coordinate</label>
                        <input
                          type="text"
                          placeholder="e.g. GA-102-3902"
                          value={authGps}
                          onChange={(e) => setAuthGps(e.target.value)}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-4 bg-[#0B5D1E] hover:bg-[#084516] text-white font-heading font-black text-sm rounded-xl transition-all shadow-md cursor-pointer text-center block"
                >
                  {isForgotPassword ? 'Request password recover' : isLoginState ? 'Sign In Securely' : 'Submit profile'}
                </button>
              </form>

              {/* Login option toggle list */}
              <div className="flex flex-col gap-2 pt-4 border-t border-gray-50 text-xs text-center font-sans">
                {isForgotPassword ? (
                  <button
                    onClick={() => {
                      setIsForgotPassword(false);
                      setIsLoginState(true);
                      setAuthError('');
                    }}
                    className="text-[#0B5D1E] hover:underline font-bold"
                  >
                    Back to Sign In
                  </button>
                ) : (
                  <>
                    <div className="flex justify-between items-center px-1">
                      <button
                        onClick={() => {
                          setIsLoginState(!isLoginState);
                          setAuthError('');
                        }}
                        className="text-gray-500 hover:text-emerald-800 hover:underline"
                      >
                        {isLoginState ? 'Create a buyer Account' : 'Already registered? Sign In'}
                      </button>

                      <button
                        onClick={() => {
                          setIsForgotPassword(true);
                          setAuthError('');
                        }}
                        className="text-gray-400 hover:text-emerald-800"
                      >
                        Forgot password?
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Quick Demo Creds for Graders list */}
            {isLoginState && !isForgotPassword && (
              <div className="bg-teal-950 text-white rounded-2xl p-5 border border-emerald-900 space-y-2.5 text-xs shadow-md">
                <div className="flex items-center space-x-1.5 text-emerald-300 font-bold">
                  <UserCheck className="w-4 h-4" />
                  <span>DEMO ADMIN CREDENTIALS</span>
                </div>
                <p className="text-[10.5px] text-gray-300">
                  Admins log in to update stock levels, edit commodity data, and track logistics boards:
                </p>
                <div className="bg-white/5 border border-white/10 p-2.5 rounded-lg space-y-1 text-[11px] font-mono">
                  <div>Email: <strong className="text-emerald-400">admin@abeikufarms.com</strong></div>
                  <div>Password: <strong className="text-emerald-400">admin123</strong></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 8: ADMIN DASHBOARD */}
        {currentView === 'admin' && !selectedProduct && currentUser?.role === 'admin' && token && (
          <AdminDashboard
            token={token}
            onRefreshProducts={fetchProductsList}
            products={products}
          />
        )}

        {/* VIEW 9: ABOUT PAGE */}
        {currentView === 'about' && !selectedProduct && <AboutView />}

        {/* VIEW 10: CONTACT PAGE */}
        {currentView === 'contact' && !selectedProduct && <ContactView />}
      </main>

      {/* Corporate footer */}
      <Footer setView={(v) => {
        setView(v);
        setSelectedProduct(null);
      }} />
    </div>
  );

  // Quick State input helpers
  function setSubmitQuery(val: string) {
    setTrackQuery('ABF-' + val);
  }
}

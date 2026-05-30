import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Package,
  ShoppingCart,
  Users,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Truck,
  AlertCircle,
  DollarSign,
  TrendingUp,
  X,
  Upload,
  UserCheck
} from 'lucide-react';
import { Product, Order, User } from '../types';

interface AdminDashboardProps {
  token: string;
  onRefreshProducts: () => void;
  products: Product[];
}

export default function AdminDashboard({ token, onRefreshProducts, products }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'inventory' | 'orders' | 'customers'>('analytics');
  
  // Back-end loaded structures
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  
  // Loading status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Editing/Adding structures
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Modals / forms models
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<'Vegetables' | 'Fruits' | 'Tubers' | 'Grains' | 'Poultry' | 'Livestock'>('Vegetables');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodStock, setProdStock] = useState(0);
  const [prodUnit, setProdUnit] = useState('kg');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodFeatured, setProdFeatured] = useState(false);

  // Load everything on mount or tab change
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Orders
      const ordRes = await fetch('/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        // Sort newest first
        setOrders(ordData.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      }

      // 2. Fetch Customers
      const custRes = await fetch('/api/customers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (custRes.ok) {
        const custData = await custRes.json();
        setCustomers(custData.filter((u: any) => u.role === 'customer'));
      }

      // 3. Fetch Analytics
      const analRes = await fetch('/api/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (analRes.ok) {
        const analData = await analRes.json();
        setAnalytics(analData);
      }
    } catch (err) {
      console.error(err);
      setError('Could not download backend records. Tap refresh to retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, products, token]);

  // Open product form for adding a new product
  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory('Vegetables');
    setProdPrice(10);
    setProdStock(100);
    setProdUnit('kg');
    setProdDesc('');
    setProdImage('');
    setProdFeatured(false);
    setShowProductForm(true);
  };

  // Open product form for editing
  const handleOpenEditForm = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdCategory(prod.category);
    setProdPrice(prod.price);
    setProdStock(prod.stock);
    setProdUnit(prod.unit);
    setProdDesc(prod.description);
    setProdImage(prod.image);
    setProdFeatured(prod.featured);
    setShowProductForm(true);
  };

  // Handle Save (Create or Update product)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodUnit || !prodDesc) {
      setError('Check fields: name, unit, and description descriptions are required.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');

    const payload = {
      name: prodName,
      category: prodCategory,
      price: Number(prodPrice),
      stock: Number(prodStock),
      unit: prodUnit,
      description: prodDesc,
      image: prodImage || undefined,
      featured: prodFeatured
    };

    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSuccessMsg(editingProduct ? 'Product details updated!' : 'New product listed safely!');
        setShowProductForm(false);
        onRefreshProducts();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to submit product data.');
      }
    } catch (err) {
      setError('Server request issue. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Delete product request
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you certain you want to delete ${name} from inventory catalog?`)) return;

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setSuccessMsg(`${name} successfully deleted from databases.`);
        onRefreshProducts();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to delete product.');
      }
    } catch {
      setError('Communication loss with server.');
    } finally {
      setLoading(false);
    }
  };

  // Mock Upload trigger assigning premium agriculture assets based on categories
  const handleSimulatedUpload = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          filename: `abeiku-farm-${prodCategory.toLowerCase()}.jpg`,
          category: prodCategory
        })
      });
      if (res.ok) {
        const data = await res.json();
        setProdImage(data.imageUrl);
        setSuccessMsg('Premium image assigned successfully!');
      }
    } catch {
      setError('Simulated image generation failed.');
    } finally {
      setLoading(false);
    }
  };

  // Update order status logistics state
  const handleUpdateOrderStatus = async (id: string, status: string) => {
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        setSuccessMsg(`Order logistics state set to ${status}.`);
        fetchData();
      } else {
        const data = await res.json();
        setError(data.error || 'Logistics state update failed.');
      }
    } catch {
      setError('Connection failure updating order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-200" id="admin-dashboard-container">
      {/* Top Banner section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-gray-150 pb-6 bg-[#0B5D1E]/10 p-6 rounded-2xl">
        <div className="space-y-1">
          <h1 className="text-3xl font-heading font-black text-gray-900 uppercase">Abeiku Farms Admin Console</h1>
          <p className="text-xs text-gray-500">
            Audit crop sales registers, log food listings, process logistics vectors, and register clients.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={fetchData}
            className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-xs font-semibold text-gray-700 shadow-3xs cursor-pointer"
          >
            Refresh Records Sync
          </button>
          <button
            onClick={handleOpenAddForm}
            className="px-4 py-2.5 bg-[#0B5D1E] text-white rounded-xl hover:bg-[#084516] text-xs font-bold shadow-xs flex items-center space-x-1 hover:shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Launch Food Listing</span>
          </button>
        </div>
      </div>

      {loading && (
        <div className="bg-emerald-50 text-[#0B5D1E] px-4 py-3 rounded-lg text-xs font-semibold animate-pulse">
          Synchronizing backend database records...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
          {successMsg}
        </div>
      )}

      {/* Tabs list bar */}
      <div className="flex flex-wrap border-b border-gray-150 gap-2">
        {[
          { id: 'analytics', label: 'Sales Metrics', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'inventory', label: 'Crop Stockroom', icon: <Package className="w-4 h-4" /> },
          { id: 'orders', label: 'Customer Orders', icon: <ShoppingCart className="w-4 h-4" /> },
          { id: 'customers', label: 'Customer Directory', icon: <Users className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-5 py-3 rounded-t-xl text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#0B5D1E] text-[#0B5D1E] bg-[#0B5D1E]/5 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50/50'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB CONTENT 1: ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-8 animate-in fade-in" id="analytics-panel">
          {/* Top highlights counters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs uppercase font-extrabold tracking-wide">Gross Revenue (Delivered)</span>
                <div className="p-2 rounded-xl bg-emerald-50 text-[#0B5D1E]">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-mono font-black text-gray-900">GHS {analytics.revenue.totalDelivered.toFixed(2)}</span>
                <p className="text-[10px] text-gray-400 mt-1 flex items-center">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500 mr-1" />
                  <span>Settled farm trade payouts</span>
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs uppercase font-extrabold tracking-wide">Escrow & Processing</span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <AlertCircle className="w-5 h-5" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-mono font-black text-gray-900">GHS {analytics.revenue.pendingEscrow.toFixed(2)}</span>
                <p className="text-[10px] text-gray-400 mt-1">Pending shipping confirmations</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs uppercase font-extrabold tracking-wide">Delivered vs All Orders</span>
                <div className="p-2 rounded-xl bg-emerald-50 text-teal-800">
                  <ShoppingCart className="w-5 h-5" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-black text-gray-900">{analytics.counts.deliveredOrders} / {analytics.counts.totalOrders}</span>
                <p className="text-[10px] text-gray-400 mt-1">
                  Completion rate: {analytics.counts.totalOrders ? Math.round((analytics.counts.deliveredOrders / analytics.counts.totalOrders) * 100) : 0}%
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs uppercase font-extrabold tracking-wide">Registered Buyers</span>
                <div className="p-2 rounded-xl bg-gray-50 text-gray-600">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-black text-[#0B5D1E]">{analytics.counts.customersCount}</span>
                <p className="text-[10px] text-gray-400 mt-1">Active customer profiles</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Category visual split-bar metrics */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-6">
              <h3 className="font-heading font-bold text-lg text-gray-800">Category Revenue Break-up</h3>
              <div className="space-y-4">
                {Object.entries(analytics.categorySales).map(([cat, val]: any) => {
                  // Calculate percentage for visual representation
                  const maxVal = Math.max(...(Object.values(analytics.categorySales) as any[]), 1);
                  const widthPercent = Math.min((val / maxVal) * 100, 100);

                  return (
                    <div key={cat} className="space-y-1.5 text-sm">
                      <div className="flex justify-between text-xs font-semibold text-gray-600">
                        <span>{cat}</span>
                        <span className="font-mono">GHS {val.toFixed(2)}</span>
                      </div>
                      <div className="h-3.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                          style={{ width: `${widthPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top items & low stock notifications tracker */}
            <div className="space-y-6">
              {/* Best sellers list box */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
                <h3 className="font-heading font-bold text-base text-gray-800">Weekly Top Selling Farm Stock</h3>
                <div className="divide-y divide-gray-50">
                  {analytics.bestSellers.length === 0 ? (
                    <p className="text-xs text-gray-400 py-3 italic">Waiting for completed order payouts to compute leaderboard...</p>
                  ) : (
                    analytics.bestSellers.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center py-2.5 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-xs bg-emerald-50 text-[#0B5D1E] w-5 h-5 rounded-md flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-gray-800">{item.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-slate-500 mr-2">{item.quantity} qty sold</span>
                          <span className="font-mono text-emerald-700 font-bold">GHS {item.revenue.toFixed(2)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Low stock indicators banner warnings */}
              {analytics.lowStockAlerts.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center space-x-2 text-amber-800 font-bold text-sm">
                    <AlertCircle className="w-5 h-5" />
                    <span>Inventory Low Stock Alert! ({analytics.lowStockAlerts.length})</span>
                  </div>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    The following product stocks have fallen below 15 units. Kindly contact farming supply links to replenish resources.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {analytics.lowStockAlerts.map((p: any) => (
                      <span key={p.id} className="bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-md text-[10px]">
                        {p.name} ({p.stock} left)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: INVENTORY STOCKROOM */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-3xs overflow-hidden animate-in fade-in" id="inventory-tab-panel">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <span className="font-heading font-extrabold text-lg text-gray-800">Current Field Stockroom ({products.length} units listed)</span>
            <button
              onClick={handleOpenAddForm}
              className="flex items-center space-x-1 px-3 py-1.5 bg-[#0B5D1E] text-white text-xs font-bold rounded-lg hover:bg-[#084516] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> <span>Add Fresh Food</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th className="p-4">Harvest Commodity</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Pricing</th>
                  <th className="p-4">Available Unit Stock</th>
                  <th className="p-4">Promotion Badge</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 flex items-center space-x-3">
                      <img src={prod.image} className="w-10 h-10 object-cover rounded-lg border border-gray-100 shrink-0" alt="" />
                      <div>
                        <div className="font-extrabold text-gray-900">{prod.name}</div>
                        <div className="text-[10px] text-gray-400 font-mono">ID: {prod.id}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="bg-gray-100 text-gray-700 text-[10px] px-2.5 py-1 rounded-full font-bold">
                        {prod.category}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-black text-gray-900">
                      GHS {prod.price.toFixed(2)} / <span className="text-gray-400 font-sans font-light text-xs">{prod.unit}</span>
                    </td>
                    <td className="p-4">
                      <span className={`font-mono text-sm font-bold ${prod.stock <= 15 ? 'text-amber-600' : 'text-gray-900'}`}>
                        {prod.stock} {prod.unit}s
                      </span>
                      {prod.stock <= 15 && <span className="ml-1.5 text-[10px] text-amber-600 font-semibold uppercase">Low</span>}
                    </td>
                    <td className="p-4">
                      {prod.featured ? (
                        <span className="bg-emerald-50 text-[#0B5D1E] text-[9px] font-extrabold uppercase border border-emerald-200 px-2.5 py-0.5 rounded">
                          ★ Featured
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">-</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleOpenEditForm(prod)}
                          className="p-1.5 bg-gray-50 hover:bg-emerald-50 text-gray-500 hover:text-[#0B5D1E] rounded-md transition-colors"
                          title="Edit values"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id, prod.name)}
                          className="p-1.5 bg-gray-50 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-md transition-colors"
                          title="Delete commodity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: SYSTEM ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in" id="orders-tab-panel">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
              No buyer transactions recorded yet. Keep advertising Abeiku Farms!
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div key={ord.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-3xs space-y-4">
                  {/* Order header row */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-50 pb-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-heading font-black text-emerald-950 text-md">{ord.orderNumber}</span>
                        <span className="font-mono text-[10px] text-gray-400">(ID: {ord.id})</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Placed: {new Date(ord.createdAt).toLocaleString()} &bull; Recipient: <strong className="text-gray-700">{ord.customerName}</strong>
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-gray-400 font-semibold">Logistics Milestone:</span>
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-bold border focus:outline-hidden ${
                          ord.status === 'Delivered'
                            ? 'bg-emerald-50 text-[#0B5D1E] border-emerald-100'
                            : ord.status === 'Out for Delivery'
                            ? 'bg-blue-50 text-blue-700 border-blue-100'
                            : ord.status === 'Processing'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : 'bg-red-50 text-red-600 border-red-100'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </div>
                  </div>

                  {/* Body elements details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    {/* Items column */}
                    <div className="space-y-2 md:col-span-2">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-blue-500 block">Items Sub-list</span>
                      <div className="divide-y divide-gray-50 space-y-2 max-h-40 overflow-y-auto">
                        {ord.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center py-2">
                            <div className="flex items-center space-x-2">
                              <img src={item.image} className="w-8 h-8 rounded-md object-cover border border-gray-100" />
                              <span className="font-semibold text-gray-800 text-xs">{item.name}</span>
                            </div>
                            <span className="text-xs font-mono">
                              {item.quantity} x GHS {item.price.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Customer logistics column */}
                    <div className="space-y-3 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#0B5D1E] block">Billing Details</span>
                      <ul className="space-y-1.5 text-xs">
                        <li>Phone: <strong>{ord.phone}</strong></li>
                        <li>Dispatch Address: <strong>{ord.address}</strong></li>
                        <li>Digital Ghana GPS: <strong className="text-emerald-700 font-mono">{ord.gps}</strong></li>
                        <li>Delivery Style: <span className="capitalize bg-white font-bold text-gray-600 px-2 py-0.5 rounded border border-gray-100">{ord.deliveryOption}</span></li>
                        <li>Channel: <span className="bg-white font-bold text-emerald-800 px-2 py-0.5 rounded border border-gray-100">{ord.paymentMethod}</span></li>
                      </ul>

                      <div className="pt-2 border-t border-gray-100 flex justify-between items-baseline font-mono">
                        <span className="text-[10px] text-gray-400">Paid Total:</span>
                        <span className="font-black text-[#0B5D1E] text-md">GHS {ord.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 4: REGISTERED CUSTOMERS DIRECTORY */}
      {activeTab === 'customers' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-3xs overflow-hidden animate-in fade-in" id="customers-tab-panel">
          <div className="p-5 border-b border-gray-100">
            <span className="font-heading font-extrabold text-lg text-gray-800">Customers Registry ({customers.length} buyers)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Registered Email</th>
                  <th className="p-4">Contact Phone</th>
                  <th className="p-4">Primary Address</th>
                  <th className="p-4">Ghana GPS Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 font-bold text-gray-900 flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#0B5D1E] flex items-center justify-center text-xs font-extrabold">
                        {cust.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span>{cust.name}</span>
                    </td>
                    <td className="p-4 font-mono text-xs">{cust.email}</td>
                    <td className="p-4">{cust.phone || <span className="text-gray-300">N/A</span>}</td>
                    <td className="p-4 max-w-xs overflow-hidden text-ellipsis">{cust.address || <span className="text-gray-300">N/A</span>}</td>
                    <td className="p-4 font-mono text-xs text-[#0B5D1E]">{cust.gps || <span className="text-gray-300">N/A</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRODUCT DIALOG BOX FORM (ADD / EDIT COMMODITY) */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative space-y-6">
            <button
              onClick={() => setShowProductForm(false)}
              className="absolute right-5 top-5 p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs uppercase font-extrabold tracking-widest text-[#0B5D1E] bg-emerald-50 px-3 py-1 rounded-full inline-block border border-emerald-100">
              Listing controls
            </span>

            <h2 className="text-2xl font-heading font-extrabold text-gray-900 mt-2">
              {editingProduct ? 'Modify Product Parameters' : 'Log Fresh Commodity'}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Early Harvest Ghana Yam"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#0B5D1E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Category *</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as any)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#0B5D1E]"
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Tubers">Tubers</option>
                    <option value="Grains">Grains</option>
                    <option value="Poultry">Poultry</option>
                    <option value="Livestock">Livestock</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Inventory Unit *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. kg, crate, tuber, bag"
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Unit Price (GHS) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Available Stock count *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={prodStock}
                    onChange={(e) => setProdStock(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Visual Product Photo URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo..."
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    className="flex-grow px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={handleSimulatedUpload}
                    className="px-3.5 bg-emerald-50 hover:bg-[#0B5D1E] text-[#0B5D1E] hover:text-white border border-emerald-200 rounded-xl flex items-center space-x-1 transition-colors cursor-pointer"
                    title="Generate high quality stock photo matching selected category options"
                  >
                    <Upload className="w-4 h-4" /> <span>Auto Image</span>
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 pt-0.5">Recommended: Tap Auto Image to assign high resolution stock assets matching chosen category instantly!</p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Detailed Description *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Freshly pulled crop specifics, weights, starchy ratio and preparation recommendations."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#0B5D1E] resize-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="featuredCheck"
                  checked={prodFeatured}
                  onChange={(e) => setProdFeatured(e.target.checked)}
                  className="w-4 h-4 text-[#0B5D1E] border-gray-300 rounded focus:ring-[#0B5D1E]"
                />
                <label htmlFor="featuredCheck" className="font-bold text-gray-700 select-none cursor-pointer">
                  Tag as Featured Highlight (Displays on HomePage dashboard slider)
                </label>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="w-1/2 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-1/2 py-3.5 bg-[#0B5D1E] text-white hover:bg-[#084516] font-bold rounded-xl transition-colors cursor-pointer shadow-md disabled:bg-gray-300"
                >
                  {editingProduct ? 'Commit Updates' : 'Lodge Fresh Cargo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

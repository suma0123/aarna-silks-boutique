import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { LotusLogo } from '../components/Ornaments.jsx';
import { useAdmin } from '../context/AdminContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiRequest, formatINR } from '../utils/api.js';

const ORDER_STATUSES = [
  'AWAITING_PAYMENT',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
];

const EMPTY_PRODUCT_FORM = {
  id: null,
  categoryId: '',
  name: '',
  sku: '',
  price: '',
  compareAtPrice: '',
  description: '',
  fabricDetails: '',
  weaveType: '',
  lengthDetails: '6.3 meters (including 0.8m unstitched blouse piece)',
  blousePiece: 'Included (Unstitched matching silk/woven blouse piece)',
  careInstructions: 'Dry clean only. Store wrapped in breathable muslin cloth.',
  colorsText: 'Deep Maroon, Antique Gold',
  stock: '10',
  isNewArrival: true,
  isFeatured: false,
  images: []
};

export function AdminDashboardPage() {
  const { admin, authLoading, logout } = useAdmin();
  const { refreshStorefront, showToast } = useStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState({
    whatsapp_number: '',
    store_email: '',
    store_phone: '',
    store_address: '',
    instagram_handle: '',
    shipping_fee: '0'
  });
  const [loadingData, setLoadingData] = useState(true);

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState('');

  // Quick inline edits map
  const [quickEdits, setQuickEdits] = useState({});

  // Category modal state
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    id: null,
    name: '',
    description: '',
    imageUrl: '/images/categories/silk-sarees.webp',
    displayOrder: 1
  });

  useEffect(() => {
    if (!authLoading && !admin) {
      navigate('/admin/login', { replace: true });
    }
  }, [authLoading, admin, navigate]);

  const loadAllAdminData = useCallback(async () => {
    if (!admin) return;
    setLoadingData(true);
    try {
      const [ov, prods, cats, ords, cfg] = await Promise.all([
        apiRequest('/api/admin/overview'),
        apiRequest('/api/admin/products'),
        apiRequest('/api/admin/categories'),
        apiRequest('/api/admin/orders'),
        apiRequest('/api/admin/settings')
      ]);
      setOverview(ov);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setSettings(cfg);

      const initialQuick = {};
      for (const p of prods) {
        initialQuick[p.id] = { price: String(p.price), stock: String(p.stock) };
      }
      setQuickEdits(initialQuick);
    } catch (err) {
      showToast(err.message || 'Failed to fetch admin data.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [admin, showToast]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  async function handleLogout() {
    await logout();
    navigate('/admin/login');
  }

  function openNewProductModal() {
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      categoryId: categories[0]?.id ? String(categories[0].id) : ''
    });
    setManualImageUrl('');
    setProductModalOpen(true);
  }

  function openEditProductModal(product) {
    setProductForm({
      id: product.id,
      categoryId: String(product.categoryId),
      name: product.name,
      sku: product.sku || '',
      price: String(product.price),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      description: product.description,
      fabricDetails: product.fabricDetails,
      weaveType: product.weaveType || '',
      lengthDetails: product.lengthDetails || '',
      blousePiece: product.blousePiece || '',
      careInstructions: product.careInstructions || '',
      colorsText: (product.availableColors || []).join(', '),
      stock: String(product.stock),
      isNewArrival: Boolean(product.isNewArrival),
      isFeatured: Boolean(product.isFeatured),
      images: product.images.map((img) => ({ url: img.url, alt: img.alt || product.name }))
    });
    setManualImageUrl('');
    setProductModalOpen(true);
  }

  async function handleFileUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));

    setUploadingImages(true);
    try {
      const res = await apiRequest('/api/admin/upload', {
        method: 'POST',
        body: formData
      });
      const newImages = res.urls.map((url) => ({
        url,
        alt: productForm.name || 'Saree product photograph'
      }));
      setProductForm((prev) => ({ ...prev, images: [...prev.images, ...newImages] }));
      showToast(`Uploaded ${newImages.length} saree photograph(s).`, 'success');
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  }

  function moveImage(index, delta) {
    setProductForm((prev) => {
      const imgs = [...prev.images];
      const target = index + delta;
      if (target < 0 || target >= imgs.length) return prev;
      [imgs[index], imgs[target]] = [imgs[target], imgs[index]];
      return { ...prev, images: imgs };
    });
  }

  function removeImage(index) {
    setProductForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  }

  function addManualImageUrl() {
    const clean = manualImageUrl.trim();
    if (!clean) return;
    setProductForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: clean, alt: prev.name || 'Saree photograph' }]
    }));
    setManualImageUrl('');
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    if (productForm.images.length === 0) {
      showToast('Please upload or attach at least one saree photograph.', 'error');
      return;
    }

    setSavingProduct(true);
    try {
      const colors = productForm.colorsText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const payload = {
        categoryId: Number(productForm.categoryId),
        name: productForm.name,
        sku: productForm.sku,
        price: Number(productForm.price),
        compareAtPrice: productForm.compareAtPrice ? Number(productForm.compareAtPrice) : null,
        description: productForm.description,
        fabricDetails: productForm.fabricDetails,
        weaveType: productForm.weaveType,
        lengthDetails: productForm.lengthDetails,
        blousePiece: productForm.blousePiece,
        careInstructions: productForm.careInstructions,
        availableColors: colors.length > 0 ? colors : ['Deep Maroon'],
        stock: Number(productForm.stock),
        isNewArrival: productForm.isNewArrival,
        isFeatured: productForm.isFeatured,
        images: productForm.images
      };

      if (productForm.id) {
        await apiRequest(`/api/admin/products/${productForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        showToast('Product updated cleanly.', 'success');
      } else {
        await apiRequest('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        showToast('New saree added to catalog.', 'success');
      }

      setProductModalOpen(false);
      await loadAllAdminData();
      await refreshStorefront();
    } catch (err) {
      showToast(err.message || 'Could not save product.', 'error');
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleQuickSave(productId) {
    const draft = quickEdits[productId];
    if (!draft) return;
    try {
      await apiRequest(`/api/admin/products/${productId}/quick`, {
        method: 'PATCH',
        body: JSON.stringify({
          price: Number(draft.price),
          stock: Number(draft.stock)
        })
      });
      showToast('Price & stock updated.', 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Failed quick update.', 'error');
    }
  }

  async function handleDeleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}" permanently from catalog?`)) return;
    try {
      await apiRequest(`/api/admin/products/${product.id}`, { method: 'DELETE' });
      showToast('Product deleted.', 'info');
      await loadAllAdminData();
      await refreshStorefront();
    } catch (err) {
      showToast(err.message || 'Delete failed.', 'error');
    }
  }

  async function handleSaveCategory(e) {
    e.preventDefault();
    try {
      if (categoryForm.id) {
        await apiRequest(`/api/admin/categories/${categoryForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(categoryForm)
        });
        showToast('Category updated.', 'success');
      } else {
        await apiRequest('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify(categoryForm)
        });
        showToast('Category created.', 'success');
      }
      setCategoryModalOpen(false);
      await loadAllAdminData();
      await refreshStorefront();
    } catch (err) {
      showToast(err.message || 'Category save failed.', 'error');
    }
  }

  async function handleDeleteCategory(cat) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await apiRequest(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
      showToast('Category deleted.', 'info');
      await loadAllAdminData();
      await refreshStorefront();
    } catch (err) {
      showToast(err.message || 'Could not delete category.', 'error');
    }
  }

  async function handleOrderStatusChange(orderId, orderStatus) {
    try {
      await apiRequest(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus })
      });
      showToast(`Order status updated to ${orderStatus}.`, 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message || 'Status update rejected.', 'error');
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      showToast('Store & WhatsApp settings saved.', 'success');
      await refreshStorefront();
    } catch (err) {
      showToast(err.message || 'Could not save settings.', 'error');
    }
  }

  if (authLoading || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF8EF] text-sm text-[#6E5644]">
        Verifying admin session...
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderKanban },
    { id: 'orders', label: 'Orders & Payments', icon: ShoppingCart },
    { id: 'settings', label: 'Store & WhatsApp', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#FFF8EF] text-[#26180F]">
      {/* Admin Top Header */}
      <header className="border-b border-[#E7D8C7] bg-[#72001F] text-[#FFF8EF]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LotusLogo variant="footer" className="h-9 w-9" />
            <div>
              <span className="font-serif text-lg font-semibold tracking-[0.12em]">
                AARNA SILKS ADMIN
              </span>
              <p className="text-[11px] text-[#E9D3B0]">
                Signed in as {admin.name} ({admin.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-lg border border-[#E9D3B0]/40 px-3.5 py-2 text-xs font-medium uppercase tracking-wider text-[#FFF8EF] transition-colors hover:bg-[#570017]"
            >
              View Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#A66A27] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFF8EF] transition-colors hover:bg-[#8E571D]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="border-b border-[#E7D8C7] bg-[#FFFDF8]">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? 'bg-[#72001F] text-[#FFF8EF]'
                    : 'text-[#6E5644] hover:bg-[#F3E6D6] hover:text-[#26180F]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loadingData && !overview ? (
          <div className="py-12 text-center text-sm text-[#6E5644]">Loading boutique metrics...</div>
        ) : null}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6E5644]">
                  <span>Verified Prepaid Revenue</span>
                  <IndianRupee className="h-4 w-4 text-[#A66A27]" />
                </div>
                <p className="price-serif mt-2 text-3xl font-semibold text-[#72001F]">
                  {formatINR(overview.stats.totalRevenue)}
                </p>
                <p className="mt-1 text-xs text-[#6E5644]">
                  {overview.stats.paidOrders} paid order(s)
                </p>
              </div>

              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6E5644]">
                  <span>Total Orders</span>
                  <ShoppingCart className="h-4 w-4 text-[#A66A27]" />
                </div>
                <p className="price-serif mt-2 text-3xl font-semibold text-[#26180F]">
                  {overview.stats.totalOrders}
                </p>
                <p className="mt-1 text-xs text-[#6E5644]">
                  {overview.stats.pendingOrders} pending • {overview.stats.failedOrders} failed
                </p>
              </div>

              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6E5644]">
                  <span>Catalog Sarees</span>
                  <Package className="h-4 w-4 text-[#A66A27]" />
                </div>
                <p className="price-serif mt-2 text-3xl font-semibold text-[#26180F]">
                  {overview.stats.totalProducts}
                </p>
                <p className="mt-1 text-xs text-[#6E5644]">
                  Across {overview.stats.totalCategories} categories
                </p>
              </div>

              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#6E5644]">
                  <span>Stock Alerts</span>
                  <AlertTriangle className="h-4 w-4 text-[#72001F]" />
                </div>
                <p className="price-serif mt-2 text-3xl font-semibold text-[#72001F]">
                  {overview.stats.lowStockProducts}
                </p>
                <p className="mt-1 text-xs text-[#6E5644]">
                  {overview.stats.outOfStockProducts} out of stock
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold uppercase tracking-wider text-[#72001F] hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                {overview.recentOrders.length === 0 ? (
                  <p className="mt-4 text-sm text-[#6E5644]">
                    No customer orders placed yet.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#E7D8C7]">
                    {overview.recentOrders.map((ord) => (
                      <li key={ord.id} className="flex items-center justify-between py-3 text-sm">
                        <div>
                          <p className="font-semibold text-[#26180F]">{ord.orderNumber}</p>
                          <p className="text-xs text-[#6E5644]">{ord.customerName}</p>
                        </div>
                        <div className="text-right">
                          <p className="price-serif font-semibold text-[#72001F]">
                            {formatINR(ord.totalAmount)}
                          </p>
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              ord.paymentStatus === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.paymentStatus === 'FAILED'
                                ? 'bg-rose-100 text-[#72001F]'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {ord.paymentStatus}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold">Low Stock Sarees</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="text-xs font-semibold uppercase tracking-wider text-[#72001F] hover:underline"
                  >
                    Manage Inventory
                  </button>
                </div>
                {overview.lowStockItems.length === 0 ? (
                  <p className="mt-4 text-sm text-[#6E5644]">All sarees are comfortably stocked.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#E7D8C7]">
                    {overview.lowStockItems.map((p) => (
                      <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.primaryImage}
                            alt={p.name}
                            className="h-10 w-8 rounded object-cover"
                          />
                          <div>
                            <p className="font-medium text-[#26180F]">{p.name}</p>
                            <p className="text-xs text-[#6E5644]">{p.categoryName}</p>
                          </div>
                        </div>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                          {p.stock} left
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#26180F]">
                  Saree Catalog & Inventory ({products.length})
                </h1>
                <p className="text-xs text-[#6E5644]">
                  Add sarees, upload multiple photographs, update prices, or adjust stock levels.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewProductModal}
                className="inline-flex items-center gap-2 rounded-lg bg-[#72001F] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFF8EF] transition-colors hover:bg-[#570017]"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Saree</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] shadow-sm">
              <table className="min-w-full divide-y divide-[#E7D8C7] text-left text-sm">
                <thead className="bg-[#FDF5EA] text-xs uppercase tracking-wider text-[#6E5644]">
                  <tr>
                    <th className="px-4 py-3.5">Saree</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price (₹)</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Photos</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7D8C7]/70">
                  {products.map((product) => {
                    const draft = quickEdits[product.id] || {
                      price: String(product.price),
                      stock: String(product.stock)
                    };
                    return (
                      <tr key={product.id} className="hover:bg-[#FFF8EF]/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.primaryImage}
                              alt={product.name}
                              className="h-14 w-11 shrink-0 rounded-md border border-[#E7D8C7] object-cover object-top"
                            />
                            <div>
                              <p className="font-serif font-medium text-[#26180F]">
                                {product.name}
                              </p>
                              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#6E5644]">
                                <span>{product.sku}</span>
                                {product.isNewArrival && (
                                  <span className="rounded bg-[#72001F]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#72001F]">
                                    New Arrival
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#6E5644]">{product.categoryName}</td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="1"
                            value={draft.price}
                            onChange={(e) =>
                              setQuickEdits((q) => ({
                                ...q,
                                [product.id]: { ...draft, price: e.target.value }
                              }))
                            }
                            className="w-24 rounded border border-[#E7D8C7] bg-[#FFF8EF] px-2.5 py-1.5 text-xs font-semibold text-[#72001F]"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            value={draft.stock}
                            onChange={(e) =>
                              setQuickEdits((q) => ({
                                ...q,
                                [product.id]: { ...draft, stock: e.target.value }
                              }))
                            }
                            className="w-20 rounded border border-[#E7D8C7] bg-[#FFF8EF] px-2.5 py-1.5 text-xs font-semibold text-[#26180F]"
                          />
                        </td>
                        <td className="px-4 py-3 text-xs text-[#6E5644]">
                          {product.images?.length || 0} photo(s)
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleQuickSave(product.id)}
                              className="rounded border border-[#A66A27] px-2.5 py-1 text-xs font-medium text-[#A66A27] hover:bg-[#A66A27] hover:text-white"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditProductModal(product)}
                              aria-label={`Edit ${product.name}`}
                              className="rounded border border-[#E7D8C7] p-1.5 text-[#26180F] hover:border-[#72001F] hover:text-[#72001F]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product)}
                              aria-label={`Delete ${product.name}`}
                              className="rounded border border-[#E7D8C7] p-1.5 text-[#72001F] hover:bg-[#72001F] hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#26180F]">
                  Saree Categories ({categories.length})
                </h1>
                <p className="text-xs text-[#6E5644]">
                  Manage homepage category cards and collection groupings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCategoryForm({
                    id: null,
                    name: '',
                    description: '',
                    imageUrl: '/images/categories/silk-sarees.webp',
                    displayOrder: categories.length + 1
                  });
                  setCategoryModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#72001F] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFF8EF]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="overflow-hidden rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] shadow-sm"
                >
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="aspect-[4/3] w-full object-cover object-top"
                  />
                  <div className="p-4">
                    <h3 className="font-serif text-lg font-semibold text-[#26180F]">{cat.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#6E5644]">{cat.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#E7D8C7] pt-3 text-xs">
                      <span className="font-medium text-[#A66A27]">
                        {cat.productCount} saree(s)
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryForm({
                              id: cat.id,
                              name: cat.name,
                              description: cat.description,
                              imageUrl: cat.imageUrl,
                              displayOrder: cat.displayOrder
                            });
                            setCategoryModalOpen(true);
                          }}
                          className="rounded border border-[#E7D8C7] p-1.5 text-[#26180F] hover:border-[#72001F]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="rounded border border-[#E7D8C7] p-1.5 text-[#72001F] hover:bg-[#72001F] hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS & PAYMENT STATUS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#26180F]">
                Prepaid Orders & Payment Verification ({orders.length})
              </h1>
              <p className="text-xs text-[#6E5644]">
                Track customer orders, Razorpay payment IDs, server HMAC verification status, and
                dispatch states.
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-12 text-center text-sm text-[#6E5644]">
                No orders have been placed yet. Complete a test prepaid checkout to inspect order
                verification logs here.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7D8C7] pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-serif text-lg font-semibold text-[#26180F]">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${
                              order.paymentStatus === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.paymentStatus === 'FAILED'
                                ? 'bg-rose-100 text-[#72001F]'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {order.paymentStatus}
                            {order.signatureVerified ? ' • VERIFIED' : ''}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#6E5644]">
                          {order.customerName} • {order.customerPhone} • {order.customerEmail}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6E5644]">
                          Ship to: {order.shippingAddress}, {order.city}, {order.state} –{' '}
                          {order.pincode}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="price-serif text-xl font-semibold text-[#72001F]">
                          {formatINR(order.totalAmount)}
                        </span>
                        <select
                          value={order.orderStatus}
                          onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                          className="rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3 py-1.5 text-xs font-semibold text-[#26180F]"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E5644]">
                      <div>
                        Items:{' '}
                        <span className="font-medium text-[#26180F]">
                          {order.items
                            .map((i) => `${i.productName} (${i.selectedColor}) × ${i.quantity}`)
                            .join(', ')}
                        </span>
                      </div>
                      <div className="font-mono text-[11px]">
                        RP Order: {order.razorpayOrderId || '—'} | RP Pay:{' '}
                        {order.razorpayPaymentId || '—'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STORE & WHATSAPP SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-sm sm:p-8">
            <h1 className="font-serif text-2xl font-semibold text-[#26180F]">
              Boutique & WhatsApp Configuration
            </h1>
            <p className="mt-1 text-xs text-[#6E5644]">
              Configure the live business WhatsApp number used for floating enquiry buttons and
              product enquiry links.
            </p>

            <form onSubmit={handleSaveSettings} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                  Business WhatsApp Number (with Country Code, digits only)
                </label>
                <input
                  type="text"
                  required
                  value={settings.whatsapp_number || ''}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, whatsapp_number: e.target.value }))
                  }
                  placeholder="919876543210"
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Boutique Email
                  </label>
                  <input
                    type="email"
                    required
                    value={settings.store_email || ''}
                    onChange={(e) => setSettings((s) => ({ ...s, store_email: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Boutique Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.store_phone || ''}
                    onChange={(e) => setSettings((s) => ({ ...s, store_phone: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                  Boutique Address
                </label>
                <input
                  type="text"
                  required
                  value={settings.store_address || ''}
                  onChange={(e) => setSettings((s) => ({ ...s, store_address: e.target.value }))}
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Instagram Handle
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.instagram_handle || ''}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, instagram_handle: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Prepaid Shipping Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.shipping_fee ?? '0'}
                    onChange={(e) => setSettings((s) => ({ ...s, shipping_fee: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#72001F] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#FFF8EF] hover:bg-[#570017]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Save Boutique Settings</span>
              </button>
            </form>
          </div>
        )}
      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18080B]/70 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7D8C7] pb-4">
              <h2 className="font-serif text-2xl font-semibold text-[#26180F]">
                {productForm.id ? 'Edit Saree Product' : 'Add New Saree'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-full p-1.5 hover:bg-[#F3E6D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Category *
                  </label>
                  <select
                    required
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm((f) => ({ ...f, categoryId: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    MRP (Optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={productForm.compareAtPrice}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, compareAtPrice: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Stock *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.stock}
                    onChange={(e) => setProductForm((f) => ({ ...f, stock: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm((f) => ({ ...f, sku: e.target.value }))}
                    placeholder="ARN-SLK-009"
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Fabric Details *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.fabricDetails}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, fabricDetails: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Available Colours (Comma-Separated)
                  </label>
                  <input
                    type="text"
                    value={productForm.colorsText}
                    onChange={(e) => setProductForm((f) => ({ ...f, colorsText: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Weave Type
                  </label>
                  <input
                    type="text"
                    value={productForm.weaveType}
                    onChange={(e) => setProductForm((f) => ({ ...f, weaveType: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Blouse Piece
                  </label>
                  <input
                    type="text"
                    value={productForm.blousePiece}
                    onChange={(e) => setProductForm((f) => ({ ...f, blousePiece: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, isNewArrival: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-[#72001F] text-[#72001F]"
                  />
                  <span>Show in New Arrivals</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, isFeatured: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-[#72001F] text-[#72001F]"
                  />
                  <span>Featured Saree</span>
                </label>
              </div>

              {/* Multi-Photograph Upload Section */}
              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFF8EF] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#26180F]">
                      Product Photographs ({productForm.images.length})
                    </p>
                    <p className="text-[11px] text-[#6E5644]">
                      Upload multiple JPG/PNG/WEBP saree photographs. First photo is primary.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#72001F] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFF8EF] hover:bg-[#570017]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingImages ? 'Uploading...' : 'Upload Photos'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Add existing URL option */}
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="Or paste an existing image path e.g. /images/products/kanchipuram-main.webp"
                    className="flex-1 rounded-lg border border-[#E7D8C7] bg-[#FFFDF8] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addManualImageUrl}
                    className="rounded-lg border border-[#A66A27] px-3 py-1.5 text-xs font-medium text-[#A66A27] hover:bg-[#A66A27] hover:text-white"
                  >
                    Add URL
                  </button>
                </div>

                {productForm.images.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {productForm.images.map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className="relative overflow-hidden rounded-lg border border-[#E7D8C7] bg-[#FFFDF8]"
                      >
                        <img
                          src={img.url}
                          alt={img.alt}
                          className="aspect-[3/4] w-full object-cover object-top"
                        />
                        {idx === 0 && (
                          <span className="absolute left-1.5 top-1.5 rounded bg-[#72001F] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[#FFF8EF]">
                            Primary
                          </span>
                        )}
                        <div className="flex items-center justify-between bg-[#FFFDF8] px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => moveImage(idx, -1)}
                            disabled={idx === 0}
                            className="p-0.5 text-[#6E5644] disabled:opacity-30"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="p-0.5 text-[#72001F]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(idx, 1)}
                            disabled={idx === productForm.images.length - 1}
                            className="p-0.5 text-[#6E5644] disabled:opacity-30"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E7D8C7] pt-4">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-lg border border-[#E7D8C7] px-5 py-2.5 text-xs font-medium uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-lg bg-[#72001F] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFF8EF] hover:bg-[#570017]"
                >
                  {savingProduct ? 'Saving...' : 'Save Saree'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT CATEGORY MODAL */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18080B]/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7D8C7] pb-3">
              <h2 className="font-serif text-xl font-semibold text-[#26180F]">
                {categoryForm.id ? 'Edit Category' : 'New Saree Category'}
              </h2>
              <button type="button" onClick={() => setCategoryModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm((c) => ({ ...c, name: e.target.value }))}
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm((c) => ({ ...c, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                  Cover Image Path / URL
                </label>
                <input
                  type="text"
                  value={categoryForm.imageUrl}
                  onChange={(e) => setCategoryForm((c) => ({ ...c, imageUrl: e.target.value }))}
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                  Display Order
                </label>
                <input
                  type="number"
                  min="0"
                  value={categoryForm.displayOrder}
                  onChange={(e) =>
                    setCategoryForm((c) => ({ ...c, displayOrder: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="rounded-lg border border-[#E7D8C7] px-4 py-2 text-xs font-medium uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#72001F] px-5 py-2 text-xs font-semibold uppercase text-[#FFF8EF]"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { 
  Package, Plus, UploadCloud, FileSpreadsheet, Download, Trash2, 
  Edit3, Search, AlertCircle, CheckCircle2, Loader2, Image as ImageIcon, 
  RefreshCw, X, FolderTree, Truck, Eye, ShoppingCart, MapPin, Clock, DollarSign
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products'); // 'products', 'add', 'bulk', 'orders'
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Orders Management State
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [orderAnalytics, setOrderAnalytics] = useState({ totalRevenue: 0, totalOrders: 0, processingCount: 0, deliveredCount: 0 });

  // Add Product Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    stock: '',
    category: 'Electronics',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  const [updating, setUpdating] = useState(false);

  // Bulk Import State
  const [excelFile, setExcelFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/products?limit=100`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (categoryFilter !== 'all') url += `&category=${encodeURIComponent(categoryFilter)}`;
      
      const res = await axios.get(url);
      setProducts(res.data.data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      let url = `${API_URL}/orders?limit=100`;
      if (orderSearch) url += `&search=${encodeURIComponent(orderSearch)}`;
      if (orderStatusFilter !== 'all') url += `&status=${encodeURIComponent(orderStatusFilter)}`;

      const res = await axios.get(url);
      setOrders(res.data.data);
      if (res.data.analytics) {
        setOrderAnalytics(res.data.analytics);
      }
    } catch (error) {
      toast.error('Failed to load customer orders');
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, [search, categoryFilter, orderSearch, orderStatusFilter]);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const toastId = toast.loading(`Updating order to ${newStatus}...`);
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order status updated to ${newStatus}`, { id: toastId });
      fetchOrders();
      if (selectedOrderDetails && selectedOrderDetails._id === orderId) {
        setSelectedOrderDetails(prev => ({ ...prev, orderStatus: newStatus }));
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update order status', { id: toastId });
    }
  };

  // Image Selection Handler
  const handleImageChange = (e, isEdit = false) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload a valid image file (PNG/JPG/WEBP)');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size must be less than 10MB');
        return;
      }

      if (isEdit) {
        setEditImageFile(file);
        setEditImagePreview(URL.createObjectURL(file));
      } else {
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
      }
    }
  };

  // Create Product Submit
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('stock', formData.stock || 0);
    data.append('category', formData.category);
    if (imageFile) {
      data.append('image', imageFile);
    }

    try {
      await axios.post(`${API_URL}/products`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Product created successfully with image stored!');
      setFormData({ title: '', description: '', price: '', stock: '', category: 'Electronics' });
      setImageFile(null);
      setImagePreview(null);
      setActiveTab('products');
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (product) => {
    setEditingProduct(product);
    setEditFormData({
      title: product.title,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category,
      image: product.image || ''
    });
    setEditImageFile(null);
    setEditImagePreview(product.image || null);
  };

  // Update Product Submit
  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setUpdating(true);
    const data = new FormData();
    data.append('title', editFormData.title);
    data.append('description', editFormData.description);
    data.append('price', editFormData.price);
    data.append('stock', editFormData.stock);
    data.append('category', editFormData.category);
    if (editImageFile) {
      data.append('image', editImageFile);
    }

    try {
      await axios.put(`${API_URL}/products/${editingProduct._id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Product updated successfully!');
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update product');
    } finally {
      setUpdating(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await axios.delete(`${API_URL}/products/${id}`);
      toast.success('Product deleted successfully');
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete product');
    }
  };

  // Bulk Excel Import Handler
  const handleBulkImport = async (e) => {
    e.preventDefault();
    if (!excelFile) {
      toast.error('Please select an Excel (.xlsx, .xls) or CSV file');
      return;
    }

    setImporting(true);
    setImportResult(null);
    const data = new FormData();
    data.append('file', excelFile);

    try {
      const res = await axios.post(`${API_URL}/products/bulk-import`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImportResult(res.data);
      toast.success(`Successfully imported ${res.data.importedCount} products!`);
      setExcelFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to import spreadsheet');
    } finally {
      setImporting(false);
    }
  };

  // Download Sample Template
  const downloadSampleTemplate = () => {
    window.open(`${API_URL}/products/sample-template`, '_blank');
  };

  // Inventory stats
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.price * (p.stock || 0)), 0);
  const lowStockCount = products.filter(p => (p.stock || 0) < 5).length;

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <span className="badge bg-primary/20 text-accent-primary border border-primary/30">Admin Control</span>
            <h1 className="text-3xl font-bold">Store & Inventory <span className="text-gradient">Manager</span></h1>
          </div>
          <p className="text-muted mt-1">Manage catalog, perform bulk spreadsheet uploads, and monitor inventory.</p>
        </div>

        <div className="flex gap-3">
          <Link to="/files" className="btn btn-outline flex items-center gap-2">
            <FolderTree size={18} /> File Vault
          </Link>
          <button
            onClick={() => setActiveTab('add')}
            className={`btn ${activeTab === 'add' ? 'btn-primary' : 'btn-outline'} flex items-center gap-2`}
          >
            <Plus size={18} /> Add Product
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-panel card flex items-center gap-4">
          <div className="p-3 bg-primary/10 text-accent-primary rounded-xl border border-primary/20">
            <Package size={28} />
          </div>
          <div>
            <div className="text-sm text-muted">Total Products</div>
            <div className="text-2xl font-bold">{products.length}</div>
          </div>
        </div>

        <div className="glass-panel card flex items-center gap-4">
          <div className="p-3 bg-success/10 text-success rounded-xl border border-success/20">
            <CheckCircle2 size={28} />
          </div>
          <div>
            <div className="text-sm text-muted">Inventory Valuation</div>
            <div className="text-2xl font-bold">₹{totalInventoryValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
          </div>
        </div>

        <div className="glass-panel card flex items-center gap-4">
          <div className="p-3 bg-warning/10 text-warning rounded-xl border border-warning/20">
            <AlertCircle size={28} />
          </div>
          <div>
            <div className="text-sm text-muted">Low Stock Alerts (&lt;5)</div>
            <div className="text-2xl font-bold text-warning">{lowStockCount}</div>
          </div>
        </div>

        <div className="glass-panel card flex items-center gap-4">
          <div className="p-3 bg-info/10 text-info rounded-xl border border-info/20">
            <FileSpreadsheet size={28} />
          </div>
          <div>
            <div className="text-sm text-muted">Bulk Import Engine</div>
            <div className="text-sm font-semibold text-accent-primary mt-1">Excel & CSV Ready</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white/5 rounded-xl border border-white/10 w-fit mb-8">
        <button 
          onClick={() => setActiveTab('products')} 
          className={`nav-tab ${activeTab === 'products' ? 'active' : ''}`}
        >
          Catalog Products ({products.length})
        </button>
        <button 
          onClick={() => { setActiveTab('orders'); fetchOrders(); }} 
          className={`nav-tab ${activeTab === 'orders' ? 'active' : ''} flex items-center gap-1.5`}
        >
          <Truck size={15} /> Customer Orders ({orders.length})
        </button>
        <button 
          onClick={() => setActiveTab('add')} 
          className={`nav-tab ${activeTab === 'add' ? 'active' : ''}`}
        >
          Add Single Product
        </button>
        <button 
          onClick={() => setActiveTab('bulk')} 
          className={`nav-tab ${activeTab === 'bulk' ? 'active' : ''}`}
        >
          Bulk Excel / CSV Import
        </button>
      </div>

      {/* TAB 1: PRODUCTS LIST */}
      {activeTab === 'products' && (
        <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
          {/* Controls Bar */}
          <div className="p-4 border-b border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="search-wrapper w-full md:w-80">
              <Search size={18} className="text-muted" />
              <input
                type="text"
                placeholder="Search products by name/category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')} className="text-muted hover:text-white">
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <select
                className="input-field select-field py-2"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Computers">Computers</option>
                <option value="Furniture">Furniture</option>
                <option value="Fitness">Fitness</option>
                <option value="Accessories">Accessories</option>
              </select>

              <button
                onClick={fetchProducts}
                className="btn btn-outline p-2"
                title="Refresh products"
              >
                <RefreshCw size={18} className={loading ? 'spinner' : ''} />
              </button>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="py-20 text-center">
              <Loader2 className="spinner mx-auto mb-2" size={32} />
              <p className="text-muted">Loading inventory...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center text-muted">
              <Package size={40} className="mx-auto mb-3 opacity-40" />
              <p className="font-medium">No products found matching the criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                            {product.image ? (
                              <img
                                src={product.image.startsWith('/') ? `http://localhost:5000${product.image}` : product.image}
                                alt={product.title}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100'; }}
                              />
                            ) : (
                              <ImageIcon size={20} className="text-muted" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-white line-clamp-1">{product.title}</div>
                            <div className="text-xs text-muted line-clamp-1">{product.description}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-white/5 border-white/10 text-muted">{product.category}</span>
                      </td>
                      <td className="font-bold text-white">
                        ₹{Number(product.price).toFixed(2)}
                      </td>
                      <td>
                        <span className={`font-semibold ${product.stock < 5 ? 'text-danger' : 'text-white'}`}>
                          {product.stock} units
                        </span>
                      </td>
                      <td>
                        {product.stock > 0 ? (
                          <span className="badge badge-done">In Stock</span>
                        ) : (
                          <span className="badge badge-high">Out of Stock</span>
                        )}
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(product)}
                            className="btn-icon text-muted hover:text-accent-primary"
                            title="Edit Product"
                          >
                            <Edit3 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product._id)}
                            className="btn-icon text-muted hover:text-danger"
                            title="Delete Product"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ADD PRODUCT */}
      {activeTab === 'add' && (
        <div className="glass-panel card max-w-3xl mx-auto p-8 rounded-2xl border border-white/10">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
            <div className="p-2.5 bg-primary/20 text-accent-primary rounded-lg">
              <Plus size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Add New Product</h2>
              <p className="text-sm text-muted">Fill in the details and upload product imagery.</p>
            </div>
          </div>

          <form onSubmit={handleCreateProduct} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="input-label mb-2 block">Product Title *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Wireless Pro Earbuds"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="input-label mb-2 block">Category *</label>
                <select
                  className="input-field select-field"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Computers">Computers</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="input-label mb-2 block">Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="input-field"
                  placeholder="99.99"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="input-label mb-2 block">Stock Inventory Quantity *</label>
                <input
                  type="number"
                  min="0"
                  className="input-field"
                  placeholder="50"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="input-label mb-2 block">Description *</label>
              <textarea
                rows="3"
                className="input-field"
                placeholder="Detailed specs, materials, features, and warranty details..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              ></textarea>
            </div>

            {/* Product Image Upload Section */}
            <div>
              <label className="input-label mb-2 block">Product Image (Saved locally in user folder)</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="md:col-span-2">
                  <label className="dropzone block">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageChange(e, false)}
                    />
                    <UploadCloud size={36} className="mx-auto text-accent-primary mb-2" />
                    <span className="font-semibold block text-sm">Click or Drag & Drop Product Image</span>
                    <span className="text-xs text-muted block mt-1">PNG, JPG, WEBP up to 10MB</span>
                  </label>
                </div>

                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-white/20 h-36 bg-black/40 flex items-center justify-center">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => { setImageFile(null); setImagePreview(null); }}
                      className="btn-icon absolute top-2 right-2 bg-black/70 text-danger p-1"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/10 h-36 flex flex-col items-center justify-center text-muted">
                    <ImageIcon size={28} className="opacity-40 mb-1" />
                    <span className="text-xs">No image selected</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary min-w-36 flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="spinner" size={18} /> : <><Plus size={18} /> Create Product</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: BULK EXCEL IMPORT */}
      {activeTab === 'bulk' && (
        <div className="glass-panel card max-w-3xl mx-auto p-8 rounded-2xl border border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-success/20 text-success rounded-xl">
                <FileSpreadsheet size={28} />
              </div>
              <div>
                <h2 className="text-xl font-bold">Bulk Product Spreadsheet Import</h2>
                <p className="text-sm text-muted">Upload an Excel (.xlsx, .xls) or CSV file with product rows.</p>
              </div>
            </div>

            <button
              onClick={downloadSampleTemplate}
              className="btn btn-outline flex items-center gap-2 text-sm"
              title="Download standard template"
            >
              <Download size={16} /> Download Sample Template (.xlsx)
            </button>
          </div>

          {/* Guide Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <div className="text-accent-primary font-bold text-sm mb-1">Step 1</div>
              <div className="text-xs text-muted">Download the sample template containing headers: title, price, stock, category, description, image.</div>
            </div>
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <div className="text-accent-primary font-bold text-sm mb-1">Step 2</div>
              <div className="text-xs text-muted">Populate all product rows in your favorite spreadsheet software (Excel, Google Sheets, LibreOffice).</div>
            </div>
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <div className="text-accent-primary font-bold text-sm mb-1">Step 3</div>
              <div className="text-xs text-muted">Drag & drop the file below and click 'Import Products' for instant bulk insertion.</div>
            </div>
          </div>

          <form onSubmit={handleBulkImport} className="space-y-6">
            <label className="dropzone block">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                className="hidden"
                onChange={(e) => setExcelFile(e.target.files[0])}
              />
              <FileSpreadsheet size={44} className="mx-auto text-success mb-3" />
              <span className="font-semibold block text-base">
                {excelFile ? excelFile.name : 'Choose or Drag & Drop Excel / CSV Spreadsheet'}
              </span>
              <span className="text-xs text-muted block mt-1">
                {excelFile ? `${(excelFile.size / 1024).toFixed(1)} KB selected` : 'Supports .xlsx, .xls, and .csv files'}
              </span>
            </label>

            <div className="flex justify-end gap-3">
              <button
                type="submit"
                disabled={importing || !excelFile}
                className="btn btn-primary min-w-40 flex items-center justify-center gap-2"
              >
                {importing ? <Loader2 className="spinner" size={18} /> : <><UploadCloud size={18} /> Import Products</>}
              </button>
            </div>
          </form>

          {/* Import Results Banner */}
          {importResult && (
            <div className="mt-8 p-6 bg-white/5 rounded-xl border border-white/10">
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-success">
                <CheckCircle2 size={20} /> Import Results Summary
              </h3>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-white/5 rounded-lg">
                  <div className="text-xs text-muted">Total Rows Processed</div>
                  <div className="text-xl font-bold">{importResult.totalRows}</div>
                </div>
                <div className="p-3 bg-success/10 text-success rounded-lg border border-success/20">
                  <div className="text-xs">Successfully Imported</div>
                  <div className="text-xl font-bold">{importResult.importedCount}</div>
                </div>
                <div className="p-3 bg-warning/10 text-warning rounded-lg border border-warning/20">
                  <div className="text-xs">Errors / Skipped</div>
                  <div className="text-xl font-bold">{importResult.errorsCount}</div>
                </div>
              </div>

              {importResult.errors && importResult.errors.length > 0 && (
                <div className="mt-3 p-3 bg-danger/10 text-danger rounded-lg text-xs">
                  <div className="font-semibold mb-1">Warnings:</div>
                  <ul className="list-disc list-inside space-y-1">
                    {importResult.errors.map((err, i) => (
                      <li key={i}>Row {err.row}: {err.error} ({err.title || 'Untitled'})</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CUSTOMER ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {/* Order Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel card p-4 flex items-center gap-3">
              <div className="p-3 bg-primary/20 text-accent-primary rounded-xl">
                <DollarSign size={22} />
              </div>
              <div>
                <div className="text-xs text-muted">Total Revenue</div>
                <div className="text-xl font-bold text-gradient">₹{orderAnalytics.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
              </div>
            </div>

            <div className="glass-panel card p-4 flex items-center gap-3">
              <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl">
                <Package size={22} />
              </div>
              <div>
                <div className="text-xs text-muted">Total Orders</div>
                <div className="text-xl font-bold">{orderAnalytics.totalOrders || orders.length}</div>
              </div>
            </div>

            <div className="glass-panel card p-4 flex items-center gap-3">
              <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl">
                <Clock size={22} />
              </div>
              <div>
                <div className="text-xs text-muted">Processing / In Transit</div>
                <div className="text-xl font-bold text-amber-400">{orderAnalytics.processingCount}</div>
              </div>
            </div>

            <div className="glass-panel card p-4 flex items-center gap-3">
              <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <div className="text-xs text-muted">Delivered Successfully</div>
                <div className="text-xl font-bold text-emerald-400">{orderAnalytics.deliveredCount}</div>
              </div>
            </div>
          </div>

          {/* Orders Data Table */}
          <div className="glass-panel rounded-2xl overflow-hidden border border-white/10 shadow-lg">
            {/* Filter and Search Controls */}
            <div className="p-4 border-b border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="search-wrapper w-full md:w-80 text-xs">
                <Search size={16} className="text-muted" />
                <input 
                  type="text" 
                  placeholder="Search by Order #, Customer, City..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
                {orderSearch && (
                  <button onClick={() => setOrderSearch('')} className="text-muted hover:text-white">
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <select 
                  className="input-field select-field py-2 text-xs"
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                >
                  <option value="all">All Order Statuses</option>
                  <option value="Processing">Processing</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <button onClick={fetchOrders} className="btn btn-outline p-2" title="Refresh Orders">
                  <RefreshCw size={16} className={ordersLoading ? 'spinner' : ''} />
                </button>
              </div>
            </div>

            {/* Table Content */}
            {ordersLoading ? (
              <div className="py-20 text-center">
                <Loader2 className="spinner mx-auto mb-2" size={32} />
                <p className="text-muted text-xs">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="py-16 text-center text-muted">
                <Truck size={40} className="mx-auto mb-3 opacity-40" />
                <p className="font-semibold text-sm">No customer orders found.</p>
                <p className="text-xs">When users place orders, they will appear here in real-time.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer & Destination</th>
                      <th>Items Purchased</th>
                      <th>Total Amount</th>
                      <th>Payment Status</th>
                      <th>Live Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td>
                          <div className="font-bold text-xs text-accent-primary">{order.orderNumber}</div>
                          <div className="text-[10px] text-muted">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td>
                          <div className="font-bold text-xs">{order.shippingAddress.fullName}</div>
                          <div className="text-[11px] text-muted flex items-center gap-1">
                            <MapPin size={11} /> {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                          </div>
                          <div className="text-[10px] text-muted">📞 {order.shippingAddress.phone}</div>
                        </td>
                        <td>
                          <div className="text-xs font-semibold">{order.items.length} Product(s)</div>
                          <div className="text-[11px] text-muted truncate max-w-[180px]">
                            {order.items.map(i => `${i.quantity}x ${i.title}`).join(', ')}
                          </div>
                        </td>
                        <td>
                          <span className="font-extrabold text-gradient text-sm">
                            ₹{Number(order.totalAmount).toFixed(2)}
                          </span>
                          {order.discount > 0 && (
                            <div className="text-[10px] text-emerald-400">Coupon applied (-₹{order.discount.toFixed(2)})</div>
                          )}
                        </td>
                        <td>
                          <span className="badge bg-emerald-500/20 text-emerald-400 text-[10px] border border-emerald-500/30 flex items-center gap-1 w-fit">
                            <CheckCircle2 size={11} /> Paid via {order.paymentMethod}
                          </span>
                        </td>
                        <td>
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                            className="input-field select-field py-1 px-2 text-xs font-bold w-36"
                          >
                            <option value="Processing">Processing</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="text-right">
                          <button
                            onClick={() => setSelectedOrderDetails(order)}
                            className="btn btn-outline py-1.5 px-3 text-xs font-semibold flex items-center gap-1.5 ml-auto"
                            title="Inspect Order"
                          >
                            <Eye size={13} /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* INSPECT ORDER DETAILS MODAL */}
      {selectedOrderDetails && (
        <div className="modal-overlay" onClick={() => setSelectedOrderDetails(null)}>
          <div className="modal-content glass-panel card p-6 rounded-3xl border border-white/20 max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-white/10">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Package size={18} className="text-accent-primary" /> Order {selectedOrderDetails.orderNumber}
                </h3>
                <span className="text-xs text-muted">Customer Order Breakdown</span>
              </div>
              <button onClick={() => setSelectedOrderDetails(null)} className="btn-icon text-muted">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 custom-scrollbar text-xs">
              {/* Shipping Address */}
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <div className="font-bold text-sm text-primary mb-1">Shipping Address</div>
                <div className="text-muted space-y-0.5">
                  <div><strong>Name:</strong> {selectedOrderDetails.shippingAddress.fullName}</div>
                  <div><strong>Phone:</strong> {selectedOrderDetails.shippingAddress.phone}</div>
                  <div><strong>Address:</strong> {selectedOrderDetails.shippingAddress.addressLine}, {selectedOrderDetails.shippingAddress.city}, {selectedOrderDetails.shippingAddress.state} - {selectedOrderDetails.shippingAddress.postalCode}</div>
                </div>
              </div>

              {/* Items */}
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <div className="font-bold text-sm text-primary mb-2">Purchased Items ({selectedOrderDetails.items.length})</div>
                <div className="space-y-2">
                  {selectedOrderDetails.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 border-b border-white/5 pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg bg-black/40 overflow-hidden shrink-0 border border-white/10">
                          {item.image && <img src={item.image.startsWith('/') ? `http://localhost:5000${item.image}` : item.image} alt={item.title} className="w-full h-full object-cover" />}
                        </div>
                        <div>
                          <div className="font-semibold text-xs text-white">{item.title}</div>
                          <div className="text-[10px] text-muted">Qty: {item.quantity} × ₹{Number(item.price).toFixed(2)}</div>
                        </div>
                      </div>
                      <div className="font-bold text-xs">₹{(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bill Details */}
              <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center">
                <div>
                  <div><strong>Payment Method:</strong> {selectedOrderDetails.paymentMethod}</div>
                  <div><strong>Transaction ID:</strong> {selectedOrderDetails.paymentResult?.paymentId}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-muted">Grand Total</div>
                  <div className="text-lg font-extrabold text-gradient">₹{Number(selectedOrderDetails.totalAmount).toFixed(2)}</div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-5">
              <button
                type="button"
                onClick={() => setSelectedOrderDetails(null)}
                className="btn btn-outline text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel card p-6 rounded-2xl border border-white/20">
            <div className="flex justify-between items-center mb-6 pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold">Edit Product</h3>
              <button onClick={() => setEditingProduct(null)} className="btn-icon text-muted">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div>
                <label className="input-label mb-1 block">Title</label>
                <input
                  type="text"
                  className="input-field"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label mb-1 block">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={editFormData.price}
                    onChange={(e) => setEditFormData({ ...editFormData, price: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="input-label mb-1 block">Stock</label>
                  <input
                    type="number"
                    className="input-field"
                    value={editFormData.stock}
                    onChange={(e) => setEditFormData({ ...editFormData, stock: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="input-label mb-1 block">Category</label>
                <select
                  className="input-field select-field"
                  value={editFormData.category}
                  onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Computers">Computers</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>

              <div>
                <label className="input-label mb-1 block">Description</label>
                <textarea
                  rows="2"
                  className="input-field"
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  required
                ></textarea>
              </div>

              <div>
                <label className="input-label mb-1 block">Update Image</label>
                <div className="flex items-center gap-4">
                  {editImagePreview && (
                    <img
                      src={editImagePreview.startsWith('/') ? `http://localhost:5000${editImagePreview}` : editImagePreview}
                      alt="Thumbnail"
                      className="w-14 h-14 rounded-lg object-cover border border-white/10 shrink-0"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="input-field text-xs"
                    onChange={(e) => handleImageChange(e, true)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="btn btn-primary flex items-center gap-2"
                >
                  {updating ? <Loader2 className="spinner" size={16} /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

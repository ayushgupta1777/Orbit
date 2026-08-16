import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { 
  ShoppingCart, Heart, Loader2, ChevronLeft, ChevronRight, 
  PackageSearch, Search, Sparkles, Image as ImageIcon, X 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';

const API_URL = 'http://localhost:5000/api';

const Store = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [paginationMode, setPaginationMode] = useState('page'); // 'page' or 'cursor'
  const [cursor, setCursor] = useState(null);
  
  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchProducts = async (isLoadMore = false) => {
    if (isLoadMore) setLoadingMore(true);
    else setLoading(true);
    
    try {
      let url = `${API_URL}/products?limit=8`;
      
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (category !== 'all') url += `&category=${encodeURIComponent(category)}`;
      if (sort !== 'newest') url += `&sort=${sort}`;

      if (paginationMode === 'page') {
        url += `&page=${page}`;
      } else if (isLoadMore && cursor) {
        url += `&cursor=${cursor}`;
      }
      
      const res = await axios.get(url);
      
      if (isLoadMore && paginationMode === 'cursor') {
        setProducts(prev => [...prev, ...res.data.data]);
      } else {
        setProducts(res.data.data);
      }
      
      setPagination(res.data.pagination || {});
      
      if (res.data.pagination?.type === 'cursor') {
        setCursor(res.data.pagination.nextCursor);
      } else if (paginationMode === 'cursor' && res.data.data.length > 0) {
        setCursor(res.data.data[res.data.data.length - 1]._id);
      }
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      if (isLoadMore) setLoadingMore(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, paginationMode, category, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setCursor(null);
    fetchProducts();
  };

  const addToCart = async (productId) => {
    if (!user) {
      toast.error('Please login to add to cart');
      navigate('/login');
      return;
    }
    const toastId = toast.loading('Adding to cart...');
    try {
      await axios.post(`${API_URL}/cart`, { productId, quantity: 1 });
      toast.success('Added to cart!', { id: toastId });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add to cart', { id: toastId });
    }
  };

  const addToWishlist = async (productId) => {
    if (!user) {
      toast.error('Please login to add to wishlist');
      navigate('/login');
      return;
    }
    const toastId = toast.loading('Updating wishlist...');
    try {
      await axios.post(`${API_URL}/wishlist`, { productId });
      toast.success('Added to wishlist!', { id: toastId });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add to wishlist', { id: toastId });
    }
  };

  const categories = ['all', 'Electronics', 'Computers', 'Furniture', 'Fitness', 'Accessories'];

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Hero Header */}
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-accent-primary text-sm font-semibold mb-1">
            <Sparkles size={16} /> Curated Catalog & Storefront
          </div>
          <h1 className="text-3xl font-bold">Orbit <span className="text-gradient">Marketplace</span></h1>
          <p className="text-muted text-sm mt-1">Discover premium gear, gadgets, and workspace essentials.</p>
        </div>
        
        {/* Pagination Mode Switcher (Coach requirement demo) */}
        <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => { setPaginationMode('page'); setPage(1); }}
            className={`pill-tab ${paginationMode === 'page' ? 'pill-tab-active' : 'pill-tab-inactive'}`}
          >
            Offset / Page Mode
          </button>
          <button 
            onClick={() => { setPaginationMode('cursor'); setCursor(null); }}
            className={`pill-tab ${paginationMode === 'cursor' ? 'pill-tab-active' : 'pill-tab-inactive'}`}
          >
            Cursor / Infinite Mode
          </button>
        </div>
      </div>

      {/* Hero Slider / Carousel Banner */}
      <HeroSlider onSelectCategory={(cat) => { setCategory(cat); setPage(1); }} />

      {/* Search & Category Filter Controls */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10 w-full md:w-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => { setCategory(cat); setPage(1); setCursor(null); }}
              className={`pill-tab capitalize ${category === cat ? 'pill-tab-active' : 'pill-tab-inactive'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Sort */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <form onSubmit={handleSearchSubmit} className="search-wrapper py-1.5 px-3 text-sm w-full md:w-60">
            <Search size={16} className="text-muted" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" onClick={() => { setSearch(''); setPage(1); fetchProducts(); }} className="text-muted hover:text-accent-primary">
                <X size={14} />
              </button>
            )}
          </form>

          <select 
            className="input-field select-field py-1.5 px-3 text-xs w-36"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="flex flex-col justify-center items-center py-20">
          <Loader2 className="spinner mb-2" size={32} />
          <p className="text-muted text-sm">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-muted glass-panel max-w-2xl mx-auto rounded-2xl">
          <PackageSearch size={48} className="mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No products available</h3>
          <p className="text-sm">Try adjusting your search query or filter tags.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
            {products.map(product => (
              <div key={product._id} className="glass-panel card flex flex-col justify-between rounded-2xl overflow-hidden border border-white/10 p-4">
                <div>
                  {/* Product Image Thumbnail */}
                  <div className="aspect-square rounded-xl bg-black/20 border border-white/10 overflow-hidden mb-4 relative group">
                    {product.image ? (
                      <img 
                        src={product.image.startsWith('/') ? `http://localhost:5000${product.image}` : product.image} 
                        alt={product.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'; }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-muted">
                        <ImageIcon size={32} className="opacity-30 mb-1" />
                        <span className="text-xs">No image</span>
                      </div>
                    )}
                    
                    <span className="absolute top-2 left-2 badge bg-black/60 backdrop-blur-md text-white border border-white/20 text-[10px]">
                      {product.category}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline mb-1">
                    <span className="font-bold text-gradient text-lg">₹{Number(product.price).toFixed(2)}</span>
                    <span className={`text-[11px] font-semibold ${product.stock > 0 ? 'text-success' : 'text-danger'}`}>
                      {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold mb-1 line-clamp-1" title={product.title}>
                    {product.title}
                  </h3>
                  <p className="text-muted text-xs mb-4 line-clamp-2">{product.description}</p>
                </div>
                  
                <div className="flex gap-2 pt-3 border-t border-white/10 mt-auto">
                  <button 
                    onClick={() => addToCart(product._id)}
                    disabled={product.stock <= 0}
                    className="btn btn-primary flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <ShoppingCart size={14} /> Add to Cart
                  </button>
                  <button 
                    onClick={() => addToWishlist(product._id)}
                    className="btn btn-outline p-2"
                    title="Toggle Wishlist"
                  >
                    <Heart size={16} className="text-danger" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {paginationMode === 'page' ? (
            pagination.totalPages > 1 && (
              <div className="flex justify-center gap-4 items-center mt-8">
                <button 
                  className="btn btn-outline flex items-center gap-1 text-xs"
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <span className="font-semibold text-xs px-4 py-2 bg-white/5 rounded-lg border border-white/10">
                  Page {page} of {pagination.totalPages || 1}
                </span>
                <button 
                  className="btn btn-outline flex items-center gap-1 text-xs"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )
          ) : (
            cursor && pagination.hasMore !== false && (
              <div className="flex justify-center mt-8">
                <button 
                  className="btn btn-outline text-xs px-6 py-2.5 flex items-center gap-2"
                  onClick={() => fetchProducts(true)}
                  disabled={loadingMore}
                >
                  {loadingMore ? <Loader2 className="spinner" size={16} /> : 'Load More Products'}
                </button>
              </div>
            )
          )}
        </>
      )}
    </div>
  );
};

export default Store;

import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Heart, ShoppingCart, Trash2, Loader2, HeartCrack, Image as ImageIcon, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchWishlist = async () => {
    try {
      const res = await axios.get(`${API_URL}/wishlist`);
      setWishlist(res.data.data);
    } catch (error) {
      toast.error('Failed to load wishlist');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchWishlist();
    } else {
      navigate('/login');
    }
  }, [user]);

  const removeItem = async (productId) => {
    const toastId = toast.loading('Removing from wishlist...');
    try {
      const res = await axios.delete(`${API_URL}/wishlist/${productId}`);
      setWishlist(res.data.data);
      toast.success('Item removed', { id: toastId });
    } catch (error) {
      toast.error('Failed to remove item', { id: toastId });
    }
  };

  const moveToCart = async (productId) => {
    const toastId = toast.loading('Moving to cart...');
    try {
      // Add to cart
      await axios.post(`${API_URL}/cart`, { productId, quantity: 1 });
      // Remove from wishlist
      const res = await axios.delete(`${API_URL}/wishlist/${productId}`);
      setWishlist(res.data.data);
      toast.success('Moved to cart!', { id: toastId });
    } catch (error) {
      toast.error('Failed to move to cart', { id: toastId });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[calc(100vh-64px)]">
        <Loader2 className="spinner" />
      </div>
    );
  }

  const products = (wishlist?.products || []).filter(p => p !== null);

  return (
    <div className="container mx-auto py-8 px-4 min-h-[calc(100vh-64px)]">
      <div className="mb-8 flex items-center gap-3">
        <div className="p-3 bg-danger/10 text-danger rounded-2xl border border-danger/20">
          <Heart size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Saved <span className="text-gradient">Wishlist</span></h1>
          <p className="text-muted text-sm">Products you have bookmarked for later purchase.</p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 glass-panel max-w-xl mx-auto rounded-2xl border border-white/10">
          <HeartCrack size={48} className="mx-auto mb-4 opacity-40 text-muted" />
          <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
          <p className="text-muted text-sm mb-6">Explore the marketplace and click the heart icon on items you love.</p>
          <Link to="/" className="btn btn-primary inline-flex items-center gap-2">
            <ArrowLeft size={16} /> Explore Store
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
          {products.map(product => (
            <div key={product._id} className="glass-panel card flex flex-col justify-between rounded-2xl overflow-hidden border border-white/10 p-4">
              <div>
                <div className="aspect-square rounded-xl bg-black/40 border border-white/10 overflow-hidden mb-4 relative">
                  {product.image ? (
                    <img
                      src={product.image.startsWith('/') ? `http://localhost:5000${product.image}` : product.image}
                      alt={product.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-muted">
                      <ImageIcon size={32} className="opacity-30 mb-1" />
                      <span className="text-xs">No image</span>
                    </div>
                  )}
                  <span className="absolute top-2 left-2 badge bg-black/60 backdrop-blur-md text-white border-white/10 text-[10px]">
                    {product.category}
                  </span>
                </div>

                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-bold text-gradient text-lg">₹{Number(product.price).toFixed(2)}</span>
                  <span className={`text-[11px] font-semibold ${product.stock > 0 ? 'text-success' : 'text-danger'}`}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </span>
                </div>

                <h3 className="text-base font-bold mb-1 line-clamp-1 text-white">{product.title}</h3>
                <p className="text-muted text-xs mb-4 line-clamp-2">{product.description}</p>
              </div>

              <div className="flex gap-2 pt-3 border-t border-white/10 mt-auto">
                <button
                  onClick={() => moveToCart(product._id)}
                  className="btn btn-primary flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart size={14} /> Move to Cart
                </button>
                <button
                  onClick={() => removeItem(product._id)}
                  className="btn btn-outline p-2 text-danger hover:bg-danger/10 border-danger/30"
                  title="Remove from Wishlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;

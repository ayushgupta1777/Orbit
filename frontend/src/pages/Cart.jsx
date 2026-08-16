import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { 
  ShoppingCart, Trash2, Plus, Minus, Loader2, Image as ImageIcon, 
  ArrowLeft, MapPin, ShieldCheck, CheckCircle2, Lock, Sparkles 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import PaymentModal from '../components/PaymentModal';

const API_URL = 'http://localhost:5000/api';

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Address Form State
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || 'Sarthak Jain',
    phone: '9876543210',
    addressLine: 'Flat 402, Sunshine Residency, Sector 62',
    city: 'Noida',
    state: 'Uttar Pradesh',
    postalCode: '201301',
    country: 'India'
  });

  // Payment Modal
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const fetchCart = async () => {
    try {
      const res = await axios.get(`${API_URL}/cart`);
      setCart(res.data.data);
    } catch (error) {
      toast.error('Failed to load cart');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchCart();
      if (user.name) {
        setShippingAddress(prev => ({ ...prev, fullName: user.name }));
      }
    } else {
      navigate('/login');
    }
  }, [user]);

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      const res = await axios.put(`${API_URL}/cart/${productId}`, { quantity: newQuantity });
      setCart(res.data.data);
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const removeItem = async (productId) => {
    const toastId = toast.loading('Removing item...');
    try {
      const res = await axios.delete(`${API_URL}/cart/${productId}`);
      setCart(res.data.data);
      toast.success('Item removed', { id: toastId });
    } catch (error) {
      toast.error('Failed to remove item', { id: toastId });
    }
  };

  const clearCart = async () => {
    if (window.confirm('Are you sure you want to empty your cart?')) {
      const toastId = toast.loading('Clearing cart...');
      try {
        const res = await axios.delete(`${API_URL}/cart`);
        setCart(res.data.data);
        toast.success('Cart cleared', { id: toastId });
      } catch (error) {
        toast.error('Failed to clear cart', { id: toastId });
      }
    }
  };

  const handleStartCheckout = async () => {
    if (!shippingAddress.fullName || !shippingAddress.addressLine || !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.phone) {
      toast.error('Please complete your delivery address');
      return;
    }

    setPlacingOrder(true);
    const toastId = toast.loading('Initializing Razorpay Checkout...');

    try {
      // 1. Create Razorpay order on backend
      const res = await axios.post(`${API_URL}/orders/razorpay/create-order`, {
        amount: grandTotal
      });

      const rzpOrder = res.data.order;
      const keyId = res.data.keyId || 'rzp_test_T5N8IfOrVbQHGH';

      toast.dismiss(toastId);

      // 2. Open official Razorpay Checkout
      const openRzp = () => {
        const options = {
          key: keyId,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency || 'INR',
          name: 'Orbit Enterprise Store',
          description: `Order checkout for ${items.length} item(s)`,
          order_id: rzpOrder.id && rzpOrder.id.startsWith('order_') ? rzpOrder.id : undefined,
          handler: async function (response) {
            const verifyToast = toast.loading('Verifying payment signature...');
            try {
              const verifyRes = await axios.post(`${API_URL}/orders/razorpay/verify`, {
                razorpay_order_id: response.razorpay_order_id || rzpOrder.id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                items: items.map(i => ({
                  product: i.product._id,
                  title: i.product.title,
                  price: i.product.price,
                  quantity: i.quantity,
                  image: i.product.image
                })),
                shippingAddress
              });

              toast.success('🎉 Payment successful! Order placed.', { id: verifyToast });
              navigate(`/orders/${verifyRes.data.data._id}`);
            } catch (err) {
              toast.error(err.response?.data?.error || 'Payment verification failed', { id: verifyToast });
              setPlacingOrder(false);
            }
          },
          prefill: {
            name: shippingAddress.fullName || 'Sarthak Jain',
            contact: shippingAddress.phone || '9876543210',
            email: 'sarthak@example.com'
          },
          theme: {
            color: '#db2777'
          },
          modal: {
            ondismiss: function () {
              setPlacingOrder(false);
              toast('Payment window closed');
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response) {
          toast.error(response.error.description || 'Payment Failed');
          setPlacingOrder(false);
        });
        rzp.open();
      };

      if (!window.Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => openRzp();
        script.onerror = () => {
          setPlacingOrder(false);
          setIsPaymentOpen(true);
        };
        document.body.appendChild(script);
      } else {
        openRzp();
      }
    } catch (error) {
      toast.dismiss(toastId);
      setPlacingOrder(false);
      setIsPaymentOpen(true);
    }
  };

  const handlePaymentSuccess = async (paymentResult) => {
    setIsPaymentOpen(false);
    setPlacingOrder(true);
    const toastId = toast.loading('Processing and confirming order...');

    try {
      const orderPayload = {
        items: items.map(i => ({
          product: i.product._id,
          title: i.product.title,
          price: i.product.price,
          quantity: i.quantity,
          image: i.product.image
        })),
        shippingAddress,
        paymentMethod: paymentResult.method || 'Online Payment Gateway',
        paymentId: paymentResult.paymentId
      };

      const res = await axios.post(`${API_URL}/orders`, orderPayload);
      toast.success('🎉 Order placed successfully!', { id: toastId });
      navigate(`/orders/${res.data.data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to complete order', { id: toastId });
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[calc(100vh-64px)]">
        <Loader2 className="spinner" />
      </div>
    );
  }

  // Filter items & compute totals
  const items = (cart?.items || []).filter(item => item && item.product);
  const subtotal = items.reduce((acc, item) => acc + ((item.product.price || 0) * (item.quantity || 1)), 0);
  const tax = subtotal * 0.05; // 5% GST
  const grandTotal = subtotal + tax;

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl min-h-[calc(100vh-64px)]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-accent-primary text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles size={14} /> Secure Checkout
          </div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            Shopping <span className="text-gradient">Cart</span>
          </h1>
          <p className="text-muted text-xs sm:text-sm mt-0.5">Review items, verify shipping details, and proceed to payment.</p>
        </div>

        {items.length > 0 && (
          <button onClick={clearCart} className="btn btn-outline text-danger border-danger/30 hover:bg-danger/10 text-xs">
            Empty Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-3xl border border-white/10 max-w-xl mx-auto p-8 shadow-lg">
          <ShoppingCart size={52} className="mx-auto mb-4 opacity-40 text-muted" />
          <h3 className="text-xl font-bold mb-2">Your cart is empty</h3>
          <p className="text-muted text-xs sm:text-sm mb-6 max-w-sm mx-auto">Explore the marketplace to add electronics, computer gear, or workspace setups.</p>
          <Link to="/" className="btn btn-primary inline-flex items-center gap-2 text-sm font-semibold">
            <ArrowLeft size={16} /> Explore Store
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (Items + Delivery Address) - 7 cols */}
          <div className="lg:col-span-7 space-y-6">
            {/* Items List */}
            <div className="glass-panel p-0 rounded-2xl overflow-hidden border border-white/10 shadow-sm">
              <div className="p-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
                <span className="font-bold text-sm flex items-center gap-2">
                  <ShoppingCart size={16} className="text-accent-primary" /> Cart Items ({items.length})
                </span>
                <span className="text-xs text-muted">Eligible for Free Delivery</span>
              </div>

              {items.map((item, index) => (
                <div key={item.product._id} className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-5 gap-4 ${index !== items.length - 1 ? 'border-b border-white/10' : ''}`}>
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-16 h-16 rounded-xl bg-black/30 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.product.image ? (
                        <img 
                          src={item.product.image.startsWith('/') ? `http://localhost:5000${item.product.image}` : item.product.image} 
                          alt={item.product.title} 
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=120'; }}
                        />
                      ) : (
                        <ImageIcon size={24} className="text-muted opacity-40" />
                      )}
                    </div>
                    <div>
                      <span className="badge bg-white/5 text-[10px] text-muted mb-1">{item.product.category || 'Product'}</span>
                      <h3 className="text-sm sm:text-base font-bold line-clamp-1">{item.product.title}</h3>
                      <p className="text-gradient font-bold text-sm mt-0.5">₹{Number(item.product.price).toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto">
                    <div className="flex items-center gap-2 bg-white/5 rounded-lg px-2 py-1 border border-white/10">
                      <button 
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                        className="btn-icon hover:bg-white/10 w-6 h-6 p-0 text-muted hover:text-white"
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={12} />
                      </button>
                      <span className="font-semibold text-xs min-w-[1.25rem] text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        className="btn-icon hover:bg-white/10 w-6 h-6 p-0 text-muted hover:text-white"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="w-20 text-right font-bold text-sm">
                      ₹{(item.product.price * item.quantity).toFixed(2)}
                    </div>

                    <button 
                      onClick={() => removeItem(item.product._id)}
                      className="btn-icon text-danger bg-danger/10 hover:bg-danger/20 w-7 h-7 p-0 rounded-lg"
                      title="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery / Shipping Address Card */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10 shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <MapPin size={18} className="text-accent-primary" /> Delivery & Shipping Address
                </h3>
                <span className="text-[11px] text-success font-semibold flex items-center gap-1">
                  <CheckCircle2 size={13} /> Verified Delivery Zone
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-muted block mb-1 font-semibold">Recipient Full Name *</label>
                  <input 
                    type="text" 
                    className="input-field w-full" 
                    value={shippingAddress.fullName}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                    placeholder="e.g. Sarthak Jain"
                    required
                  />
                </div>

                <div>
                  <label className="text-muted block mb-1 font-semibold">Phone Number *</label>
                  <input 
                    type="tel" 
                    className="input-field w-full" 
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-muted block mb-1 font-semibold">Street Address / House / Building *</label>
                  <input 
                    type="text" 
                    className="input-field w-full" 
                    value={shippingAddress.addressLine}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, addressLine: e.target.value })}
                    placeholder="e.g. Flat 402, Sunshine Residency, Sector 62"
                    required
                  />
                </div>

                <div>
                  <label className="text-muted block mb-1 font-semibold">City *</label>
                  <input 
                    type="text" 
                    className="input-field w-full" 
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    placeholder="e.g. Noida / Delhi"
                    required
                  />
                </div>

                <div>
                  <label className="text-muted block mb-1 font-semibold">State *</label>
                  <input 
                    type="text" 
                    className="input-field w-full" 
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    placeholder="e.g. Uttar Pradesh"
                    required
                  />
                </div>

                <div>
                  <label className="text-muted block mb-1 font-semibold">Postal / PIN Code *</label>
                  <input 
                    type="text" 
                    className="input-field w-full" 
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                    placeholder="e.g. 201301"
                    required
                  />
                </div>

                <div>
                  <label className="text-muted block mb-1 font-semibold">Country</label>
                  <input 
                    type="text" 
                    className="input-field w-full opacity-80" 
                    value={shippingAddress.country}
                    disabled
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Price Summary + Checkout CTA) - 5 cols */}
          <div className="lg:col-span-5 space-y-6 sticky top-20">
            {/* Order Bill Summary */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10 shadow-lg">
              <h3 className="text-base font-bold mb-4 pb-3 border-b border-white/10">Order Summary</h3>

              <div className="space-y-3 text-xs sm:text-sm mb-6">
                <div className="flex justify-between text-muted">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="font-semibold text-primary">₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-muted">
                  <span>Estimated Tax (5% GST)</span>
                  <span className="font-semibold text-primary">₹{tax.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-muted">
                  <span>Standard Shipping</span>
                  <span className="text-success font-semibold">FREE</span>
                </div>

                <div className="flex justify-between items-baseline pt-4 border-t border-white/10">
                  <span className="text-base font-bold">Total Amount</span>
                  <span className="text-2xl font-extrabold text-gradient">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Clean Proceed to Payment Button */}
              <button 
                onClick={handleStartCheckout}
                disabled={placingOrder}
                className="w-full py-3.5 btn btn-primary text-sm font-bold flex items-center justify-center gap-2 shadow-glow rounded-xl"
              >
                {placingOrder ? (
                  <>
                    <Loader2 size={16} className="spinner" /> Processing Order...
                  </>
                ) : (
                  <>
                    <Lock size={15} /> Proceed to Payment
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-muted mt-4">
                <ShieldCheck size={14} className="text-success" />
                <span>256-Bit Encrypted Secure Checkout</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Secure Payment Modal */}
      <PaymentModal 
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        orderData={{
          items,
          shippingAddress,
          subtotal,
          tax,
          totalAmount: grandTotal
        }}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default Cart;

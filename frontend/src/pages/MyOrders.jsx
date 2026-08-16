import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { 
  Package, Clock, CheckCircle2, Truck, ChevronRight, 
  Loader2, AlertCircle, ShoppingBag, ArrowLeft, Eye 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders/myorders`);
      setOrders(res.data.data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      navigate('/login');
    }
  }, [user]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return <span className="badge badge-done text-xs py-1 px-2.5 flex items-center gap-1"><CheckCircle2 size={12} /> Delivered</span>;
      case 'Shipped':
      case 'Out for Delivery':
        return <span className="badge badge-inprogress text-xs py-1 px-2.5 flex items-center gap-1"><Truck size={12} /> {status}</span>;
      case 'Processing':
      case 'Confirmed':
        return <span className="badge badge-todo text-xs py-1 px-2.5 flex items-center gap-1"><Clock size={12} /> {status}</span>;
      case 'Cancelled':
        return <span className="badge badge-high text-xs py-1 px-2.5 flex items-center gap-1"><AlertCircle size={12} /> Cancelled</span>;
      default:
        return <span className="badge bg-white/10 text-xs py-1 px-2.5">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24 min-h-[calc(100vh-64px)]">
        <Loader2 className="spinner" size={32} />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl min-h-[calc(100vh-64px)]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-accent-primary text-xs font-bold uppercase tracking-wider mb-1">
            <Package size={14} /> Order History & Real-Time Tracking
          </div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            My <span className="text-gradient">Orders</span>
          </h1>
          <p className="text-muted text-xs sm:text-sm mt-0.5">Track packages, view past purchases, and download official receipts.</p>
        </div>

        <Link to="/" className="btn btn-outline text-xs flex items-center gap-1.5">
          <ArrowLeft size={14} /> Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-3xl border border-white/10 max-w-xl mx-auto p-8 shadow-lg">
          <ShoppingBag size={52} className="mx-auto mb-4 opacity-40 text-muted" />
          <h3 className="text-xl font-bold mb-2">No orders placed yet</h3>
          <p className="text-muted text-xs sm:text-sm mb-6 max-w-sm mx-auto">You haven't purchased any products yet. Discover items in the catalog to get started.</p>
          <Link to="/" className="btn btn-primary inline-flex items-center gap-2 text-sm font-semibold">
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order._id} className="glass-panel rounded-2xl border border-white/10 p-5 sm:p-6 shadow-md transition-all hover:border-white/20">
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-4 border-b border-white/10 gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 text-accent-primary flex items-center justify-center font-bold">
                    <Package size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm sm:text-base">{order.orderNumber}</span>
                      {getStatusBadge(order.orderStatus)}
                    </div>
                    <div className="text-xs text-muted mt-0.5">
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-left sm:text-right">
                    <div className="text-[11px] text-muted">Total Amount</div>
                    <div className="text-base font-extrabold text-gradient">₹{Number(order.totalAmount).toFixed(2)}</div>
                  </div>

                  <Link 
                    to={`/orders/${order._id}`}
                    className="btn btn-primary px-3.5 py-2 text-xs font-semibold flex items-center gap-1 shadow-sm"
                  >
                    <Eye size={14} /> Track Order
                  </Link>
                </div>
              </div>

              {/* Items Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <div className="w-12 h-12 rounded-lg bg-black/30 overflow-hidden shrink-0 border border-white/10">
                      {item.image ? (
                        <img 
                          src={item.image.startsWith('/') ? `http://localhost:5000${item.image}` : item.image} 
                          alt={item.title} 
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100'; }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted text-xs">IMG</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold truncate">{item.title}</div>
                      <div className="text-[11px] text-muted">Qty: {item.quantity} × ₹{Number(item.price).toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Destination Mini Tag */}
              <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-white/5 text-xs text-muted">
                <div>
                  <span className="font-semibold text-primary">Deliver to:</span> {order.shippingAddress.fullName} ({order.shippingAddress.city}, {order.shippingAddress.postalCode})
                </div>
                <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 size={12} /> Paid via {order.paymentMethod}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;

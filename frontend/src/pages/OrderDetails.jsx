import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Package, CheckCircle2, Clock, Truck, MapPin, 
  CreditCard, ArrowLeft, Printer, ShieldCheck, Tag, Loader2, Sparkles 
} from 'lucide-react';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const ORDER_STAGES = [
  { key: 'Confirmed', label: 'Order Placed', desc: 'Payment received & confirmed' },
  { key: 'Processing', label: 'Processing', desc: 'Packed at fulfillment center' },
  { key: 'Shipped', label: 'Shipped', desc: 'Handed over to carrier express' },
  { key: 'Out for Delivery', label: 'Out for Delivery', desc: 'Courier agent on route' },
  { key: 'Delivered', label: 'Delivered', desc: 'Package delivered to recipient' }
];

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders/${id}`);
      setOrder(res.data.data);
    } catch (error) {
      toast.error('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const getCurrentStepIndex = () => {
    if (!order) return 0;
    switch (order.orderStatus) {
      case 'Confirmed': return 0;
      case 'Processing': return 1;
      case 'Shipped': return 2;
      case 'Out for Delivery': return 3;
      case 'Delivered': return 4;
      default: return 1;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24 min-h-[calc(100vh-64px)]">
        <Loader2 className="spinner" size={32} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto py-20 px-4 text-center">
        <h2 className="text-xl font-bold mb-4">Order not found</h2>
        <Link to="/orders" className="btn btn-primary">Back to Orders</Link>
      </div>
    );
  }

  const currentStep = getCurrentStepIndex();

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl min-h-[calc(100vh-64px)]">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Link to="/orders" className="btn btn-outline p-2 rounded-xl" title="Back to orders">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
              <span className="badge bg-emerald-500/20 text-emerald-400 text-xs py-1 px-2 border border-emerald-500/30">
                {order.orderStatus}
              </span>
            </div>
            <p className="text-xs text-muted mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <button 
          onClick={handlePrint} 
          className="btn btn-outline text-xs flex items-center gap-2 py-2 px-3.5"
        >
          <Printer size={14} /> Print Official Invoice
        </button>
      </div>

      {/* Interactive Visual Order Timeline */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 mb-8 shadow-lg">
        <h2 className="text-base font-bold flex items-center gap-2 mb-6">
          <Truck size={18} className="text-accent-primary" /> Live Shipment & Delivery Tracker
        </h2>

        {/* Timeline Bar */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          {ORDER_STAGES.map((stage, idx) => {
            const isCompleted = idx <= currentStep;
            const isCurrent = idx === currentStep;

            return (
              <div key={stage.key} className="flex flex-col items-center text-center relative z-10">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold mb-3 transition-all ${
                  isCompleted 
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' 
                    : 'bg-white/5 text-muted border border-white/10'
                } ${isCurrent ? 'ring-4 ring-emerald-400/30 animate-pulse' : ''}`}>
                  {isCompleted ? <CheckCircle2 size={22} /> : (idx + 1)}
                </div>

                <div className={`text-xs font-bold ${isCompleted ? 'text-white' : 'text-muted'}`}>
                  {stage.label}
                </div>
                <div className="text-[10px] text-muted max-w-[120px] mt-1">
                  {stage.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* Real-Time Event Log */}
        {order.trackingSteps && order.trackingSteps.length > 0 && (
          <div className="mt-8 pt-6 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">Shipment Activity Log</h3>
            <div className="space-y-2">
              {order.trackingSteps.map((step, i) => (
                <div key={i} className="flex items-start gap-3 text-xs bg-white/5 p-2.5 rounded-xl border border-white/5">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{step.status}</span>
                      <span className="text-[10px] text-muted">
                        {new Date(step.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {step.note && <div className="text-muted text-[11px] mt-0.5">{step.note}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Purchased Items List - 7 cols */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 shadow-sm">
            <h2 className="text-base font-bold flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
              <Package size={18} className="text-accent-primary" /> Items in this Order ({order.items.length})
            </h2>

            <div className="space-y-4">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3.5 flex-1">
                    <div className="w-14 h-14 rounded-xl bg-black/30 overflow-hidden shrink-0 border border-white/10">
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
                    <div>
                      <h4 className="text-sm font-bold line-clamp-1">{item.title}</h4>
                      <p className="text-xs text-muted">₹{Number(item.price).toFixed(2)} × {item.quantity}</p>
                    </div>
                  </div>

                  <div className="font-bold text-sm text-right">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address Card */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10 shadow-sm">
            <h2 className="text-base font-bold flex items-center gap-2 mb-3 pb-3 border-b border-white/10">
              <MapPin size={18} className="text-accent-primary" /> Delivery Destination
            </h2>

            <div className="text-xs sm:text-sm space-y-1 text-muted">
              <div className="font-bold text-white text-sm">{order.shippingAddress.fullName}</div>
              <div>{order.shippingAddress.addressLine}</div>
              <div>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.postalCode}</div>
              <div>Country: {order.shippingAddress.country}</div>
              <div className="pt-2 text-white font-medium">📞 Phone: {order.shippingAddress.phone}</div>
            </div>
          </div>
        </div>

        {/* Invoice & Payment Breakdown - 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 shadow-lg">
            <h2 className="text-base font-bold mb-4 pb-3 border-b border-white/10">Payment & Bill Breakdown</h2>

            <div className="space-y-3 text-xs sm:text-sm mb-6">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-primary">₹{order.subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-muted">
                <span>GST Tax (5%)</span>
                <span className="font-semibold text-primary">₹{order.tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-muted">
                <span>Delivery Charges</span>
                <span className="text-success font-semibold">FREE</span>
              </div>

              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold pt-1 border-t border-white/5">
                  <span>Coupon ({order.coupon?.code || 'Promo'})</span>
                  <span>-₹{order.discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline pt-4 border-t border-white/10">
                <span className="text-base font-bold">Total Paid</span>
                <span className="text-2xl font-extrabold text-gradient">₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Verification Box */}
            <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between text-emerald-400 font-bold">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={16} /> Payment Verified
                </span>
                <span>{order.paymentResult?.status || 'Paid'}</span>
              </div>
              <div className="text-[11px] text-muted">
                <span className="font-semibold">Method:</span> {order.paymentMethod}
              </div>
              <div className="text-[11px] text-muted truncate">
                <span className="font-semibold">Transaction ID:</span> {order.paymentResult?.paymentId}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;

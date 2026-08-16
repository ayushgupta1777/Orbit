import { useState } from 'react';
import { 
  ShieldCheck, X, CheckCircle2, CreditCard, Smartphone, 
  Building2, Lock, Loader2, Sparkles, AlertCircle 
} from 'lucide-react';

const PaymentModal = ({ isOpen, onClose, orderData, onPaymentSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi', 'card', 'netbanking'
  const [upiId, setUpiId] = useState('sarthak@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('890');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen || !orderData) return null;

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        const paymentId = `pay_${paymentMethod}_${Date.now()}`;
        onPaymentSuccess({
          paymentId,
          method: paymentMethod.toUpperCase(),
          amount: orderData.totalAmount
        });
      }, 800);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Card */}
      <div 
        className="relative w-full max-w-md bg-[#131722] text-white rounded-2xl border border-white/15 shadow-2xl overflow-hidden z-10 animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-white/5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center font-bold text-lg">
              ₹
            </div>
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                Payment Gateway <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30 font-medium">Test Mode</span>
              </h3>
              <p className="text-[11px] text-slate-400">Order Amount: <strong className="text-pink-400 font-bold">₹{Number(orderData.totalAmount).toFixed(2)}</strong></p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {success ? (
          <div className="p-10 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
              <CheckCircle2 size={36} />
            </div>
            <h4 className="text-lg font-bold text-white mb-1">Payment Successful!</h4>
            <p className="text-xs text-slate-400">Redirecting to live shipment tracker...</p>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Method Tabs */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'upi'
                    ? 'bg-pink-500/15 border-pink-500 text-pink-300 shadow-sm'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                <Smartphone size={18} />
                <span>UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'card'
                    ? 'bg-pink-500/15 border-pink-500 text-pink-300 shadow-sm'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                <CreditCard size={18} />
                <span>Cards</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('netbanking')}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'netbanking'
                    ? 'bg-pink-500/15 border-pink-500 text-pink-300 shadow-sm'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                <Building2 size={18} />
                <span>NetBanking</span>
              </button>
            </div>

            {/* Form Fields */}
            {paymentMethod === 'upi' && (
              <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/10">
                <label className="text-xs font-semibold text-slate-300 block">Virtual Payment Address (VPA / UPI ID)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
                  placeholder="e.g. sarthak@okhdfcbank"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['@okhdfcbank', '@okaxis', '@paytm', '@ybl'].map(handle => (
                    <button
                      key={handle}
                      type="button"
                      onClick={() => setUpiId(`sarthak${handle}`)}
                      className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-300 px-2 py-1 rounded border border-white/10 transition-colors"
                    >
                      sarthak{handle}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/10">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">CVV</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/10">
                <label className="text-xs font-semibold text-slate-300 block">Select Your Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded-lg text-xs text-white focus:outline-none focus:border-pink-500"
                >
                  <option value="HDFC Bank" className="bg-slate-900">HDFC Bank</option>
                  <option value="State Bank of India (SBI)" className="bg-slate-900">State Bank of India (SBI)</option>
                  <option value="ICICI Bank" className="bg-slate-900">ICICI Bank</option>
                  <option value="Axis Bank" className="bg-slate-900">Axis Bank</option>
                  <option value="Kotak Mahindra Bank" className="bg-slate-900">Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {/* Pay Action Button */}
            <button
              onClick={handlePay}
              disabled={processing}
              className="w-full py-3 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold rounded-xl text-sm shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Authorizing Payment...
                </>
              ) : (
                <>
                  <Lock size={15} /> Complete Payment of ₹{Number(orderData.totalAmount).toFixed(2)}
                </>
              )}
            </button>

            {/* Security Guarantee */}
            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>256-Bit Encrypted Secure SSL Checkout</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;

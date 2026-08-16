import { useState } from 'react';
import { 
  ShieldCheck, X, CheckCircle2, CreditCard, Smartphone, 
  Building2, Zap, Lock, AlertCircle, Loader2 
} from 'lucide-react';

const RazorpayModal = ({ isOpen, onClose, orderData, onPaymentSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi', 'card', 'netbanking'
  const [upiId, setUpiId] = useState('ayush@okhdfcbank');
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
        const paymentId = `pay_rzp_${Date.now()}`;
        onPaymentSuccess({
          paymentId,
          method: paymentMethod.toUpperCase(),
          amount: orderData.totalAmount
        });
      }, 1200);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark Blur Backdrop */}
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity" onClick={onClose} />

      {/* Modal Container */}
      <div 
        className="relative w-full max-w-md bg-[#0f172a] text-white rounded-3xl border border-white/20 shadow-2xl overflow-hidden z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Razorpay Brand Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-black text-blue-600 text-sm shadow-md">
              ₹
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-bold text-sm text-white">
                Razorpay <span className="bg-white/20 text-[10px] px-1.5 py-0.5 rounded font-normal">Sandbox Test</span>
              </div>
              <div className="text-[11px] text-blue-100 opacity-90">Orbit Enterprise Checkout</div>
            </div>
          </div>
          
          <button onClick={onClose} className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Order Amount Bar */}
        <div className="bg-[#1e293b] px-5 py-3 flex items-center justify-between border-b border-white/10 text-xs">
          <span className="text-slate-300">Amount Payable:</span>
          <span className="text-base font-extrabold text-white">₹{Number(orderData.totalAmount).toFixed(2)}</span>
        </div>

        {success ? (
          <div className="p-10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 animate-bounce">
              <CheckCircle2 size={40} />
            </div>
            <h3 className="text-xl font-bold text-white mb-1">Payment Authorized!</h3>
            <p className="text-xs text-slate-300">Razorpay transaction verified. Generating your order...</p>
          </div>
        ) : (
          <div className="p-6">
            {/* Payment Method Selector Tabs */}
            <div className="grid grid-cols-3 gap-2 mb-5">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'upi'
                    ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Smartphone size={18} />
                <span>UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'card'
                    ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <CreditCard size={18} />
                <span>Cards</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('netbanking')}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'netbanking'
                    ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Building2 size={18} />
                <span>NetBanking</span>
              </button>
            </div>

            {/* Method Content */}
            {paymentMethod === 'upi' && (
              <div className="space-y-3 mb-6">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">Enter Virtual Payment Address (VPA / UPI ID)</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                    placeholder="user@upi"
                  />
                </div>
                <div className="flex gap-2">
                  {['@okhdfcbank', '@okaxis', '@paytm'].map(handle => (
                    <button
                      key={handle}
                      type="button"
                      onClick={() => setUpiId(`ayush${handle}`)}
                      className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-md border border-slate-700"
                    >
                      ayush{handle}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="space-y-3 mb-6">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">Card Number (Test Mode)</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">Expiry Date</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">CVV / CVC</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="space-y-3 mb-6">
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">Select Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option>HDFC Bank</option>
                  <option>State Bank of India (SBI)</option>
                  <option>ICICI Bank</option>
                  <option>Axis Bank</option>
                  <option>Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {/* Test Payment Button */}
            <button
              onClick={handlePay}
              disabled={processing}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Verifying with Bank...
                </>
              ) : (
                <>
                  <Lock size={15} /> Pay ₹{Number(orderData.totalAmount).toFixed(2)}
                </>
              )}
            </button>

            {/* Trust Footer */}
            <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 mt-4">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>256-bit Encrypted SSL Payment Sandbox</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RazorpayModal;

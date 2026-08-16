import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Loader2, ShieldCheck, User } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.name}!`);
      if (data.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to login. Please check email and password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoRole) => {
    setEmail(demoEmail);
    setPassword('password123');
    toast(`Filled ${demoRole} demo credentials`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] px-4 py-8">
      <div className="glass-panel p-8 w-full max-w-md shadow-glow rounded-2xl border border-white/10">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold mb-1">Welcome Back</h2>
          <p className="text-muted text-xs">Sign in to your account to manage store & file vault.</p>
        </div>

        {/* Demo Credentials Helper Pills */}
        <div className="mb-6 p-3 bg-white/5 rounded-xl border border-white/10">
          <div className="text-[11px] font-semibold text-muted mb-2">Quick Demo Accounts:</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('ayush@example.com', 'Admin: Ayush Gupta')}
              className="px-2.5 py-1.5 rounded-lg bg-primary/20 hover:bg-primary/30 text-accent-primary text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <ShieldCheck size={14} /> Ayush Gupta (Admin)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('sarthak@example.com', 'Customer: Sarthak Jain')}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <User size={14} /> Sarthak Jain (Customer)
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="input-group mb-0">
            <label className="input-label mb-1 block">Email Address</label>
            <input 
              type="email" 
              className="input-field" 
              placeholder="ayush@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="input-group mb-2">
            <label className="input-label mb-1 block">Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full py-2.5 text-sm mt-2" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2"><Loader2 className="spinner" size={16} /> Signing in...</span>
            ) : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-muted text-xs mt-6">
          Don't have an account? <Link to="/register" className="text-accent-primary font-semibold hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

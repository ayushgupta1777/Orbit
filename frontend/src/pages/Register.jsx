import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Loader2, ShieldCheck, User } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // 'user' or 'admin'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      await register(name, email, password, role);
      toast.success(`Account created as ${role.toUpperCase()}!`);
      if (role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || error.response?.data?.errors?.[0]?.msg || 'Failed to register');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] px-4 py-8">
      <div className="glass-panel p-8 w-full max-w-md shadow-glow rounded-2xl border border-white/10">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold mb-1">Create an Account</h2>
          <p className="text-muted text-xs">Join Orbit marketplace as a Customer or Administrator.</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-white/5 rounded-xl border border-white/10 mb-6">
          <button
            type="button"
            onClick={() => setRole('user')}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-colors ${role === 'user' ? 'bg-primary text-white shadow-glow' : 'text-muted hover:text-white'}`}
          >
            <User size={15} /> Customer
          </button>
          <button
            type="button"
            onClick={() => setRole('admin')}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-colors ${role === 'admin' ? 'bg-primary text-white shadow-glow' : 'text-muted hover:text-white'}`}
          >
            <ShieldCheck size={15} /> Administrator
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="input-group mb-0">
            <label className="input-label mb-1 block">Full Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Alice Johnson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="input-group mb-0">
            <label className="input-label mb-1 block">Email Address</label>
            <input
              type="email"
              className="input-field"
              placeholder="alice@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group mb-2">
            <label className="input-label mb-1 block">Password (Min 6 characters)</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn btn-primary w-full py-2.5 text-sm mt-2" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2"><Loader2 className="spinner" size={16} /> Creating account...</span>
            ) : `Sign Up as ${role === 'admin' ? 'Admin' : 'Customer'}`}
          </button>
        </form>

        <p className="text-center text-muted text-xs mt-6">
          Already have an account? <Link to="/login" className="text-accent-primary font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

const AdminRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return (
      <div className="container mx-auto py-20 text-center">
        <div className="glass-panel card max-w-md mx-auto p-8 border-l-4 border-l-danger">
          <ShieldAlert size={48} className="text-danger mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-muted mb-6">You must be an administrator to access this area.</p>
          <div className="p-3 bg-white/5 rounded-lg text-sm text-muted mb-6">
            Current role: <span className="font-semibold text-white uppercase">{user.role}</span>
          </div>
          <a href="/" className="btn btn-primary w-full">Return to Store</a>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminRoute;

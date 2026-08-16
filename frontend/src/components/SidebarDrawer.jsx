import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Store, FolderTree, CheckSquare, Heart, ShoppingCart, 
  ShieldCheck, X, User, LogOut, Moon, Sun, Layers, Package
} from 'lucide-react';

const SidebarDrawer = ({ isOpen, onClose, isLightMode, onToggleTheme }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const navItems = [
    { label: 'Marketplace Store', path: '/', icon: <Store size={18} /> },
    { label: 'Secure File Vault', path: '/files', icon: <FolderTree size={18} /> },
    { label: 'Task Management', path: '/tasks', icon: <CheckSquare size={18} /> },
    { label: 'My Orders & Tracking', path: '/orders', icon: <Package size={18} /> },
    { label: 'Saved Wishlist', path: '/wishlist', icon: <Heart size={18} /> },
    { label: 'Shopping Cart', path: '/cart', icon: <ShoppingCart size={18} /> },
  ];

  const categories = [
    { name: 'All Categories', path: '/' },
    { name: 'Electronics', path: '/?category=Electronics' },
    { name: 'Computers', path: '/?category=Computers' },
    { name: 'Furniture', path: '/?category=Furniture' },
    { name: 'Fitness', path: '/?category=Fitness' },
    { name: 'Accessories', path: '/?category=Accessories' },
  ];

  if (!isOpen) return null;

  return (
    <div className="app-drawer-overlay" onClick={onClose}>
      <div className="app-drawer-backdrop" />

      {/* Sliding Drawer Panel */}
      <div 
        className="app-drawer-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="app-drawer-header">
          <Link to="/" onClick={onClose} className="flex items-center gap-2">
            <span className="text-xl font-bold text-gradient">Orbit</span>
            <span className="badge bg-primary/20 text-accent-primary text-[9px]">v2.0</span>
          </Link>
          <button onClick={onClose} className="btn-icon text-muted hover:text-accent-primary" title="Close Menu">
            <X size={18} />
          </button>
        </div>

        {/* User Status Card */}
        <div className="app-drawer-user-box">
          {user ? (
            <div className="app-drawer-user-card">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-accent-primary flex items-center justify-center font-bold text-xs">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs font-bold truncate max-w-[110px]">{user.name}</div>
                  <div className="text-[10px] text-muted capitalize">{user.role} Account</div>
                </div>
              </div>
              {user.role === 'admin' && (
                <span className="badge bg-primary/20 text-accent-primary text-[8px] py-0.5 px-1">ADMIN</span>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" onClick={onClose} className="btn btn-outline flex-1 py-1.5 text-xs">
                Login
              </Link>
              <Link to="/register" onClick={onClose} className="btn btn-primary flex-1 py-1.5 text-xs">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Scrollable Navigation Area */}
        <div className="app-drawer-scroll-area custom-scrollbar">
          <div>
            <div className="app-drawer-section-title">Navigation</div>
            <div className="space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={`app-drawer-nav-item ${isActive ? 'active' : ''}`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {user && user.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={onClose}
                  className={`app-drawer-nav-item ${location.pathname === '/admin' ? 'active' : 'admin-link'}`}
                >
                  <ShieldCheck size={18} />
                  <span>Admin Dashboard</span>
                </Link>
              )}
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <div className="app-drawer-section-title flex items-center gap-1">
              <Layers size={12} /> Categories
            </div>
            <div className="space-y-0.5">
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  to={cat.path}
                  onClick={onClose}
                  className="app-drawer-category-item"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Footer actions in Drawer */}
        <div className="app-drawer-footer">
          <button 
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-accent-primary"
          >
            {isLightMode ? <Moon size={15} /> : <Sun size={15} />}
            <span>{isLightMode ? 'Dark Theme' : 'Light Theme'}</span>
          </button>

          {user && (
            <button 
              onClick={() => { logout(); onClose(); }}
              className="flex items-center gap-1 text-xs font-semibold text-danger hover:underline"
            >
              <LogOut size={13} /> Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SidebarDrawer;

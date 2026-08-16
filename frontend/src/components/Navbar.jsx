import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  ShoppingCart, Heart, LogOut, CheckSquare, Store, User, 
  Sun, Moon, ShieldCheck, FolderTree, Menu, Package 
} from 'lucide-react';
import SidebarDrawer from './SidebarDrawer';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [isLightMode, setIsLightMode] = useState(() => {
    return localStorage.getItem('theme') === 'light';
  });

  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add('light-mode');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.remove('light-mode');
      localStorage.setItem('theme', 'dark');
    }
  }, [isLightMode]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleTheme = () => {
    setIsLightMode(prev => !prev);
  };

  return (
    <>
      <nav className="app-header px-6">
        <div className="container mx-auto flex justify-between items-center h-16">
          <div className="flex items-center gap-4 md:gap-8">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="btn-icon text-muted hover:text-accent-primary"
              title="Open Navigation Menu"
            >
              <Menu size={22} />
            </button>

            <Link to="/" className="text-2xl font-bold flex items-center gap-2">
              <span className="text-gradient">Orbit</span>
            </Link>

            <div className="hidden md:flex gap-6">
              <Link to="/" className="flex items-center gap-2 text-muted hover:text-accent-primary transition-colors text-sm font-medium">
                <Store size={18} /> Store
              </Link>
              <Link to="/files" className="flex items-center gap-2 text-muted hover:text-accent-primary transition-colors text-sm font-medium">
                <FolderTree size={18} /> File Vault
              </Link>
              <Link to="/tasks" className="flex items-center gap-2 text-muted hover:text-accent-primary transition-colors text-sm font-medium">
                <CheckSquare size={18} /> Tasks
              </Link>
              <Link to="/orders" className="flex items-center gap-2 text-muted hover:text-accent-primary transition-colors text-sm font-medium">
                <Package size={18} /> Orders
              </Link>
              {user && user.role === 'admin' && (
                <Link to="/admin" className="flex items-center gap-1.5 text-accent-primary hover:text-accent-secondary transition-colors text-sm font-semibold">
                  <ShieldCheck size={18} /> Admin Dashboard
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme} 
              className="btn-icon text-muted" 
              title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {isLightMode ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            
            {user ? (
              <>
                <Link to="/wishlist" className="btn-icon text-muted" title="Wishlist">
                  <Heart size={20} />
                </Link>
                <Link to="/cart" className="btn-icon text-muted relative" title="Cart">
                  <ShoppingCart size={20} />
                </Link>
                <div className="flex items-center gap-3 ml-2 md:ml-4 border-l border-white/10 pl-3 md:pl-4">
                  <div className="hidden sm:flex items-center gap-2">
                    <User size={18} className="text-muted" />
                    <span className="text-sm font-semibold">{user.name}</span>
                    {user.role === 'admin' && (
                      <span className="badge bg-primary/20 text-accent-primary text-[10px] py-0.5 px-1.5 border border-primary/30">ADMIN</span>
                    )}
                  </div>
                  <button onClick={handleLogout} className="btn-icon text-danger" title="Logout">
                    <LogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex gap-2 ml-2 border-l border-white/10 pl-3">
                <Link to="/login" className="btn btn-outline text-xs md:text-sm py-1.5 md:py-2">Login</Link>
                <Link to="/register" className="btn btn-primary text-xs md:text-sm py-1.5 md:py-2">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Sidebar Drawer */}
      <SidebarDrawer 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        isLightMode={isLightMode}
        onToggleTheme={toggleTheme}
      />
    </>
  );
};

export default Navbar;

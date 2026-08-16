import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Mail, ShieldCheck, CheckCircle2, 
  Store, FolderTree, CheckSquare, Heart, ShoppingCart, Send 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    toast.success('Thank you for subscribing to catalog updates!');
    setNewsletterEmail('');
  };

  return (
    <footer className="app-footer">
      <div className="container mx-auto px-6">
        <div className="app-footer-grid">
          {/* Brand & Mission Column */}
          <div className="app-footer-brand-col">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl font-black text-gradient">Orbit</span>
              <span className="badge bg-primary/20 text-accent-primary text-[10px] border border-primary/30">Enterprise Platform</span>
            </div>
            <p className="app-footer-desc">
              Next-generation cloud marketplace and isolated file vault architecture. Built with cursor pagination, bulk spreadsheet ingestion, and real-time inventory management.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted pt-3">
              <span className="flex items-center gap-1.5 text-success font-medium">
                <ShieldCheck size={15} /> Isolated User Storage
              </span>
              <span className="flex items-center gap-1.5 text-accent-primary font-medium">
                <CheckCircle2 size={15} /> JWT Authentication
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="app-footer-col">
            <h4 className="app-footer-heading">Platform</h4>
            <ul className="app-footer-nav-list">
              <li>
                <Link to="/" className="app-footer-link">
                  <Store size={14} /> Marketplace
                </Link>
              </li>
              <li>
                <Link to="/files" className="app-footer-link">
                  <FolderTree size={14} /> File Vault
                </Link>
              </li>
              <li>
                <Link to="/tasks" className="app-footer-link">
                  <CheckSquare size={14} /> Task Board
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="app-footer-link">
                  <Heart size={14} /> Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/cart" className="app-footer-link">
                  <ShoppingCart size={14} /> Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="app-footer-col">
            <h4 className="app-footer-heading">Categories</h4>
            <ul className="app-footer-nav-list">
              <li>
                <Link to="/?category=Electronics" className="app-footer-link">
                  Electronics
                </Link>
              </li>
              <li>
                <Link to="/?category=Computers" className="app-footer-link">
                  Computers & Gear
                </Link>
              </li>
              <li>
                <Link to="/?category=Furniture" className="app-footer-link">
                  Office & Furniture
                </Link>
              </li>
              <li>
                <Link to="/?category=Fitness" className="app-footer-link">
                  Fitness & Wellness
                </Link>
              </li>
              <li>
                <Link to="/?category=Accessories" className="app-footer-link">
                  Daily Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscribe */}
          <div className="app-footer-col">
            <h4 className="app-footer-heading">Catalog Digest</h4>
            <p className="app-footer-digest-text">
              Receive updates on newly added products, inventory restocks, and bulk releases.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2 mt-2">
              <div className="search-wrapper py-2 px-3 text-xs w-full">
                <Mail size={14} className="text-muted shrink-0" />
                <input 
                  type="email" 
                  placeholder="name@example.com" 
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  required 
                />
              </div>
              <button type="submit" className="btn btn-primary py-2 text-xs font-semibold flex items-center justify-center gap-1.5">
                <Send size={12} /> Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="app-footer-bottom">
          <div>
            © {new Date().getFullYear()} Orbit / Aurora Core Systems. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <span className="hover:text-accent-primary transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-accent-primary transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-accent-primary transition-colors cursor-pointer">Security Documentation</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

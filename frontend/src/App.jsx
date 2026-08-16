import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminRoute from './components/AdminRoute';
import Tasks from './pages/Tasks';
import Store from './pages/Store';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import FilesVault from './pages/FilesVault';
import AdminDashboard from './pages/AdminDashboard';
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-layout min-h-screen flex flex-col justify-between">
          <Toaster 
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#1a1d27',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px'
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } }
            }} 
          />
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Store />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<MyOrders />} />
              <Route path="/orders/:id" element={<OrderDetails />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/files" element={<FilesVault />} />
              <Route 
                path="/admin" 
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                } 
              />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

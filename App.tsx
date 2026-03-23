
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import BrowsePage from './pages/BrowsePage';
import ItemDetailPage from './pages/ItemDetailPage';
import AddItemPage from './pages/AddItemPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SplashScreen from './components/SplashScreen';
import { User } from './types';
import { db } from './services/db';

const NavigationWrapper: React.FC<{ children: React.ReactNode, user: User | null, onLogout: () => void, onUserUpdate: (u: User) => void }> = ({ children, user, onLogout, onUserUpdate }) => {
  const location = useLocation();
  const [navigating, setNavigating] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    // Show splash on every route change
    setNavigating(true);
    const timer = setTimeout(() => {
      setNavigating(false);
      setInitialLoad(false);
    }, initialLoad ? 5000 : 2000); // 5s for first load, 2s for moves

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <>
      {navigating && <SplashScreen duration={initialLoad ? 5 : 2} />}
      <div className={`min-h-screen bg-gray-50 flex flex-col font-sans transition-opacity duration-500 ${navigating ? 'opacity-0' : 'opacity-100'}`}>
        <Navbar user={user} onLogout={onLogout} />
        
        <main className="flex-grow">
          {children}
        </main>

        <footer className="bg-white border-t border-gray-100 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-sage rounded-lg flex items-center justify-center">
                  <span className="text-white font-black">R</span>
                </div>
                <span className="text-xl font-bold font-display tracking-tight text-sage">ReWear</span>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed">
                Empowering the world to exchange style responsibly. Join our community of circular fashion lovers.
              </p>
            </div>
            
            <div className="space-y-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Platform</h4>
              <ul className="space-y-3 text-sm font-medium text-gray-600">
                <li><Link to="/browse" className="hover:text-sage transition-colors">Browse Items</Link></li>
                <li><Link to="/add" className="hover:text-sage transition-colors">List an Item</Link></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Contact Us</h4>
              <div className="space-y-2 text-sm font-bold text-gray-700">
                <p>Sahil Panchal</p>
                <p className="text-gray-400 text-xs font-medium">sahilpanchal1818@gmail.com</p>
                <p className="text-gray-400 text-xs font-medium">+91 9558647711</p>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Stay Updated</h4>
              <div className="relative group">
                <input 
                  type="email" 
                  placeholder="Your email" 
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all text-sm"
                />
                <button className="absolute right-1.5 top-1.5 bottom-1.5 bg-sage text-white px-4 rounded-lg text-xs font-bold">
                  Join
                </button>
              </div>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">
            <div>© 2026 ReWear Sustainable Fashion. All rights reserved.</div>
            <div className="flex gap-8">
              <Link to="/" className="hover:text-sage">Privacy</Link>
              <Link to="/" className="hover:text-sage">Terms</Link>
              <span className="text-gray-900 font-black">Sahil Panchal - 9558647711</span>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.init();
    const currentUser = db.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const handleLogout = () => {
    db.setCurrentUser(null);
    setUser(null);
  };

  const handleAuthChange = (newUser: User) => {
    db.setCurrentUser(newUser);
    setUser(newUser);
  };

  const handleUserUpdate = (updatedUser: User) => {
    db.setCurrentUser(updatedUser);
    setUser({ ...updatedUser });
  };

  if (loading) return null;

  return (
    <HashRouter>
      <NavigationWrapper user={user} onLogout={handleLogout} onUserUpdate={handleUserUpdate}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/item/:id" element={<ItemDetailPage user={user} />} />
          <Route 
            path="/add" 
            element={user ? <AddItemPage /> : <Navigate to="/login" state={{ from: '/add' }} />} 
          />
          <Route 
            path="/dashboard" 
            element={user ? <DashboardPage onUserUpdate={handleUserUpdate} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin" 
            element={user?.role === 'admin' ? <AdminPage /> : <Navigate to="/" />} 
          />
          <Route path="/register" element={<RegisterPage onAuthSuccess={handleAuthChange} />} />
          <Route 
            path="/login" 
            element={
              user ? (user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />) : <LoginPage onAuthSuccess={handleAuthChange} />
            } 
          />
        </Routes>
      </NavigationWrapper>
    </HashRouter>
  );
};

export default App;

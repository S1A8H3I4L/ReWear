
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, User, PlusCircle, Menu, X, Star, ShieldCheck, Bell } from 'lucide-react';
import { User as UserType } from '../types';
import { db } from '../services/db';

interface NavbarProps {
  user: UserType | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const location = useLocation();

  useEffect(() => {
    if (user) {
      // Check for items owned by this user that have pending swap requests
      const items = db.getItems().filter(i => i.ownerId === user.id);
      const swaps = db.getSwapRequests().filter(s => 
        items.some(i => i.id === s.itemId) && s.status === 'Pending'
      );
      setNotifCount(swaps.length);
    }
  }, [user, location.pathname]);

  const navLinks = [
    { name: 'Browse', path: '/browse', icon: <ShoppingBag className="w-4 h-4" /> },
    { name: 'List Item', path: '/add', icon: <PlusCircle className="w-4 h-4" /> },
  ];

  if (user?.role === 'admin') {
    navLinks.push({ name: 'Admin Panel', path: '/admin', icon: <ShieldCheck className="w-4 h-4" /> });
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-sage rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                <ShoppingBag className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold font-display tracking-tight text-sage">ReWear</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive(link.path) ? 'text-sage font-bold' : 'text-gray-500 hover:text-sage'
                }`}
              >
                {link.icon}
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/dashboard" className="relative p-2 text-gray-400 hover:text-sage transition-colors">
                  <Bell className="w-5 h-5" />
                  {notifCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white">
                      {notifCount}
                    </span>
                  )}
                </Link>
                <div className="flex items-center gap-1 bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold border border-yellow-100">
                  <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                  {user.points} pts
                </div>
                <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-gray-200 object-cover" />
                  <span className="text-sm font-bold text-gray-700">{user.name.split(' ')[0]}</span>
                </Link>
                <button 
                  onClick={onLogout}
                  className="text-xs font-black uppercase tracking-widest text-gray-300 hover:text-red-500 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-sage text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                Sign In
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-500 hover:text-sage transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 pt-2 pb-6 space-y-4 animate-in slide-in-from-top duration-300">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 text-base font-bold text-gray-600 hover:text-sage p-3 rounded-xl hover:bg-gray-50"
            >
              {link.icon}
              {link.name}
            </Link>
          ))}
          {user ? (
            <div className="pt-4 border-t border-gray-100 space-y-4">
              <div className="flex items-center justify-between px-3">
                 <div className="flex items-center gap-3">
                    <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <span className="block font-bold text-gray-900">{user.name}</span>
                      <span className="text-xs text-gray-400">{user.email}</span>
                    </div>
                 </div>
                 <div className="bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold">
                    {user.points} pts
                 </div>
              </div>
              <Link
                to="/dashboard"
                onClick={() => setIsOpen(false)}
                className="block p-3 rounded-xl text-base font-bold text-gray-600 hover:text-sage hover:bg-gray-50"
              >
                My Dashboard
              </Link>
              <button
                onClick={() => {
                  onLogout();
                  setIsOpen(false);
                }}
                className="w-full text-left p-3 rounded-xl text-base font-bold text-red-500 hover:bg-red-50"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center bg-sage text-white px-5 py-4 rounded-2xl text-base font-bold"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

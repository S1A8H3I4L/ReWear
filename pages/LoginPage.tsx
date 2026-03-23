
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { db } from '../services/db';
import { User } from '../types';

interface LoginPageProps {
  onAuthSuccess: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onAuthSuccess }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // Check for success messages from registration redirect
    if (location.state && location.state.message) {
      setSuccessMsg(location.state.message);
    }
  }, [location]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    
    const users = db.getUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) {
      setError('No account found with this email. Please register first.');
    } else if (user.password !== password) {
      // Specifically requested error message
      setError('Please write correct details.');
    } else {
      onAuthSuccess(user);
      // Redirect based on role as requested
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl border border-gray-100 p-10 space-y-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-sage"></div>
        
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-sage rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <ShoppingBag className="text-white w-8 h-8" />
          </div>
          <h2 className="text-3xl font-display font-bold text-gray-900">Welcome Back</h2>
          <p className="text-gray-500 font-medium">Sign in to join the swap revolution</p>
        </div>

        {successMsg && (
          <div className="bg-green-50 text-green-700 px-4 py-3 rounded-2xl flex items-center gap-3 text-sm font-medium border border-green-100">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {successMsg}
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl flex items-center gap-3 text-sm font-medium border border-red-100 animate-pulse">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all font-medium"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Password</label>
              <input 
                type="password" 
                required
                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all font-medium"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-sage text-white py-5 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
          >
            Sign In
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        <div className="pt-6 border-t border-gray-50 text-center">
          <p className="text-gray-500 text-sm">
            Don't have an account? {' '}
            <Link to="/register" className="text-sage font-bold hover:underline">Register now</Link>
          </p>
        </div>
      </div>
      
      {/* Help message for credentials */}
      <div className="mt-8 text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">
        Secure Community Exchange Login
      </div>
    </div>
  );
};

export default LoginPage;

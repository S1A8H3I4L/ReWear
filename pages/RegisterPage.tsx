
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Chrome, AlertCircle } from 'lucide-react';
import { db } from '../services/db';
import { User } from '../types';

interface RegisterPageProps {
  onAuthSuccess: (user: User) => void;
}

const RegisterPage: React.FC<RegisterPageProps> = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const users = db.getUsers();
    if (users.find(u => u.email === formData.email)) {
      setError('Email already registered');
      return;
    }

    const newUser: User = {
      id: 'u' + Math.random().toString(36).substr(2, 9),
      name: formData.name,
      email: formData.email,
      password: formData.password,
      points: 10, // Initial welcome points changed from 100 to 10
      avatar: `https://picsum.photos/seed/${formData.name}/200`,
      role: 'user',
      joinedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      likedItems: []
    };

    db.saveUser(newUser);
    navigate('/login', { state: { message: 'Registration successful! Welcome points (10) added. Please login to continue.' } });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full flex flex-col md:flex-row gap-8">
        <div className="flex-1 bg-white rounded-[2.5rem] shadow-xl border border-gray-100 p-10 space-y-8">
          <div className="text-center md:text-left space-y-2">
            <div className="w-12 h-12 bg-sage rounded-2xl flex items-center justify-center mb-4 shadow-md mx-auto md:mx-0">
              <ShoppingBag className="text-white w-6 h-6" />
            </div>
            <h2 className="text-3xl font-display font-bold text-gray-900">Join ReWear</h2>
            <p className="text-gray-500">Create your community profile</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl flex items-center gap-3 text-sm font-medium border border-red-100">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="grid grid-cols-1 gap-4">
            <input 
              type="text" 
              required
              placeholder="Full Name"
              className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all font-medium"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
            <input 
              type="email" 
              required
              placeholder="Email Address"
              className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all font-medium"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
            <input 
              type="password" 
              required
              placeholder="Create Password"
              className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all font-medium"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
            />
            <input 
              type="password" 
              required
              placeholder="Confirm Password"
              className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all font-medium"
              value={formData.confirmPassword}
              onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
            />

            <button 
              type="submit"
              className="w-full bg-sage text-white py-5 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl mt-4 transition-all hover:-translate-y-1"
            >
              Register
            </button>
          </form>
        </div>

        <div className="md:w-72 bg-gray-900 rounded-[2.5rem] p-10 text-white space-y-8 flex flex-col justify-center">
          <div className="space-y-4">
            <h3 className="text-xl font-display font-bold">Fast Lane</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Complete the form to start exchanging clothes. You'll start with 10 community points.
            </p>
          </div>
          <div className="pt-4 border-t border-white/10">
            <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
              Already a member? <span className="text-white font-bold underline">Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;


import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Share2, Award, ArrowRight, ShieldCheck, TrendingUp, Search, Shirt, Footprints, Watch, Briefcase } from 'lucide-react';
import ItemCard from '../components/ItemCard';
import { db } from '../services/db';
import { ClothingItem } from '../types';

const LandingPage: React.FC = () => {
  const [items, setItems] = useState<ClothingItem[]>([]);

  useEffect(() => {
    // Fetch live items from local DB
    setItems(db.getItems());
  }, []);

  const featuredItems = items
    .filter(item => item.status === 'Available')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const categories = [
    { name: 'Shirts', icon: <Shirt />, count: '2.4k items', color: 'bg-blue-50 text-blue-600' },
    { name: 'Shoes', icon: <Footprints />, count: '1.2k items', color: 'bg-orange-50 text-orange-600' },
    { name: 'Bags', icon: <Briefcase />, count: '850 items', color: 'bg-purple-50 text-purple-600' },
    { name: 'Accessories', icon: <Watch />, count: '3.1k items', color: 'bg-green-50 text-green-600' },
    { name: 'Vintage', icon: <Recycle />, count: '1.5k items', color: 'bg-yellow-50 text-yellow-600' },
    { name: 'Kids', icon: <Award />, count: '900 items', color: 'bg-pink-50 text-pink-600' },
  ];

  return (
    <div className="space-y-16 pb-20">
      {/* Search Bar / Top Nav area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search for clothes, brands, or points value..." 
            className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 rounded-3xl shadow-sm focus:outline-none focus:ring-4 focus:ring-sage/5 transition-all text-lg font-medium"
          />
        </div>
      </div>

      {/* Hero Section */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto bg-sage rounded-[3rem] p-12 md:p-20 text-white relative overflow-hidden shadow-2xl flex flex-col md:flex-row items-center gap-12">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-[url('https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80')] bg-cover opacity-20 pointer-events-none"></div>
          
          <div className="relative z-10 flex-1 space-y-8">
            <h1 className="text-5xl md:text-7xl font-display font-extrabold leading-tight">
              Swap Style, <br />
              <span className="text-white/60 italic">Not Cash.</span>
            </h1>
            <p className="text-xl text-white/80 max-w-lg leading-relaxed">
              Sustainable fashion starts here. List your unused clothes, earn points, and redeem them for fresh finds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                to="/browse"
                className="px-8 py-4 bg-white text-sage rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-xl transition-all hover:-translate-y-1"
              >
                Start Swapping
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/add"
                className="px-8 py-4 bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
              >
                List an Item
              </Link>
            </div>
          </div>
          <div className="relative z-10 hidden md:block w-72 h-96 bg-white/10 rounded-3xl backdrop-blur-md border border-white/20 p-4 transform rotate-6 shadow-2xl">
             <img src="https://picsum.photos/seed/fashion_hero/400/600" className="w-full h-full object-cover rounded-2xl" alt="Featured Hero" />
             <div className="absolute -bottom-6 -left-6 bg-yellow-400 text-yellow-900 px-6 py-3 rounded-2xl font-black shadow-xl">
               FEATURED ITEM
             </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center md:text-left">
          <h2 className="text-3xl font-display font-bold text-gray-900">Explore Categories</h2>
          <p className="text-gray-500">Find exactly what your wardrobe needs</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((cat, idx) => (
            <Link key={idx} to="/browse" className="group bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-2 text-center space-y-4">
              <div className={`w-14 h-14 ${cat.color} rounded-2xl flex items-center justify-center mx-auto transition-transform group-hover:scale-110`}>
                {cat.icon}
              </div>
              <div>
                <div className="font-bold text-gray-900">{cat.name}</div>
                <div className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">{cat.count}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently Added Section - Dynamic */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-sage font-bold mb-2">
              <TrendingUp className="w-5 h-5" />
              Community Picks
            </div>
            <h2 className="text-3xl font-display font-bold text-gray-900">Recently Added</h2>
          </div>
          <Link to="/browse" className="group flex items-center gap-2 text-sage font-bold hover:underline">
            View all listings
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        
        {featuredItems.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredItems.map(item => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white rounded-[2rem] border border-gray-100 text-gray-400 font-medium">
            No items available yet. Be the first to list!
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
         <div className="bg-gray-900 rounded-[3rem] p-12 md:p-20 text-center text-white relative overflow-hidden shadow-2xl">
            <div className="relative z-10 space-y-8">
              <h2 className="text-4xl font-display font-bold max-w-2xl mx-auto leading-tight">
                Ready to Join the Revolution?
              </h2>
              <p className="text-gray-400 text-lg max-w-xl mx-auto">
                Clean your closet, earn points, and help the environment. It's that simple.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="bg-white text-gray-900 px-10 py-5 rounded-2xl font-bold text-lg hover:shadow-xl transition-all hover:scale-105">
                  Sign Up Free
                </Link>
              </div>
            </div>
         </div>
      </section>
    </div>
  );
};

export default LandingPage;


import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Plus, Sparkles, Loader2, Info, CheckCircle2, X, Star } from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { ItemCategory, ItemCondition, ClothingItem, Notification } from '../types';
import { db } from '../services/db';

const AddItemPage: React.FC = () => {
  const navigate = useNavigate();
  const user = db.getCurrentUser();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Unisex' as ItemCategory,
    size: '',
    condition: 'Gently Used' as ItemCondition,
    description: '',
    tags: [] as string[],
    points: 100
  });

  const categories: ItemCategory[] = ['Men', 'Women', 'Unisex', 'Kids', 'Accessories'];
  const conditions: ItemCondition[] = ['New with tags', 'Like New', 'Gently Used', 'Well Loved'];

  if (user?.isBlocked) {
    return (
      <div className="max-w-md mx-auto py-32 text-center space-y-6 px-4">
        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <X className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-display font-bold">Account Blocked</h2>
        <p className="text-gray-500">Your account has been restricted by an administrator. You cannot list new items.</p>
        <button onClick={() => navigate('/dashboard')} className="text-sage font-bold underline">Back to Dashboard</button>
      </div>
    );
  }

  const handleGeminiOptimize = async () => {
    if (!form.title) return alert('Please enter a title first!');
    setLoading(true);
    const result = await geminiService.optimizeListing(form.title, form.category, form.condition);
    if (result) {
      setForm(prev => ({
        ...prev,
        description: result.description,
        tags: result.tags
      }));
      
      const pointResult = await geminiService.suggestPoints(form.title, result.description, form.condition);
      if (pointResult) {
        setForm(prev => ({ ...prev, points: pointResult.suggestedPoints }));
      }
    }
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const itemId = 'i' + Math.random().toString(36).substr(2, 9);
    const newItem: ClothingItem = {
      id: itemId,
      title: form.title,
      description: form.description,
      category: form.category,
      size: form.size,
      condition: form.condition,
      points: form.points,
      images: [`https://picsum.photos/seed/${form.title}/800/1000`],
      ownerId: user.id,
      ownerName: user.name,
      status: 'Available',
      tags: form.tags,
      createdAt: new Date().toISOString()
    };

    db.saveItem(newItem);
    
    // Reward points for listing
    const updatedUser = { ...user, points: user.points + 5 };
    db.updateUser(updatedUser);

    db.addNotification({
      id: 'n' + Math.random().toString(36).substr(2, 9),
      userId: user.id,
      type: 'POINTS',
      title: 'Item Listed!',
      message: `Your item "${form.title}" is now live. You earned 5 points!`,
      pointsChange: 5,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    setSuccess(true);
    setTimeout(() => navigate('/dashboard'), 2000);
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto py-32 text-center space-y-6 px-4">
        <div className="w-24 h-24 bg-sage rounded-full flex items-center justify-center mx-auto text-white shadow-2xl animate-bounce">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h2 className="text-4xl font-display font-bold text-gray-900">Live & Available!</h2>
        <p className="text-gray-500">Your item is now visible to the community on the Browse and Home pages.</p>
        <div className="text-sm font-bold text-sage animate-pulse">Returning to dashboard...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-display font-bold text-gray-900 mb-2">List an Item</h1>
        <p className="text-gray-500">Set your own point value. Honest pricing helps our community grow.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest">Item Photos</label>
            <div className="grid grid-cols-2 gap-3">
              <div className="aspect-square bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center text-gray-400 hover:border-sage hover:text-sage transition-all cursor-pointer group">
                <Camera className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold">Main Photo</span>
              </div>
              <div className="aspect-square bg-gray-100 rounded-3xl flex items-center justify-center text-gray-300">
                <Plus className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-sage/5 p-6 rounded-[2rem] border border-sage/10 space-y-4">
             <div className="flex items-center gap-2 text-sage font-bold">
               <Star className="w-5 h-5 fill-current" />
               Listing Reward
             </div>
             <p className="text-xs text-gray-600 leading-relaxed">
               Earn <span className="font-bold text-sage">5 points</span> instantly for every item you list. Your items go live immediately!
             </p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-6 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Item Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Oversized Linen Shirt"
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all font-medium"
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Category</label>
                <select
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl appearance-none font-bold"
                  value={form.category}
                  onChange={e => setForm({...form, category: e.target.value as ItemCategory})}
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Size</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. XL"
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none font-bold"
                  value={form.size}
                  onChange={e => setForm({...form, size: e.target.value})}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Point Price (Set by You)</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="number"
                    required
                    min="1"
                    max="5000"
                    className="w-full px-5 py-4 bg-yellow-50 border border-yellow-100 rounded-2xl focus:outline-none font-black text-yellow-700 text-2xl"
                    value={form.points}
                    onChange={e => setForm({...form, points: parseInt(e.target.value) || 0})}
                  />
                  <div className="text-gray-400 text-[10px] font-black uppercase tracking-widest leading-tight w-24">Community Exchange Value</div>
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <div className="flex items-center justify-between">
                 <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Description</label>
                 <button
                   type="button"
                   onClick={handleGeminiOptimize}
                   disabled={loading || !form.title}
                   className="flex items-center gap-2 text-xs font-bold text-sage bg-sage/5 px-3 py-1.5 rounded-full border border-sage/10 hover:bg-sage/10 disabled:opacity-50"
                 >
                   {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                   AI Writing
                 </button>
              </div>
              <textarea
                rows={4}
                required
                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl resize-none font-medium"
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-sage text-white py-6 rounded-[2rem] font-bold text-xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            Publish Listing (+5 Pts)
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddItemPage;

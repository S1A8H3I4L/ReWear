
import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, Trash2, User as UserIcon, AlertCircle, Check, X, Search, Info, Slash } from 'lucide-react';
import { db } from '../services/db';
import { ClothingItem, User as UserType, Notification } from '../types';

const AdminPage: React.FC = () => {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [activeTab, setActiveTab] = useState<'listings' | 'users'>('listings');
  
  // Moderation States
  const [targetItem, setTargetItem] = useState<ClothingItem | null>(null);
  const [targetUser, setTargetUser] = useState<UserType | null>(null);
  const [moderationMsg, setModerationMsg] = useState('');
  
  // Automated community penalty
  const FIXED_PENALTY = 20;

  useEffect(() => {
    setItems(db.getItems());
    setUsers(db.getUsers());
  }, []);

  const handleReportAction = () => {
    if (!targetItem) return;

    // 1. Remove Item
    db.updateItemStatus(targetItem.id, 'Removed');
    
    // 2. Penalize User Points automatically
    const user = db.getUsers().find(u => u.id === targetItem.ownerId);
    if (user) {
      const updatedUser = { ...user, points: user.points - FIXED_PENALTY };
      db.updateUser(updatedUser);
      
      // 3. Send Notification explaining the deduction
      db.addNotification({
        id: 'n' + Math.random().toString(36).substr(2, 9),
        userId: user.id,
        type: 'PENALTY',
        title: 'Listing Removed by Admin',
        message: `Your item "${targetItem.title}" was removed. Admin Note: ${moderationMsg || 'Violation of community standards.'}`,
        pointsChange: -FIXED_PENALTY,
        relatedItemId: targetItem.id,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    setTargetItem(null);
    setModerationMsg('');
    setItems(db.getItems());
  };

  const handleBlockUserAction = () => {
    if (!targetUser) return;

    const updatedUser = { ...targetUser, isBlocked: !targetUser.isBlocked };
    
    if (!targetUser.isBlocked) {
      updatedUser.points = updatedUser.points - 100; // Account block penalty
    }

    db.updateUser(updatedUser);
    
    db.addNotification({
      id: 'n' + Math.random().toString(36).substr(2, 9),
      userId: targetUser.id,
      type: 'SYSTEM',
      title: !targetUser.isBlocked ? 'Account Blocked' : 'Account Reinstated',
      message: !targetUser.isBlocked 
        ? `Community privileges revoked. Reason: ${moderationMsg || 'Repeated violations.'}` 
        : 'Community privileges reinstated. Welcome back.',
      pointsChange: !targetUser.isBlocked ? -100 : 0,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    setTargetUser(null);
    setModerationMsg('');
    setUsers(db.getUsers());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-display font-black text-gray-900 tracking-tighter uppercase">Admin Control</h1>
          <p className="text-gray-500 font-medium">Protecting the ReWear ecosystem from bad actors.</p>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-2xl shadow-inner">
          <button 
            onClick={() => setActiveTab('listings')} 
            className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'listings' ? 'bg-white text-sage shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Listings
          </button>
          <button 
            onClick={() => setActiveTab('users')} 
            className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'users' ? 'bg-white text-sage shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Users
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {activeTab === 'listings' && (
            items.filter(i => i.status !== 'Removed').length > 0 ? (
              items.filter(i => i.status !== 'Removed').map(item => (
                <div key={item.id} className="p-8 flex flex-col md:flex-row items-center gap-8 hover:bg-gray-50/50 transition-all group">
                  <div className="relative">
                    <img src={item.images[0]} className="w-20 h-20 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h4 className="font-bold text-lg text-gray-900">{item.title}</h4>
                    <p className="text-sm text-gray-400">Owner: {item.ownerName} • {item.points} pts</p>
                  </div>
                  <button 
                    onClick={() => setTargetItem(item)}
                    className="flex items-center gap-2 px-8 py-4 bg-red-50 text-red-600 rounded-2xl text-[10px] font-black uppercase hover:bg-red-600 hover:text-white transition-all shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" /> Penalize & Remove
                  </button>
                </div>
              ))
            ) : (
              <div className="py-32 text-center text-gray-300 font-bold uppercase tracking-widest text-xs">Clear Workspace</div>
            )
          )}

          {activeTab === 'users' && users.map(u => (
            <div key={u.id} className="p-8 flex flex-col md:flex-row items-center gap-8">
              <img src={u.avatar} className="w-16 h-16 rounded-[1.5rem] object-cover" />
              <div className="flex-1 text-center md:text-left">
                <h4 className="font-bold text-xl text-gray-900">{u.name}</h4>
                <p className={`text-sm font-black ${u.points < 0 ? 'text-red-500' : 'text-sage'}`}>{u.points} Points Balance</p>
              </div>
              <button 
                onClick={() => { setTargetUser(u); setModerationMsg(''); }}
                className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase shadow-sm transition-all ${u.isBlocked ? 'bg-green-50 text-green-600 hover:bg-green-600 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
              >
                {u.isBlocked ? 'Unblock' : 'Block & Penalize'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Item Penalty Modal */}
      {targetItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3.5rem] p-12 max-w-md w-full shadow-2xl relative">
            <h3 className="text-2xl font-black mb-6 text-gray-900 flex items-center gap-3">
              <ShieldAlert className="text-red-600 w-8 h-8" />
              Confirm Removal
            </h3>
            <div className="p-5 bg-red-50 text-red-700 rounded-2xl text-xs font-bold border border-red-100 mb-8">
              This will deduct <span className="font-black">20 points</span> from {targetItem.ownerName}'s account and hide the listing immediately.
            </div>
            
            <div className="space-y-4">
               <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Administrative Note</label>
               <textarea 
                className="w-full p-5 bg-gray-50 border border-gray-100 rounded-[2rem] h-32 outline-none font-medium focus:ring-4 focus:ring-red-50 transition-all"
                placeholder="Reason for removal (displayed to user)..."
                value={moderationMsg}
                onChange={e => setModerationMsg(e.target.value)}
               />
            </div>

            <div className="flex flex-col gap-3 mt-10">
               <button onClick={handleReportAction} className="w-full py-5 bg-red-600 text-white rounded-[2rem] font-black shadow-xl hover:scale-105 active:scale-95 transition-all">Submit Penalty</button>
               <button onClick={() => setTargetItem(null)} className="w-full py-5 text-gray-400 font-bold hover:text-gray-600">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* User Block Modal */}
      {targetUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3.5rem] p-12 max-w-md w-full shadow-2xl">
            <h3 className="text-3xl font-black mb-6 text-gray-900">{targetUser.isBlocked ? 'Activate' : 'Restrict'} Account</h3>
            <p className="text-gray-500 mb-8">Blocking a user automatically deducts <span className="text-red-600 font-bold">100 points</span> and restricts all app functions.</p>
            <div className="flex flex-col gap-3 mt-10">
               <button onClick={handleBlockUserAction} className={`w-full py-5 text-white rounded-[2rem] font-black shadow-xl transition-all hover:scale-105 ${targetUser.isBlocked ? 'bg-green-600' : 'bg-red-600'}`}>
                 {targetUser.isBlocked ? 'Restore Privileges' : 'Block Account (-100 Pts)'}
               </button>
               <button onClick={() => setTargetUser(null)} className="w-full py-5 text-gray-400 font-bold hover:text-gray-600">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;


import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, RefreshCw, Star, Settings, ExternalLink, Package, Clock, ChevronRight, Check, Save, Bell, X, ShieldAlert, AlertCircle, Trash2, Mail, Lock, User as UserIcon } from 'lucide-react';
import { db } from '../services/db';
import { ClothingItem, User, SwapRequest, Notification } from '../types';
import ItemCard from '../components/ItemCard';

interface DashboardPageProps {
  onUserUpdate: (user: User) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ onUserUpdate }) => {
  const user = db.getCurrentUser();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'listings' | 'swaps' | 'points' | 'notifications'>('notifications');
  const [myListings, setMyListings] = useState<ClothingItem[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [swapRequests, setSwapRequests] = useState<SwapRequest[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: user?.password || ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      const items = db.getItems().filter(i => i.ownerId === user.id);
      setMyListings(items);
      setNotifications(db.getNotifications(user.id));
      
      const allSwaps = db.getSwapRequests();
      const myItemIds = items.map(i => i.id);
      setSwapRequests(allSwaps.filter(s => myItemIds.includes(s.itemId)));
      
      setEditForm({
        name: user.name,
        email: user.email,
        password: user.password || ''
      });
    }
  }, [user?.id, activeTab]);

  if (!user) return null;

  const handleAction = (requestId: string, approve: boolean) => {
    const status = approve ? 'Accepted' : 'Rejected';
    db.updateSwapRequest(requestId, status);
    
    // Notify Requester
    const request = db.getSwapRequests().find(s => s.id === requestId);
    if (request) {
      const item = db.getItems().find(i => i.id === request.itemId);
      db.addNotification({
        id: 'n' + Math.random().toString(36).substr(2, 9),
        userId: request.requesterId,
        type: 'SWAP_UPDATE',
        title: `Swap ${status}!`,
        message: `${user.name} has ${status.toLowerCase()} your request for "${item?.title}".`,
        relatedItemId: item?.id,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
    
    // Refresh
    setSwapRequests(db.getSwapRequests().filter(s => myListings.some(i => i.id === s.itemId)));
  };

  const handleUpdateProfile = () => {
    setIsSaving(true);
    const updatedUser = { 
      ...user, 
      name: editForm.name,
      email: editForm.email,
      password: editForm.password
    };
    db.updateUser(updatedUser);
    onUserUpdate(updatedUser);
    setTimeout(() => {
      setIsSaving(false);
      setShowSettings(false);
    }, 500);
  };

  const handleMarkRead = (notifId: string) => {
    db.markNotifRead(notifId);
    setNotifications(db.getNotifications(user.id));
  };

  const getUnreadCount = () => notifications.filter(n => !n.isRead).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-700">
      {user.isBlocked && (
        <div className="mb-10 p-8 bg-red-50 border-2 border-red-200 rounded-[3rem] flex flex-col md:flex-row items-center gap-6 text-red-700 shadow-lg shadow-red-100/50">
          <div className="w-16 h-16 bg-red-100 rounded-3xl flex items-center justify-center shrink-0">
             <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="text-center md:text-left">
            <h3 className="font-display font-black text-2xl tracking-tight">Account Restricted</h3>
            <p className="font-medium opacity-80 max-w-2xl">Your community privileges have been limited by an administrator. Listings and swaps are currently disabled.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-sage group-hover:h-2 transition-all"></div>
            <div className="relative inline-block mt-4">
              <img src={user.avatar} className="w-32 h-32 rounded-[2.5rem] object-cover mx-auto shadow-2xl border-4 border-white" alt="Profile" />
              <button 
                onClick={() => setShowSettings(!showSettings)} 
                className={`absolute -bottom-2 -right-2 p-3 rounded-2xl shadow-xl transition-all ${showSettings ? 'bg-orange-500 rotate-90' : 'bg-sage hover:scale-110'} text-white`}
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mt-6">
              <h2 className="text-2xl font-display font-bold text-gray-900">{user.name}</h2>
              <div className="flex items-center justify-center gap-2 mt-1">
                <Star className={`w-3.5 h-3.5 ${user.points < 0 ? 'text-red-500' : 'text-yellow-500'} fill-current`} />
                <span className={`text-sm font-black uppercase tracking-widest ${user.points < 0 ? 'text-red-500' : 'text-gray-400'}`}>
                  {user.points} Points
                </span>
              </div>
            </div>

            {showSettings && (
              <div className="mt-8 pt-8 border-t border-gray-100 text-left space-y-4 animate-in slide-in-from-top-4 duration-300">
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                    <div>
                      <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest block mb-2 flex items-center gap-1">
                        <UserIcon className="w-3 h-3" /> Edit Name
                      </label>
                      <input 
                        type="text"
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold focus:ring-4 focus:ring-sage/5 outline-none transition-all"
                        value={editForm.name}
                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest block mb-2 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> Edit Email
                      </label>
                      <input 
                        type="email"
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold focus:ring-4 focus:ring-sage/5 outline-none transition-all"
                        value={editForm.email}
                        onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest block mb-2 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Update Password
                      </label>
                      <input 
                        type="password"
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold focus:ring-4 focus:ring-sage/5 outline-none transition-all"
                        placeholder="••••••••"
                        value={editForm.password}
                        onChange={(e) => setEditForm({...editForm, password: e.target.value})}
                      />
                    </div>
                    <button 
                      onClick={handleUpdateProfile} 
                      disabled={isSaving}
                      className="w-full py-3 bg-sage text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-50"
                    >
                      {isSaving ? <Check className="w-5 h-5 animate-bounce" /> : <Save className="w-5 h-5" />}
                      Update Account
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <nav className="bg-white p-4 rounded-[3rem] shadow-sm border border-gray-100 space-y-2">
            {[
              { id: 'notifications', label: 'Updates', icon: <Bell className="w-5 h-5" />, badge: getUnreadCount() },
              { id: 'listings', label: 'My Closet', icon: <ShoppingBag className="w-5 h-5" /> },
              { id: 'points', label: 'Balance', icon: <Star className="w-5 h-5" /> },
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center justify-between px-6 py-5 rounded-2xl text-sm font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-sage text-white shadow-xl translate-x-1' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}
              >
                <div className="flex items-center gap-4">
                  {tab.icon}
                  {tab.label}
                </div>
                {tab.badge ? <span className="bg-red-500 text-white text-[10px] px-2 py-1 rounded-full font-black shadow-sm">{tab.badge}</span> : <ChevronRight className={`w-4 h-4 transition-opacity ${activeTab === tab.id ? 'opacity-100' : 'opacity-0'}`} />}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-[4rem] p-12 shadow-sm border border-gray-100 min-h-[600px] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 pointer-events-none opacity-[0.03]">
               <ShoppingBag className="w-96 h-96 rotate-12" />
            </div>

            {activeTab === 'notifications' && (
              <div className="space-y-8 relative z-10">
                <div className="flex justify-between items-end">
                  <div>
                    <h3 className="text-3xl font-display font-black text-gray-900">Activity Feed</h3>
                    <p className="text-gray-500 font-medium">Real-time updates on your community standing.</p>
                  </div>
                </div>
                
                {notifications.length > 0 ? (
                  <div className="space-y-4">
                    {notifications.map(n => (
                      <div key={n.id} className={`p-8 rounded-[2.5rem] border transition-all ${n.isRead ? 'bg-gray-50/50 border-gray-100' : 'bg-white border-sage/10 shadow-xl shadow-sage/5 ring-1 ring-sage/5'}`}>
                        <div className="flex justify-between items-start gap-6">
                          <div className="flex-1">
                             <div className="flex items-center gap-3 mb-3">
                               <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm ${
                                 n.type === 'PENALTY' ? 'bg-red-50 text-red-600' : 
                                 n.type === 'POINTS' ? 'bg-yellow-50 text-yellow-600' : 
                                 n.type === 'SWAP_REQUEST' ? 'bg-blue-50 text-blue-600' : 'bg-sage/5 text-sage'
                               }`}>
                                 {n.type === 'PENALTY' ? <ShieldAlert className="w-5 h-5" /> : 
                                  n.type === 'POINTS' ? <Star className="w-5 h-5 fill-current" /> : 
                                  n.type === 'SWAP_REQUEST' ? <RefreshCw className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                               </div>
                               <h4 className="font-black text-gray-900 uppercase tracking-wide">{n.title}</h4>
                             </div>
                             <p className="text-sm font-medium text-gray-600 leading-relaxed mb-4">{n.message}</p>
                             
                             <div className="flex items-center gap-3">
                               {n.pointsChange !== undefined && (
                                 <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm border ${n.pointsChange < 0 ? 'bg-red-600 text-white border-red-700' : 'bg-sage text-white border-sage'}`}>
                                   {n.pointsChange < 0 ? '' : '+'}{n.pointsChange} POINTS
                                 </span>
                               )}
                               <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{new Date(n.createdAt).toLocaleDateString()}</span>
                             </div>
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                             {!n.isRead && (
                               <button 
                                 onClick={() => handleMarkRead(n.id)} 
                                 className="w-10 h-10 bg-gray-50 hover:bg-sage hover:text-white rounded-2xl flex items-center justify-center transition-all shadow-sm"
                               >
                                 <Check className="w-5 h-5" />
                               </button>
                             )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-40 text-center text-gray-300">No activity yet</div>
                )}
              </div>
            )}

            {activeTab === 'listings' && (
               <div className="space-y-10 relative z-10">
                 <div className="flex justify-between items-center">
                    <h3 className="text-3xl font-display font-black text-gray-900">My Closet</h3>
                    <Link to="/add" className="bg-sage text-white px-8 py-4 rounded-2xl font-bold text-sm shadow-xl hover:-translate-y-1 transition-all">List New Item</Link>
                 </div>
                 {myListings.length > 0 ? (
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                     {myListings.map(item => (
                       <div key={item.id} className="relative">
                         <ItemCard item={item} />
                         {item.status === 'Removed' && (
                           <div className="absolute inset-0 bg-red-600/10 backdrop-blur-[2px] rounded-2xl flex items-center justify-center p-4">
                              <div className="bg-white px-4 py-2 rounded-xl shadow-2xl flex items-center gap-2 border border-red-100">
                                <Trash2 className="w-4 h-4 text-red-600" />
                                <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">Removed by Admin</span>
                              </div>
                           </div>
                         )}
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="py-40 text-center space-y-6">
                      <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-gray-200">
                         <Package className="w-10 h-10 text-gray-300" />
                      </div>
                      <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Your closet is currently empty</p>
                      <Link to="/add" className="text-sage font-black text-sm uppercase tracking-widest underline decoration-2 underline-offset-8">Start Listing Items</Link>
                   </div>
                 )}
               </div>
            )}

            {activeTab === 'points' && (
               <div className="py-12 space-y-12 text-center relative z-10 animate-in zoom-in duration-500">
                 <div className="space-y-4">
                   <h3 className="text-3xl font-display font-black text-gray-900">Exchange Points</h3>
                   <p className="text-gray-500 max-w-sm mx-auto">Your balance can go below zero if community rules are broken. Earn points back by listing quality items.</p>
                 </div>
                 
                 <div className="relative inline-block">
                    <div className={`text-[10rem] font-display font-black leading-none tracking-tighter ${user.points < 0 ? 'text-red-600' : 'text-sage'}`}>{user.points}</div>
                    <div className={`absolute -top-4 -right-8 w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-2xl rotate-12 border-4 border-white ${user.points < 0 ? 'bg-red-500' : 'bg-yellow-400'}`}>
                      {user.points < 0 ? <ShieldAlert className="w-10 h-10 text-white" /> : <Star className="w-10 h-10 text-yellow-900 fill-current" />}
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
                   {[
                     { label: 'Start', value: '10', desc: 'Welcome Pts' },
                     { label: 'Listing', value: '+5', desc: 'Per Item' },
                     { label: 'Violation', value: '-20', desc: 'Removal Penalty' }
                   ].map(stat => (
                     <div key={stat.label} className="p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100">
                       <div className={`text-3xl font-black ${stat.value.startsWith('-') ? 'text-red-500' : 'text-sage'}`}>{stat.value}</div>
                       <div className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mt-2">{stat.desc}</div>
                     </div>
                   ))}
                 </div>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

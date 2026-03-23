
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Share2, Heart, Shield, RefreshCw, Star, Check, Info, AlertCircle } from 'lucide-react';
import ItemCard from '../components/ItemCard';
import { db } from '../services/db';
import { User, SwapRequest, Notification } from '../types';

interface ItemDetailPageProps {
  user: User | null;
}

const ItemDetailPage: React.FC<ItemDetailPageProps> = ({ user: initialUser }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(initialUser);
  const items = db.getItems();
  const item = items.find(i => i.id === id);
  const [activeImage, setActiveImage] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [exchangeSuccess, setExchangeSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && id) {
      setIsLiked(user.likedItems?.includes(id) || false);
    }
  }, [user, id]);

  if (!item) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <h2 className="text-2xl font-bold">Item not found</h2>
        <Link to="/browse" className="text-sage font-bold underline">Back to Browse</Link>
      </div>
    );
  }

  const handleLike = () => {
    if (!user) {
      navigate('/login', { state: { from: `/item/${id}` } });
      return;
    }
    if (user.likedItems?.includes(item.id)) return;

    const updatedLiked = [...(user.likedItems || []), item.id];
    const updatedUser = { ...user, likedItems: updatedLiked, points: user.points + 1 };
    
    db.updateUser(updatedUser);
    setUser(updatedUser);
    setIsLiked(true);

    db.addNotification({
      id: 'n' + Math.random().toString(36).substr(2, 9),
      userId: user.id,
      type: 'POINTS',
      title: 'Point Earned!',
      message: `You earned 1 point for liking "${item.title}".`,
      pointsChange: 1,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  };

  const handleExchange = () => {
    if (!user) {
      navigate('/login', { state: { from: `/item/${id}`, message: 'Please login to request a swap!' } });
      return;
    }
    if (user.isBlocked) {
      setError("Your account is restricted. You cannot initiate swaps.");
      return;
    }
    if (user.id === item.ownerId) {
      setError("You can't swap your own item!");
      return;
    }

    const newRequest: SwapRequest = {
      id: 'sr' + Math.random().toString(36).substr(2, 9),
      itemId: item.id,
      requesterId: user.id,
      requesterName: user.name,
      status: 'Pending',
      message: `Hi ${item.ownerName}, I'm interested in your ${item.title}!`,
      createdAt: new Date().toISOString()
    };

    db.saveSwapRequest(newRequest);
    
    // Add Notification for Item Owner
    db.addNotification({
      id: 'n' + Math.random().toString(36).substr(2, 9),
      userId: item.ownerId,
      type: 'SWAP_REQUEST',
      title: 'New Swap Request!',
      message: `${user.name} wants to swap for your "${item.title}".`,
      relatedItemId: item.id,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    setExchangeSuccess(true);
    setTimeout(() => {
      setExchangeSuccess(false);
      navigate('/dashboard');
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 animate-in fade-in">
      <div className="flex items-center justify-between">
        <Link to="/browse" className="inline-flex items-center gap-2 text-gray-500 hover:text-sage font-bold">
          <ChevronLeft className="w-4 h-4" />
          Back to browse
        </Link>
        <div className="flex gap-2">
          <button 
            onClick={handleLike}
            disabled={isLiked}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${isLiked ? 'bg-red-50 border-red-100 text-red-500' : 'bg-white border-gray-100 text-gray-400 hover:text-red-500'}`}
          >
            <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        <div className="space-y-6">
          <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl relative border-8 border-white">
            <img src={item.images[activeImage]} className="w-full h-full object-cover" />
            {item.status === 'Available' && (
              <div className="absolute top-6 left-6 bg-green-500 text-white px-4 py-1.5 rounded-full text-[10px] font-black shadow-lg">
                AVAILABLE NOW
              </div>
            )}
          </div>
        </div>

        <div className="space-y-10">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-display font-black text-gray-900">{item.title}</h1>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-yellow-400 text-yellow-900 px-4 py-2 rounded-xl text-sm font-black">
                <Star className="w-4 h-4 fill-current" />
                {item.points} pts
              </div>
              <div className="bg-sage/10 text-sage px-4 py-2 rounded-xl text-sm font-bold">{item.condition}</div>
            </div>
          </div>

          <p className="text-gray-600 text-lg leading-relaxed">{item.description}</p>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-bold border border-red-100">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}

          <div className="space-y-4">
             {exchangeSuccess ? (
               <div className="bg-sage p-8 rounded-[2.5rem] flex items-center gap-6 text-white shadow-2xl">
                  <Check className="w-8 h-8" />
                  <div>
                    <h4 className="font-bold text-2xl">Request Sent!</h4>
                    <p className="opacity-80">The owner will review your request shortly.</p>
                  </div>
               </div>
             ) : (
               <button 
                  onClick={handleExchange}
                  className="w-full bg-sage text-white py-6 rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 shadow-xl hover:-translate-y-1 active:scale-95 transition-all"
               >
                 <RefreshCw className="w-6 h-6" />
                 Request Swap
               </button>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailPage;

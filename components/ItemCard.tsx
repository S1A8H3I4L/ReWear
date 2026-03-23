
import React from 'react';
import { Link } from 'react-router-dom';
import { Tag, Star, ArrowRight } from 'lucide-react';
import { ClothingItem } from '../types';

interface ItemCardProps {
  item: ClothingItem;
}

const ItemCard: React.FC<ItemCardProps> = ({ item }) => {
  return (
    <Link to={`/item/${item.id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={item.images[0]}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <span className="bg-white/90 backdrop-blur-sm text-xs font-bold px-2.5 py-1 rounded-full text-gray-700 shadow-sm border border-white/50">
            {item.category}
          </span>
        </div>
        <div className="absolute bottom-3 right-3">
           <div className="flex items-center gap-1 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-lg text-xs font-black shadow-lg">
             <Star className="w-3 h-3 fill-yellow-900" />
             {item.points}
           </div>
        </div>
        {item.status === 'Pending' && (
           <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
             <span className="bg-white text-gray-900 text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full">
               Under Review
             </span>
           </div>
        )}
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-display font-semibold text-gray-800 line-clamp-1 group-hover:text-sage transition-colors">{item.title}</h3>
          <span className="text-[10px] uppercase tracking-tighter text-gray-400 font-bold bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">
            {item.size}
          </span>
        </div>
        
        <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
          <Tag className="w-3 h-3" />
          <span>{item.condition}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
           <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-gray-200 overflow-hidden">
                <img src={`https://picsum.photos/seed/${item.ownerId}/50`} alt={item.ownerName} className="w-full h-full object-cover" />
              </div>
              <span className="text-[10px] font-medium text-gray-400 truncate max-w-[80px]">@{item.ownerName.split(' ')[0].toLowerCase()}</span>
           </div>
           <span className="flex items-center gap-1 text-xs font-semibold text-sage">
             Details
             <ArrowRight className="w-3 h-3" />
           </span>
        </div>
      </div>
    </Link>
  );
};

export default ItemCard;

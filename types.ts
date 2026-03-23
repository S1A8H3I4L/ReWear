
export type ItemStatus = 'Pending' | 'Available' | 'Swapped' | 'Archived' | 'Removed';
export type ItemCondition = 'New with tags' | 'Like New' | 'Gently Used' | 'Well Loved';
export type ItemCategory = 'Men' | 'Women' | 'Unisex' | 'Kids' | 'Accessories';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  points: number;
  avatar: string;
  role: 'user' | 'admin';
  joinedAt: string;
  isBlocked?: boolean;
  likedItems?: string[]; // Track which items user has liked for points
}

export interface ClothingItem {
  id: string;
  title: string;
  description: string;
  category: ItemCategory;
  size: string;
  condition: ItemCondition;
  points: number;
  images: string[];
  ownerId: string;
  ownerName: string;
  status: ItemStatus;
  tags: string[];
  createdAt: string;
}

export interface SwapRequest {
  id: string;
  itemId: string;
  requesterId: string;
  requesterName: string;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Completed';
  message: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'SWAP_REQUEST' | 'SWAP_UPDATE' | 'PENALTY' | 'SYSTEM' | 'POINTS';
  title: string;
  message: string;
  relatedItemId?: string;
  pointsChange?: number;
  isRead: boolean;
  createdAt: string;
}

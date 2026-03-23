
import { ClothingItem, User } from './types';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Sarah Green',
    email: 'sarah@example.com',
    password: 'password123',
    points: 450,
    avatar: 'https://picsum.photos/seed/sarah/200',
    role: 'user',
    joinedAt: 'Oct 15, 2023'
  },
  {
    id: 'admin_sahil',
    name: 'Sahil',
    email: 'sahilpanchal1818@gmail.com',
    password: 'Sahil@181818',
    points: 1000,
    avatar: 'https://picsum.photos/seed/sahil/200',
    role: 'admin',
    joinedAt: 'Jan 01, 2023'
  }
];

export const MOCK_ITEMS: ClothingItem[] = [
  {
    id: 'i1',
    title: 'Vintage Denim Jacket',
    description: 'A classic 90s oversized denim jacket in excellent condition. Perfect for layering.',
    category: 'Unisex',
    size: 'L',
    condition: 'Like New',
    points: 120,
    images: ['https://picsum.photos/seed/denim/800/1000', 'https://picsum.photos/seed/denim2/800/1000'],
    ownerId: 'u1',
    ownerName: 'Sarah Green',
    status: 'Available',
    tags: ['vintage', 'denim', '90s'],
    createdAt: '2024-03-01'
  },
  {
    id: 'i2',
    title: 'Floral Summer Dress',
    description: 'Lightweight cotton dress with a beautiful floral print. Only worn twice.',
    category: 'Women',
    size: 'M',
    condition: 'Gently Used',
    points: 85,
    images: ['https://picsum.photos/seed/dress/800/1000'],
    ownerId: 'u1',
    ownerName: 'Sarah Green',
    status: 'Available',
    tags: ['summer', 'floral', 'dress'],
    createdAt: '2024-03-02'
  }
];


import { User, ClothingItem, SwapRequest, Notification } from '../types';
import { MOCK_USERS, MOCK_ITEMS } from '../constants';

const USERS_KEY = 'rewear_users';
const ITEMS_KEY = 'rewear_items';
const SWAPS_KEY = 'rewear_swaps';
const NOTIFS_KEY = 'rewear_notifs';
const SESSION_KEY = 'rewear_session';

export const db = {
  init: () => {
    if (!localStorage.getItem(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify(MOCK_USERS));
    }
    if (!localStorage.getItem(ITEMS_KEY)) {
      localStorage.setItem(ITEMS_KEY, JSON.stringify(MOCK_ITEMS));
    }
    if (!localStorage.getItem(SWAPS_KEY)) {
      localStorage.setItem(SWAPS_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(NOTIFS_KEY)) {
      localStorage.setItem(NOTIFS_KEY, JSON.stringify([]));
    }
  },

  // User Operations
  getUsers: (): User[] => JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),
  
  saveUser: (user: User) => {
    const users = db.getUsers();
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  },

  updateUser: (updatedUser: User) => {
    const users = db.getUsers().map(u => u.id === updatedUser.id ? updatedUser : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    // Update session if it's the current user
    const current = db.getCurrentUser();
    if (current && current.id === updatedUser.id) {
      db.setCurrentUser(updatedUser);
    }
  },

  // Auth Session
  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  },

  getCurrentUser: (): User | null => {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  },

  // Item Operations
  getItems: (): ClothingItem[] => JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]'),
  
  saveItem: (item: ClothingItem) => {
    const items = db.getItems();
    localStorage.setItem(ITEMS_KEY, JSON.stringify([item, ...items]));
  },

  updateItemStatus: (id: string, status: ClothingItem['status']) => {
    const items = db.getItems().map(item => 
      item.id === id ? { ...item, status } : item
    );
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
  },

  // Notification Operations
  getNotifications: (userId: string): Notification[] => {
    const all: Notification[] = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]');
    return all.filter(n => n.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  addNotification: (notif: Notification) => {
    const all: Notification[] = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]');
    localStorage.setItem(NOTIFS_KEY, JSON.stringify([notif, ...all]));
  },

  markNotifRead: (id: string) => {
    const all: Notification[] = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]');
    const updated = all.map(n => n.id === id ? { ...n, isRead: true } : n);
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(updated));
  },

  // Swap Requests
  getSwapRequests: (): SwapRequest[] => JSON.parse(localStorage.getItem(SWAPS_KEY) || '[]'),
  
  saveSwapRequest: (request: SwapRequest) => {
    const swaps = db.getSwapRequests();
    localStorage.setItem(SWAPS_KEY, JSON.stringify([request, ...swaps]));
  },

  updateSwapRequest: (id: string, status: SwapRequest['status']) => {
    const swaps = db.getSwapRequests().map(s => s.id === id ? { ...s, status } : s);
    localStorage.setItem(SWAPS_KEY, JSON.stringify(swaps));
  }
};

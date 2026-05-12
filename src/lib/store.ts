import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Complaint, User, PredictiveAlert, Reward, ComplaintStatus } from '../types';
import { createLog } from './blockchain';

interface RoadSenseState {
  currentUser: User | null;
  isAuthenticated: boolean;
  complaints: Complaint[];
  alerts: PredictiveAlert[];
  rewards: Reward[];
  offlineQueue: any[];
  userLocation: { lat: number; lng: number; accuracy: number | null } | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  addComplaint: (complaint: Partial<Complaint>) => Promise<string>;
  updateComplaintStatus: (id: string, status: ComplaintStatus, officerComment?: string) => Promise<void>;
  addCoins: (amount: number) => void;
  redeemReward: (rewardId: string) => void;
  syncOfflineQueue: () => void;
  setRole: (role: User['role']) => void;
  updateUserLocation: (location: { lat: number; lng: number; accuracy: number | null }) => void;
}

const MOCK_REWARDS: Reward[] = [
  { id: '1', title: 'Bus Pass', description: 'Monthly city bus pass', cost: 500, icon: 'Bus' },
  { id: '2', title: 'Tax Discount', description: '5% off municipal tax', cost: 1000, icon: 'FileText' },
  { id: '3', title: 'Coffee Voucher', description: 'Free coffee at Cafe Civic', cost: 100, icon: 'Coffee' },
];

const MOCK_ALERTS: PredictiveAlert[] = [
  { id: 'a1', type: 'Waste', message: 'Bin #12 will overflow in 2h 15m', eta: '14:30', severity: 'High', location: { lat: 12.9716, lng: 77.5946 } },
  { id: 'a2', type: 'Infrastructure', message: 'MG Road high decay risk (next 7 days)', eta: '7 days', severity: 'Medium', location: { lat: 12.9756, lng: 77.5916 } },
];

export const useStore = create<RoadSenseState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      complaints: [
        {
          id: 'RS-A1B2C3D',
          userId: 'u1',
          type: 'Pothole',
          description: 'Deep pothole on the main crossing.',
          status: 'Completed',
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
          location: { lat: 12.9716, lng: 77.5946, address: 'Residency Road, Bangalore' },
          imageUrl: 'https://images.unsplash.com/photo-1590480394626-821152a8c03b?q=80&w=1200&auto=format&fit=crop',
          resolvedImageUrl: 'https://images.unsplash.com/photo-1533230408708-8f9f91d12344?q=80&w=1200&auto=format&fit=crop',
          severity: 'High',
          blockchainLogs: [
            { timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), action: 'Complaint Created', hash: '8a3f...', prevHash: '0' },
            { timestamp: new Date(Date.now() - 86400000 * 1.5).toISOString(), action: 'Verified by AI', hash: '9b4e...', prevHash: '8a3f...' },
            { timestamp: new Date(Date.now() - 86400000).toISOString(), action: 'Status changed to Completed', hash: '0c5f...', prevHash: '9b4e...' }
          ]
        }
      ],
      alerts: MOCK_ALERTS,
      rewards: MOCK_REWARDS,
      offlineQueue: [],
      userLocation: null,

      login: async (email, password) => {
        // Mock authentication
        if (email === 'user@example.com' && password === 'password123') {
          set({
            isAuthenticated: true,
            currentUser: {
              id: 'u1',
              name: 'John Citizen',
              role: 'Citizen',
              coins: 250,
              badges: ['Pothole Patroller'],
              reportedCount: 5,
            }
          });
          return true;
        }
        
        if (email === 'admin@city.gov' && password === 'admin123') {
          set({
            isAuthenticated: true,
            currentUser: {
              id: 'a1',
              name: 'Municipal Admin',
              role: 'Admin',
              coins: 0,
              badges: ['City Shield'],
              reportedCount: 0,
            }
          });
          return true;
        }
        return false;
      },

      logout: () => {
        set({ isAuthenticated: false, currentUser: null });
      },

      addComplaint: async (data) => {
        const user = get().currentUser;
        if (!user) throw new Error("User not authenticated");

        const lastLog = data.blockchainLogs?.[data.blockchainLogs.length - 1];
        const newLog = await createLog('Complaint Created', lastLog?.hash || '0');
        
        const complaintId = `RS-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
        const newComplaint: Complaint = {
          id: complaintId,
          userId: user.id,
          status: 'Pending',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          blockchainLogs: [newLog],
          location: { lat: 12.9716, lng: 77.5946, address: 'Unknown' },
          severity: 'Medium',
          type: 'Pothole',
          description: '',
          ...data,
        } as Complaint;

        if (!navigator.onLine) {
          set((state) => ({ offlineQueue: [...state.offlineQueue, newComplaint] }));
          return complaintId;
        }

        set((state) => ({ complaints: [newComplaint, ...state.complaints] }));
        return complaintId;
      },

      updateComplaintStatus: async (id, status, officerComment) => {
        const complaints = get().complaints;
        const complaint = complaints.find(c => c.id === id);
        if (!complaint) return;

        const lastLog = complaint.blockchainLogs[complaint.blockchainLogs.length - 1];
        const newLog = await createLog(`Status changed to ${status}${officerComment ? ': ' + officerComment : ''}`, lastLog.hash);

        const resolutionImages: Record<string, string> = {
          'Roads': 'https://images.unsplash.com/photo-1533230408708-8f9f91d12344?q=80&w=1200&auto=format&fit=crop',
          'Pothole': 'https://images.unsplash.com/photo-1533230408708-8f9f91d12344?q=80&w=1200&auto=format&fit=crop',
          'Overflowing Dustbin': 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=1200&auto=format&fit=crop',
          'Damaged Road': 'https://images.unsplash.com/photo-1533230408708-8f9f91d12344?q=80&w=1200&auto=format&fit=crop',
          'Overflow Drain': 'https://images.unsplash.com/photo-1588145224355-635c9a4497e8?q=80&w=1200&auto=format&fit=crop',
          'Drainage': 'https://images.unsplash.com/photo-1588145224355-635c9a4497e8?q=80&w=1200&auto=format&fit=crop',
          'Dustbins': 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=1200&auto=format&fit=crop',
        };

        set((state) => ({
          complaints: state.complaints.map(c => 
            c.id === id 
              ? { 
                  ...c, 
                  status, 
                  updatedAt: new Date().toISOString(), 
                  blockchainLogs: [...c.blockchainLogs, newLog],
                  resolvedImageUrl: status === 'Completed' ? resolutionImages[c.type as string] || resolutionImages['Roads'] : c.resolvedImageUrl
                } 
              : c
          )
        }));

        if (status === 'Verified') {
          get().addCoins(50);
        }
      },

      addCoins: (amount) => {
        const user = get().currentUser;
        if (!user) return;
        set((state) => ({
          currentUser: { ...user, coins: user.coins + amount }
        }));
      },

      redeemReward: (rewardId) => {
        const user = get().currentUser;
        if (!user) return;
        const reward = get().rewards.find(r => r.id === rewardId);
        if (!reward || user.coins < reward.cost) return;

        set((state) => ({
          currentUser: { ...user, coins: user.coins - reward.cost }
        }));
      },

      syncOfflineQueue: () => {
        const queue = get().offlineQueue;
        if (queue.length === 0) return;
        set((state) => ({
          complaints: [...queue, ...state.complaints],
          offlineQueue: []
        }));
      },

      setRole: (role) => {
        const user = get().currentUser;
        if (!user) return;
        set((state) => ({
          currentUser: { ...user, role }
        }));
      },
      updateUserLocation: (location) => {
        set({ userLocation: location });
      }
    }),
    {
      name: 'roadsense-session-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

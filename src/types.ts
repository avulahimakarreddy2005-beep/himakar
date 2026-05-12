export type ComplaintStatus = 'Pending' | 'Verified' | 'Assigned' | 'In-progress' | 'Completed';

export type ComplaintType = 'Roads' | 'Drainage' | 'Dustbins' | 'Other' | 'Pothole' | 'Overflow Drain' | 'Overflowing Dustbin' | 'Damaged Road';

export interface Complaint {
  id: string;
  userId: string;
  type: ComplaintType;
  description: string;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  imageUrl?: string;
  resolvedImageUrl?: string;
  voiceUrl?: string;
  severity: 'Low' | 'Medium' | 'High';
  aiMetadata?: {
    confidence: number;
    bbox?: number[];
    metrics?: Record<string, string>;
    type?: string;
    classifiedCategory?: string;
  };
  blockchainLogs: BlockchainLog[];
}

export interface BlockchainLog {
  timestamp: string;
  action: string;
  hash: string;
  prevHash: string;
}

export interface User {
  id: string;
  name: string;
  role: 'Citizen' | 'Admin' | 'Officer';
  coins: number;
  badges: string[];
  reportedCount: number;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  cost: number;
  icon: string;
  code?: string;
}

export interface PredictiveAlert {
  id: string;
  type: 'Waste' | 'Infrastructure';
  message: string;
  eta: string;
  severity: 'Low' | 'Medium' | 'High';
  location: { lat: number; lng: number };
}

export interface TrafficSegment {
  id: string;
  path: [number, number][];
  congestion: 'Low' | 'Moderate' | 'Heavy' | 'Standstill';
  speed: number; // km/h
}

import { Complaint, BlockchainLog } from '../types';

export async function computeHash(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataUint8 = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function createLog(action: string, prevHash: string): Promise<BlockchainLog> {
  const timestamp = new Date().toISOString();
  const hash = await computeHash(`${action}-${timestamp}-${prevHash}`);
  return {
    timestamp,
    action,
    hash,
    prevHash
  };
}

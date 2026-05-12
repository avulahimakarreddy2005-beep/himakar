import { ComplaintType } from '../types';

export function simulateAiDetection(imageData: string): Promise<{
  type: ComplaintType;
  severity: 'Low' | 'Medium' | 'High';
  metrics: Record<string, string>;
  bbox: number[];
}> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const types: ComplaintType[] = ['Pothole', 'Overflow Drain', 'Overflowing Dustbin', 'Damaged Road'];
      const type = types[Math.floor(Math.random() * types.length)];
      
      let metrics: Record<string, string> = {};
      let severity: 'Low' | 'Medium' | 'High' = 'Medium';

      if (type === 'Pothole') {
        metrics = { 'Depth': '15cm', 'Diameter': '60cm' };
        severity = 'High';
      } else if (type === 'Damaged Road') {
        metrics = { 'Crack length': '2.4m' };
        severity = 'Medium';
      } else if (type === 'Overflowing Dustbin') {
        metrics = { 'Fill Level': '120%' };
        severity = 'High';
      }

      resolve({
        type,
        severity,
        metrics,
        bbox: [100, 100, 200, 200] // [x, y, w, h]
      });
    }, 1500);
  });
}

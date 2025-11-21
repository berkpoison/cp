export enum ItemType {
  TENNIS_COURT = 'TENNIS_COURT',
  PADEL_COURT = 'PADEL_COURT',
  BUILDING = 'BUILDING'
}

export interface Dimensions {
  width: number; // in meters
  length: number; // in meters
}

export interface PlannerItem {
  id: string;
  type: ItemType;
  x: number; // in pixels (relative to canvas origin)
  y: number; // in pixels
  rotation: number; // in degrees
  width: number; // stored in meters for logic, converted for render
  length: number; // stored in meters
  label?: string;
  color?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}
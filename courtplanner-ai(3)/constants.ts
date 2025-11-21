import { Dimensions, ItemType } from './types.ts';

export const PIXELS_PER_METER = 12; // Scale factor

// Standard dimensions in meters
export const TENNIS_DIMENSIONS: Dimensions = {
  width: 10.97, // Doubles width
  length: 23.77
};

export const PADEL_DIMENSIONS: Dimensions = {
  width: 10,
  length: 20
};

export const DEFAULT_BUILDING_DIMENSIONS: Dimensions = {
  width: 10,
  length: 10
};

export const ITEM_CONFIGS = {
  [ItemType.TENNIS_COURT]: {
    name: 'Tennis Court',
    defaultWidth: TENNIS_DIMENSIONS.width,
    defaultLength: TENNIS_DIMENSIONS.length,
    color: '#3b82f6'
  },
  [ItemType.PADEL_COURT]: {
    name: 'Padel Court',
    defaultWidth: PADEL_DIMENSIONS.width,
    defaultLength: PADEL_DIMENSIONS.length,
    color: '#10b981'
  },
  [ItemType.BUILDING]: {
    name: 'Custom Building',
    defaultWidth: DEFAULT_BUILDING_DIMENSIONS.width,
    defaultLength: DEFAULT_BUILDING_DIMENSIONS.length,
    color: '#6b7280'
  }
};

export const GRID_SIZE_METERS = 1; // Grid lines every 1 meter
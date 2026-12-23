import { useContext } from 'react';
import { AppearanceContext } from '../providers/appearanceContext';

export function useAppearance() {
  const appearance = useContext(AppearanceContext);
  if (!appearance) {
    throw new Error('useAppearance must be used within an AppearanceProvider');
  }
  return appearance;
}

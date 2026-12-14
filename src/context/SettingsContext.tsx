import React, { createContext, useContext, useEffect, useState } from 'react';
import { StoreSettings } from '../types';
import { DEFAULT_STORE_SETTINGS } from '../data/initialCatalog';
import { getStoreSettings, updateStoreSettings as saveSettingsToDb } from '../services/storeService';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { SETTINGS_COLLECTION } from '../services/storeService';

interface SettingsContextType {
  settings: StoreSettings;
  loading: boolean;
  updateSettings: (newSettings: Partial<StoreSettings>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Initial fetch
    getStoreSettings().then((s) => {
      setSettings(s);
      setLoading(false);
    });

    // Realtime listener
    const unsub = onSnapshot(
      doc(db, SETTINGS_COLLECTION, 'store'),
      (snapshot) => {
        if (snapshot.exists()) {
          const raw = snapshot.data();
          const cleanAnnouncement = raw.announcement
            ? raw.announcement
                .replace(/100%\s*PESO\s*Certified\s*(Green\s*Crackers)?\.?/gi, '')
                .replace(/PESO\s*Certified\s*(Green\s*Crackers)?\.?/gi, '')
                .replace(/Green\s*Certified/gi, 'Festive')
                .replace(/Sivakasi/gi, 'Wholesale')
                .replace(/\s{2,}/g, ' ')
                .trim()
            : DEFAULT_STORE_SETTINGS.announcement;

          const cleanAdvisory = raw.safetyAdvisory
            ? raw.safetyAdvisory
                .replace(/PESO\s*(&\s*)?/gi, '')
                .replace(/Supreme Court compliant green crackers only\.?/gi, '')
                .replace(/Green\s*Crackers?/gi, 'Crackers')
                .replace(/\s{2,}/g, ' ')
                .trim()
            : DEFAULT_STORE_SETTINGS.safetyAdvisory;

          const cleanSubtitle = raw.heroSubtitle
            ? raw.heroSubtitle
                .replace(/Direct from Sivakasi:?/gi, '')
                .replace(/Sivakasi/gi, 'Direct')
                .replace(/100%\s*(CSIR-NEERI\s*)?Certified\s*Green\s*Crackers?,?/gi, 'sparklers,')
                .replace(/100%\s*(CSIR-NEERI\s*)?Green\s*Certified/gi, 'Premium Quality')
                .replace(/Green\s*Certified/gi, 'Quality')
                .replace(/\s{2,}/g, ' ')
                .trim()
            : DEFAULT_STORE_SETTINGS.heroSubtitle;

          const cleanCity = raw.city && raw.city.toLowerCase() === 'sivakasi' ? '' : (raw.city || '');

          setSettings((prev) => ({
            ...DEFAULT_STORE_SETTINGS,
            ...prev,
            ...raw,
            city: cleanCity,
            heroSubtitle: cleanSubtitle,
            announcement: cleanAnnouncement,
            safetyAdvisory: cleanAdvisory,
            deliveryCharge: 0,
            freeDeliveryThreshold: 0,
            minOrderAmount: 0,
          }));
        }
      },
      (error) => {
        console.warn('Settings listener fallback:', error);
      }
    );

    return () => unsub();
  }, []);

  const updateSettings = async (newSettings: Partial<StoreSettings>) => {
    await saveSettingsToDb(newSettings);
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
};

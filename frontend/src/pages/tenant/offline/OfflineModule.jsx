import React, { useState, useEffect } from 'react';
import { Globe, WifiOff } from 'lucide-react';
import { useTranslation } from '../../../utils/i18n.jsx';

const OFFLINE_COPY = {
  fr: {
    title: 'État de la connexion',
    subtitle: 'Statut de la connexion internet de cet appareil.',
    cardTitle: 'Connexion',
    onlineStatus: 'Connecté (En ligne)',
    offlineStatus: 'Hors ligne (Sans internet)',
    onlineDesc: 'Cet appareil est connecté à internet.',
    offlineDesc: 'Cet appareil n’a pas accès à internet. Les pointages seront envoyés dès le retour de la connexion.'
  },
  nl: {
    title: 'Verbindingsstatus',
    subtitle: 'Internetstatus van dit apparaat.',
    cardTitle: 'Verbinding',
    onlineStatus: 'Verbonden (Online)',
    offlineStatus: 'Geen internet (Offline)',
    onlineDesc: 'Dit apparaat is verbonden met het internet.',
    offlineDesc: 'Dit apparaat heeft geen internetverbinding. Registraties kunnen pas worden verstuurd zodra de verbinding terug is.'
  },
  en: {
    title: 'Connection Status',
    subtitle: 'Current internet connection status of this device.',
    cardTitle: 'Connection',
    onlineStatus: 'Connected (Online)',
    offlineStatus: 'No Internet (Offline)',
    onlineDesc: 'This device is connected to the internet.',
    offlineDesc: 'This device is offline. Clock-ins cannot be transmitted until connection is restored.'
  }
};

export default function OfflineModule({ tenant }) {
  const { language } = useTranslation();
  const c = OFFLINE_COPY[language] || OFFLINE_COPY.fr;
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [tenant.id]);

  return (
    <div className="space-y-6 w-full">
      <div className="ui-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-800 dark:text-white">{c.cardTitle}</h3>
          <div className={`p-2 rounded-full ${isOnline ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : 'bg-red-100 text-red-600 dark:bg-red-900/30'}`}>
            {isOnline ? <Globe size={24} /> : <WifiOff size={24} />}
          </div>
        </div>

        <div className="text-3xl font-black mb-2 dark:text-white">
          {isOnline ? c.onlineStatus : c.offlineStatus}
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isOnline ? c.onlineDesc : c.offlineDesc}
        </p>
      </div>
    </div>
  );
}

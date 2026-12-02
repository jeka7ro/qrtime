import React, { useState, useEffect } from 'react';
import { Map, MapPin, Save, Crosshair, AlertTriangle } from 'lucide-react';
import { useTranslation } from '../../../utils/i18n.jsx';

const GEOFENCE_COPY = {
  fr: {
    title: 'Carte Geofence',
    subtitle: 'Définissez les coordonnées GPS (Lat/Lng) et le rayon autorisé pour le scan sur chaque lieu de travail.',
    saveErr: 'Erreur lors de l’enregistrement',
    saveOk: 'Coordonnées Geofence enregistrées.',
    geoErr: 'Impossible de récupérer la position actuelle.',
    loading: 'Chargement des lieux de travail...',
    empty: 'Aucun lieu de travail trouvé. Ajoutez-en un dans l’onglet « Lieux de travail ».',
    locationsListTitle: 'Lieux de travail',
    noAddress: 'Sans adresse',
    configTitle: 'Configuration Geofence :',
    noGpsWarn: 'Ce site n’a pas encore de coordonnées GPS définies. Les employés peuvent pointer de n’importe où en scannant le QR code.',
    latLabel: 'Latitude',
    lngLabel: 'Longitude',
    radiusLabel: 'Rayon autorisé (mètres)',
    radiusHint: 'Distance maximale par rapport aux coordonnées pour valider le scan du QR code.',
    getLocationBtn: 'Utiliser ma position',
    saving: 'Enregistrement...',
    saveBtn: 'Enregistrer'
  },
  nl: {
    title: 'Geofence-kaart',
    subtitle: 'Stel de GPS-coördinaten (Lat/Lng) en de toegestane straal in voor het scannen op elke werkplek.',
    saveErr: 'Fout bij het opslaan',
    saveOk: 'Geofence-coördinaten opgeslagen.',
    geoErr: 'Kan uw huidige locatie niet ophalen.',
    loading: 'Werkplekken laden...',
    empty: 'Nog geen werkplekken toegevoegd. Voeg er een toe via “Locaties”.',
    locationsListTitle: 'Werkplekken',
    noAddress: 'Geen adres',
    configTitle: 'Geofence-configuratie:',
    noGpsWarn: 'Deze locatie heeft nog geen GPS-coördinaten. Medewerkers kunnen overal de QR-code scannen.',
    latLabel: 'Breedtegraad (Latitude)',
    lngLabel: 'Lengtegraad (Longitude)',
    radiusLabel: 'Toegestane straal (meters)',
    radiusHint: 'Maximale afstand vanaf de coördinaten waarbinnen de QR-scan geldig is.',
    getLocationBtn: 'Huidige locatie ophalen',
    saving: 'Opslaan...',
    saveBtn: 'Instellingen opslaan'
  },
  en: {
    title: 'Geofence Map',
    subtitle: 'Set GPS coordinates (Lat/Lng) and allowed check-in radius for each work location.',
    saveErr: 'Error saving settings',
    saveOk: 'Geofence settings saved.',
    geoErr: 'Unable to retrieve your current location.',
    loading: 'Loading work locations...',
    empty: 'No locations added yet. Create one under “Locations”.',
    locationsListTitle: 'Work Locations',
    noAddress: 'No address',
    configTitle: 'Geofence Configuration:',
    noGpsWarn: 'This location has no GPS coordinates set. Employees can clock in from anywhere.',
    latLabel: 'Latitude',
    lngLabel: 'Longitude',
    radiusLabel: 'Allowed Radius (meters)',
    radiusHint: 'Maximum distance from the coordinates allowed for a valid QR code scan.',
    getLocationBtn: 'Use Current Location',
    saving: 'Saving...',
    saveBtn: 'Save Settings'
  }
};

export default function GeofenceModule({ tenant, themeColor }) {
  const { language } = useTranslation();
  const c = GEOFENCE_COPY[language] || GEOFENCE_COPY.fr;

  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [formData, setFormData] = useState({ latitude: '', longitude: '', radius: '100' });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/locations`);
      if (res.ok) {
        const data = await res.json();
        setLocations(data);
        if (data.length > 0) {
          handleSelect(data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, [tenant.id]);

  const handleSelect = (loc) => {
    setSelectedLocation(loc);
    setFeedback(null);
    setFormData({
      latitude: loc.latitude || '',
      longitude: loc.longitude || '',
      radius: loc.radius || '100'
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/locations/${selectedLocation.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...selectedLocation,
          latitude: formData.latitude,
          longitude: formData.longitude,
          radius: formData.radius
        })
      });
      if (res.ok) {
        setFeedback({ type: 'success', text: c.saveOk });
        fetchLocations();
      } else {
        setFeedback({ type: 'error', text: c.saveErr });
      }
    } catch (err) {
      console.error(err);
      setFeedback({ type: 'error', text: c.saveErr });
    } finally {
      setSaving(false);
    }
  };

  const getBrowserLocation = () => {
    setFeedback(null);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setFormData({
          ...formData,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6)
        });
      }, () => {
        setFeedback({ type: 'error', text: c.geoErr });
      });
    }
  };

  return (
    <div className="space-y-6">
      {loading ? (
        <div className="p-12 text-center text-slate-500">{c.loading}</div>
      ) : locations.length === 0 ? (
        <div className="p-12 text-center text-slate-500">{c.empty}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-bold text-slate-700 dark:text-white">{c.locationsListTitle}</div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {locations.map(loc => (
                <div
                  key={loc.id}
                  onClick={() => handleSelect(loc)}
                  className={`p-4 cursor-pointer transition-colors flex items-center gap-3 border-l-4 ${selectedLocation?.id === loc.id ? 'bg-[var(--tenant-accent-soft)] border-[var(--tenant-accent)]' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 border-transparent'}`}
                >
                  <MapPin size={20} className={selectedLocation?.id === loc.id ? 'ui-accent-text shrink-0' : 'text-slate-400 shrink-0'} />
                  <div className="min-w-0">
                    <div className={`font-bold text-sm truncate ${selectedLocation?.id === loc.id ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>{loc.name}</div>
                    <div className="text-xs text-slate-500 truncate">{loc.address || c.noAddress}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedLocation && (
            <div className="col-span-1 md:col-span-2 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-4 sm:p-6">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                {c.configTitle} <span className="ui-accent-text">{selectedLocation.name}</span>
              </h3>

              {feedback && (
                <div className={`mb-4 p-3.5 rounded-2xl text-xs font-semibold ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                }`}>
                  {feedback.text}
                </div>
              )}

              {!formData.latitude && (
                <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-2xl text-sm flex items-start gap-3">
                  <AlertTriangle size={20} className="shrink-0 mt-0.5" />
                  <p>{c.noGpsWarn}</p>
                </div>
              )}

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{c.latLabel}</label>
                    <input
                      type="text"
                      value={formData.latitude}
                      onChange={e => setFormData({ ...formData, latitude: e.target.value })}
                      placeholder="Ex: 50.8503"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none dark:text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{c.lngLabel}</label>
                    <input
                      type="text"
                      value={formData.longitude}
                      onChange={e => setFormData({ ...formData, longitude: e.target.value })}
                      placeholder="Ex: 4.3517"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none dark:text-white tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{c.radiusLabel}</label>
                  <input
                    type="number"
                    value={formData.radius}
                    onChange={e => setFormData({ ...formData, radius: e.target.value })}
                    placeholder="Ex: 100"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none dark:text-white tabular-nums"
                  />
                  <p className="text-xs text-slate-500 mt-2">{c.radiusHint}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={getBrowserLocation}
                    className="flex-1 flex items-center justify-center gap-2 px-5 h-11 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Crosshair size={18} /> <span>{c.getLocationBtn}</span>
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="ui-btn-primary flex-1 flex items-center justify-center gap-2 px-5 h-11 font-bold text-sm disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Save size={18} /> <span>{saving ? c.saving : c.saveBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

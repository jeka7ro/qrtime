import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  MapPin,
  Building2,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Check,
  Globe,
  Crosshair,
  Navigation,
  Key,
  ChevronDown,
  Plus
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getApiUrl, getAuthHeaders } from '../../utils/apiUrl';
import { useTranslation } from '../../utils/i18n';

const CITY_COORDS = {
  // Belgique
  'bruxelles': { lat: 50.8503, lon: 4.3517 },
  'brussels': { lat: 50.8503, lon: 4.3517 },
  'brussel': { lat: 50.8503, lon: 4.3517 },
  'antwerpen': { lat: 51.2194, lon: 4.4025 },
  'anvers': { lat: 51.2194, lon: 4.4025 },
  'anvers / antwerpen': { lat: 51.2194, lon: 4.4025 },
  'gent': { lat: 51.0543, lon: 3.7174 },
  'gand': { lat: 51.0543, lon: 3.7174 },
  'gent / gand': { lat: 51.0543, lon: 3.7174 },
  'liege': { lat: 50.6326, lon: 5.5797 },
  'liège': { lat: 50.6326, lon: 5.5797 },
  'liège / luik': { lat: 50.6326, lon: 5.5797 },
  'charleroi': { lat: 50.4108, lon: 4.4446 },
  'brugge': { lat: 51.2093, lon: 3.2247 },
  'bruges': { lat: 51.2093, lon: 3.2247 },
  'namur': { lat: 50.4674, lon: 4.8719 },
  'mons': { lat: 50.4541, lon: 3.9523 },
  'leuven': { lat: 50.8798, lon: 4.7005 },
  // France
  'paris': { lat: 48.8566, lon: 2.3522 },
  'lyon': { lat: 45.7640, lon: 4.8357 },
  'marseille': { lat: 43.2965, lon: 5.3698 },
  'toulouse': { lat: 43.6047, lon: 1.4442 },
  'nice': { lat: 43.7102, lon: 7.2620 },
  'nantes': { lat: 47.2184, lon: -1.5536 },
  'strasbourg': { lat: 48.5734, lon: 7.7521 },
  'bordeaux': { lat: 44.8378, lon: -0.5792 },
  'lille': { lat: 50.6292, lon: 3.0573 },
  // Allemagne
  'berlin': { lat: 52.5200, lon: 13.4050 },
  'münchen': { lat: 48.1351, lon: 11.5820 },
  'munchen': { lat: 48.1351, lon: 11.5820 },
  'frankfurt': { lat: 50.1109, lon: 8.6821 },
  'hamburg': { lat: 53.5511, lon: 9.9937 },
  'köln': { lat: 50.9375, lon: 6.9603 },
  'koln': { lat: 50.9375, lon: 6.9603 },
  'stuttgart': { lat: 48.7758, lon: 9.1829 },
  'düsseldorf': { lat: 51.2277, lon: 6.7735 },
  'dusseldorf': { lat: 51.2277, lon: 6.7735 },
  // Pays-Bas
  'amsterdam': { lat: 52.3676, lon: 4.9041 },
  'rotterdam': { lat: 51.9244, lon: 4.4777 },
  'den haag': { lat: 52.0705, lon: 4.3007 },
  'utrecht': { lat: 52.0907, lon: 5.1214 },
  'eindhoven': { lat: 51.4416, lon: 5.4697 },
  // Italie
  'roma': { lat: 41.9028, lon: 12.4964 },
  'milano': { lat: 45.4642, lon: 9.1900 },
  'napoli': { lat: 40.8518, lon: 14.2681 },
  'torino': { lat: 45.0703, lon: 7.6869 },
  'bologna': { lat: 44.4949, lon: 11.3426 },
  'firenze': { lat: 43.7696, lon: 11.2558 },
  // Espagne
  'madrid': { lat: 40.4168, lon: -3.7038 },
  'barcelona': { lat: 41.3879, lon: 2.1699 },
  'valencia': { lat: 39.4699, lon: -0.3763 },
  'sevilla': { lat: 37.3891, lon: -5.9845 },
  'málaga': { lat: 36.7213, lon: -4.4214 },
  'malaga': { lat: 36.7213, lon: -4.4214 },
  // Royaume-Uni
  'london': { lat: 51.5074, lon: -0.1278 },
  'manchester': { lat: 53.4808, lon: -2.2426 },
  'birmingham': { lat: 52.4862, lon: -1.8904 },
  'leeds': { lat: 53.8008, lon: -1.5491 },
  'glasgow': { lat: 55.8642, lon: -4.2518 },
  // Autriche
  'wien': { lat: 48.2082, lon: 16.3738 },
  'viena': { lat: 48.2082, lon: 16.3738 },
  'graz': { lat: 47.0707, lon: 15.4395 },
  'salzburg': { lat: 47.8095, lon: 13.0550 },
  'innsbruck': { lat: 47.2692, lon: 11.4041 }
};

export const FlagBE = () => (
  <svg viewBox="0 0 640 480" className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#000" d="M0 0h213.3v480H0z" />
      <path fill="#FFD90C" d="M213.3 0h213.4v480H213.3z" />
      <path fill="#F31830" d="M426.7 0H640v480H426.7z" />
    </g>
  </svg>
);

export const FlagFR = () => (
  <svg viewBox="0 0 640 480" className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#002395" d="M0 0h213.3v480H0z" />
      <path fill="#fff" d="M213.3 0h213.4v480H213.3z" />
      <path fill="#ED2939" d="M426.7 0H640v480H426.7z" />
    </g>
  </svg>
);

export const FlagDE = () => (
  <svg viewBox="0 0 640 480" className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#000" d="M0 0h640v160H0z" />
      <path fill="#D00" d="M0 160h640v160H0z" />
      <path fill="#FFCE00" d="M0 320h640v160H0z" />
    </g>
  </svg>
);

export const FlagNL = () => (
  <svg viewBox="0 0 640 480" className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#AE1C28" d="M0 0h640v160H0z" />
      <path fill="#FFF" d="M0 160h640v160H0z" />
      <path fill="#21468B" d="M0 320h640v160H0z" />
    </g>
  </svg>
);

export const FlagIT = () => (
  <svg viewBox="0 0 640 480" className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#009246" d="M0 0h213.3v480H0z" />
      <path fill="#FFF" d="M213.3 0h213.4v480H213.3z" />
      <path fill="#CE2B37" d="M426.7 0H640v480H426.7z" />
    </g>
  </svg>
);

export const FlagES = () => (
  <svg viewBox="0 0 640 480" className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#AA151B" d="M0 0h640v120H0zM0 360h640v120H0z" />
      <path fill="#F1BF00" d="M0 120h640v240H0z" />
    </g>
  </svg>
);

export const FlagGB = () => (
  <svg viewBox="0 0 640 480" className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <path fill="#012169" d="M0 0h640v480H0z" />
    <path stroke="#FFF" strokeWidth="60" d="M0 0l640 480M640 0L0 480" />
    <path stroke="#C8102E" strokeWidth="40" d="M0 0l640 480M640 0L0 480" />
    <path stroke="#FFF" strokeWidth="100" d="M320 0v480M0 240h640" />
    <path stroke="#C8102E" strokeWidth="60" d="M320 0v480M0 240h640" />
  </svg>
);

export const FlagAT = () => (
  <svg viewBox="0 0 640 480" className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0 overflow-hidden" aria-hidden="true">
    <g fillRule="evenodd">
      <path fill="#ED2939" d="M0 0h640v160H0zM0 320h640v160H0z" />
      <path fill="#FFF" d="M0 160h640v160H0z" />
    </g>
  </svg>
);

export const getCountryNames = (language = 'fr') => {
  if (language === 'nl') {
    return {
      BE: 'België',
      FR: 'Frankrijk',
      NL: 'Nederland',
      DE: 'Duitsland',
      AT: 'Oostenrijk',
      IT: 'Italië',
      ES: 'Spanje',
      GB: 'Verenigd Koninkrijk',
      CUSTOM: 'Ander land'
    };
  }
  if (language === 'en') {
    return {
      BE: 'Belgium',
      FR: 'France',
      NL: 'Netherlands',
      DE: 'Germany',
      AT: 'Austria',
      IT: 'Italy',
      ES: 'Spain',
      GB: 'United Kingdom',
      CUSTOM: 'Other Country'
    };
  }
  return {
    BE: 'Belgique',
    FR: 'France',
    NL: 'Pays-Bas',
    DE: 'Allemagne',
    AT: 'Autriche',
    IT: 'Italie',
    ES: 'Espagne',
    GB: 'Royaume-Uni',
    CUSTOM: 'Autre pays'
  };
};

export const COUNTRY_NAMES = getCountryNames('fr');

export const COUNTRIES_LIST = [
  { code: 'BE', Flag: FlagBE, defaultCity: 'Bruxelles' },
  { code: 'FR', Flag: FlagFR, defaultCity: 'Paris' },
  { code: 'NL', Flag: FlagNL, defaultCity: 'Amsterdam' },
  { code: 'DE', Flag: FlagDE, defaultCity: 'Berlin' },
  { code: 'AT', Flag: FlagAT, defaultCity: 'Wien' },
  { code: 'IT', Flag: FlagIT, defaultCity: 'Roma' },
  { code: 'ES', Flag: FlagES, defaultCity: 'Madrid' },
  { code: 'GB', Flag: FlagGB, defaultCity: 'London' },
  { code: 'CUSTOM', Flag: Globe, defaultCity: '__OTHER_CITY__' }
];

const COUNTRY_DEFAULT_COORDS = {
  BE: { lat: 50.8503, lon: 4.3517 },
  FR: { lat: 48.8566, lon: 2.3522 },
  DE: { lat: 52.5200, lon: 13.4050 },
  NL: { lat: 52.3676, lon: 4.9041 },
  IT: { lat: 41.9028, lon: 12.4964 },
  ES: { lat: 40.4168, lon: -3.7038 },
  GB: { lat: 51.5074, lon: -0.1278 },
  AT: { lat: 48.2082, lon: 16.3738 },
  CUSTOM: { lat: 50.8503, lon: 4.3517 }
};

const HSM = {
  fr: {
    gpsUnsupported: 'Votre navigateur ne prend pas en charge la géolocalisation GPS.',
    gpsFailed: 'Impossible d’obtenir la position GPS du navigateur (autorisation refusée ou signal indisponible).',
    keySavedOk: 'Clé API Google Places enregistrée ! Recherche officielle sur Google Maps activée.',
    keySaveErr: 'Erreur lors de l’enregistrement de la clé Google : ',
    specCityErr: 'Précisez le nom de la ville souhaitée.',
    minCityErr: 'Sélectionnez au moins une ville.',
    minNicheErr: 'Sélectionnez au moins un secteur ou niche.',
    specCountryErr: 'Précisez le nom du pays souhaité (ex : Suisse, Luxembourg, États-Unis...).',
    serverErr: (s) => `Erreur serveur (${s}) : la recherche n’a pas pu aboutir.`,
    connErr: 'Erreur de connexion : le serveur backend (port 5001) ne répond pas.',
    scanErr: 'Une erreur est survenue lors de la recherche.',
    title: 'Module Prospection Google Maps',
    badgePlaces: 'Google Places API Actif',
    badgeDir: 'Google Maps Directory Actif',
    keyBtnEdit: 'Clé API',
    keyBtnAdd: '+ Clé Google Places',
    keyTitle: 'Configurer la clé Google Places API',
    subtitle: 'Recherche haute précision avec téléphones officiels, WhatsApp 1-Click et e-mails vérifiés',
    close: 'Fermer',
    keyPh: 'Collez votre clé Google Places API (ex : AIzaSy...)',
    save: 'Enregistrer',
    countryLbl: '1. Pays cible',
    nationalFilter: 'Filtre national',
    customCountryPh: 'Nom du pays (ex : Suisse, Luxembourg, Pologne)...',
    citiesLbl: (c) => `2. Villes (${c})`,
    gpsTitle: 'Détecter automatiquement votre position GPS et ville actuelle',
    gpsLoading: 'Détection GPS...',
    gpsBtn: 'Ma position (GPS)',
    capitalOnly: 'Capitale seule',
    selectAll: 'Tout sélectionner',
    multiSelected: (n) => `${n} villes sélectionnées`,
    allMainInCountry: (country, n) => `Toutes les grandes villes de ${country} (${n} villes)`,
    otherCityOpt: 'Autre ville / Zone manuelle...',
    customCityPh: 'Indiquez les villes séparées par virgule (ex : Mons, Namur)...',
    activeCitiesLbl: (n) => `Villes actives (${n}) :`,
    allMainIncluded: (n) => `Toutes les villes principales (${n}) sont incluses`,
    removeTitle: (c) => `Retirer ${c}`,
    addCityOpt: '+ Ajouter une ville...',
    mapSearchTitle: 'Recherche sur carte (« Chercher dans cette zone »)',
    mapActiveDesc: 'La carte est active — déplacez-la pour scanner des quartiers précis',
    mapInactiveDesc: 'Optionnel — explorez visuellement sur la carte',
    hideMap: 'Masquer la carte',
    openMap: 'Ouvrir la carte',
    searchAreaTitle: 'Lancer la recherche aux coordonnées visibles sur la carte',
    searchAreaBtn: 'Chercher dans cette zone',
    citiesCountUnit: (n) => `${n} villes`,
    recenterTitle: 'Recentrer sur le centre-ville',
    recenterBtn: 'Centre-ville',
    nichesTitle: (n) => `3. Secteur ou industrie (${n} sélectionnés)`,
    reset: 'Réinitialiser',
    customNichePh: 'Précisez un secteur (ex : Pharmacies, Garages Auto, Entrepôts)...',
    limitTitle: '4. Nombre d’entreprises à identifier (Résultats)',
    targetUnit: (n) => `${n} entreprises cibles`,
    infoLine: (cityTxt) => `Scan à ${cityTxt} • Extraction d’entreprises réelles avec contact vérifié.`,
    cityFallback: 'Ville',
    cancel: 'Annuler',
    scanning: 'Recherche des entreprises en cours...',
    startSearch: (limit, targetTxt) => `Lancer la recherche (${limit} entreprises à ${targetTxt})`,
    niches: {
      accounting: 'Secrétariats Sociaux & Comptables',
      hotels: 'Hôtels & Hébergement',
      restaurants: 'Restaurants',
      cleaning: 'Entreprises de Nettoyage',
      medical: 'Cliniques & Cabinets Médicaux',
      construction: 'Construction & Installations',
      logistics: 'Logistique & Entrepôts',
      beauty: 'Salons de Beauté & Coiffure',
      bakery: 'Boulangeries & Pâtisseries',
      retail: 'Magasins & Retail',
      other: 'Autre secteur'
    }
  },
  nl: {
    gpsUnsupported: 'Uw browser ondersteunt geen GPS-geolocatie.',
    gpsFailed: 'Kan GPS-locatie niet ophalen uit browser (toestemming geweigerd of signaal niet beschikbaar).',
    keySavedOk: 'Google Places API-sleutel opgeslagen! Officiële Google Maps-zoekopdracht geactiveerd.',
    keySaveErr: 'Fout bij opslaan Google-sleutel: ',
    specCityErr: 'Specificeer de gewenste stadsnaam.',
    minCityErr: 'Selecteer minstens één stad.',
    minNicheErr: 'Selecteer minstens één sector of niche.',
    specCountryErr: 'Geef het gewenste land op (bijv.: Zwitserland, Luxemburg...).',
    serverErr: (s) => `Serverfout (${s}): zoeken kon niet worden voltooid.`,
    connErr: 'Verbindingsfout: de backendserver (poort 5001) reageert niet.',
    scanErr: 'Er is een fout opgetreden bij het scannen.',
    title: 'Google Maps Prospectiemodule',
    badgePlaces: 'Google Places API Actief',
    badgeDir: 'Google Maps Directory Actief',
    keyBtnEdit: 'API-sleutel',
    keyBtnAdd: '+ Google Places Sleutel',
    keyTitle: 'Google Places API-sleutel configureren',
    subtitle: 'Nauwkeurige scan met officiële telefoonnummers, 1-Click WhatsApp en geverifieerde e-mails',
    close: 'Sluiten',
    keyPh: 'Plak Google Places API-sleutel (bijv.: AIzaSy...)',
    save: 'Opslaan',
    countryLbl: '1. Doelland',
    nationalFilter: 'Landelijk filter',
    customCountryPh: 'Landnaam (bijv.: Zwitserland, Luxemburg, Polen)...',
    citiesLbl: (c) => `2. Steden (${c})`,
    gpsTitle: 'Automatisch uw huidige GPS-positie en stad detecteren',
    gpsLoading: 'GPS detecteren...',
    gpsBtn: 'Mijn locatie (GPS)',
    capitalOnly: 'Alleen hoofdstad',
    selectAll: 'Alles selecteren',
    multiSelected: (n) => `${n} steden geselecteerd`,
    allMainInCountry: (country, n) => `Alle grote steden in ${country} (${n} steden)`,
    otherCityOpt: 'Andere stad / Handmatige zone...',
    customCityPh: 'Vermeld steden gescheiden door komma (bijv.: Bergen, Namen)...',
    activeCitiesLbl: (n) => `Actieve steden (${n}):`,
    allMainIncluded: (n) => `Alle grote steden (${n}) zijn inbegrepen`,
    removeTitle: (c) => `${c} verwijderen`,
    addCityOpt: '+ Nog een stad toevoegen...',
    mapSearchTitle: 'Zoeken op kaart (« Zoek in dit gebied »)',
    mapActiveDesc: 'Kaart actief — sleep en scan specifieke wijken',
    mapInactiveDesc: 'Optioneel — verken visueel op de kaart',
    hideMap: 'Kaart verbergen',
    openMap: 'Kaart openen',
    searchAreaTitle: 'Zoeken op de huidige kaartcoördinaten',
    searchAreaBtn: 'Zoek in dit gebied',
    citiesCountUnit: (n) => `${n} steden`,
    recenterTitle: 'Opnieuw centreren op stadscentrum',
    recenterBtn: 'Stadscentrum',
    nichesTitle: (n) => `3. Sector of industrie (${n} geselecteerd)`,
    reset: 'Resetten',
    customNichePh: 'Specificeer andere niche (bijv.: Apotheken, Garages, Magazijnen)...',
    limitTitle: '4. Aantal bedrijven om te vinden (Resultaten)',
    targetUnit: (n) => `${n} doelbedrijven`,
    infoLine: (cityTxt) => `Scan in ${cityTxt} • Alleen echte bedrijven met geverifieerde contactgegevens.`,
    cityFallback: 'Stad',
    cancel: 'Annuleren',
    scanning: 'Bedrijven in de buurt scannen...',
    startSearch: (limit, targetTxt) => `Zoekopdracht starten (${limit} bedrijven in ${targetTxt})`,
    niches: {
      accounting: 'Sociaal Secretariaten & Boekhouders',
      hotels: 'Hotels & Verblijf',
      restaurants: 'Restaurants',
      cleaning: 'Schoonmaakbedrijven',
      medical: 'Klinieken & Praktijken',
      construction: 'Bouw & Installaties',
      logistics: 'Logistiek & Magazijnen',
      beauty: 'Schoonheidssalons & Kappers',
      bakery: 'Bakkerijen & Banket',
      retail: 'Winkels & Retail',
      other: 'Andere sector'
    }
  },
  en: {
    gpsUnsupported: 'Your browser does not support GPS geolocation.',
    gpsFailed: 'Could not retrieve GPS location from browser (permission denied or unavailable).',
    keySavedOk: 'Google Places API key saved! Official Google Maps search enabled.',
    keySaveErr: 'Error saving Google key: ',
    specCityErr: 'Please specify the target city name.',
    minCityErr: 'Please select at least one city.',
    minNicheErr: 'Please select at least one industry or niche.',
    specCountryErr: 'Please enter the country name (e.g., Switzerland, Luxembourg...).',
    serverErr: (s) => `Server error (${s}): search could not be completed.`,
    connErr: 'Connection error: backend server (port 5001) is not responding.',
    scanErr: 'An error occurred during scanning.',
    title: 'Google Maps Prospecting Module',
    badgePlaces: 'Google Places API Active',
    badgeDir: 'Google Maps Directory Active',
    keyBtnEdit: 'API Key',
    keyBtnAdd: '+ Google Places Key',
    keyTitle: 'Configure Google Places API Key',
    subtitle: 'High-accuracy business discovery with official phones, 1-Click WhatsApp, and verified emails',
    close: 'Close',
    keyPh: 'Paste Google Places API Key (e.g., AIzaSy...)',
    save: 'Save',
    countryLbl: '1. Target Country',
    nationalFilter: 'National filter',
    customCountryPh: 'Country name (e.g., Switzerland, Luxembourg, Poland)...',
    citiesLbl: (c) => `2. Cities (${c})`,
    gpsTitle: 'Automatically detect your GPS position and current city',
    gpsLoading: 'Detecting GPS...',
    gpsBtn: 'My Location (GPS)',
    capitalOnly: 'Capital Only',
    selectAll: 'Select All',
    multiSelected: (n) => `${n} cities selected`,
    allMainInCountry: (country, n) => `All major cities in ${country} (${n} cities)`,
    otherCityOpt: 'Other City / Manual Zone...',
    customCityPh: 'Enter comma-separated cities (e.g., Mons, Namur)...',
    activeCitiesLbl: (n) => `Active cities (${n}):`,
    allMainIncluded: (n) => `All major cities (${n}) are included`,
    removeTitle: (c) => `Remove ${c}`,
    addCityOpt: '+ Add another city...',
    mapSearchTitle: 'Map Search ("Search this area")',
    mapActiveDesc: 'Map active — pan around to scan specific neighborhoods',
    mapInactiveDesc: 'Optional — explore visually on map',
    hideMap: 'Hide Map',
    openMap: 'Open Map',
    searchAreaTitle: 'Run search around current visible map coordinates',
    searchAreaBtn: 'Search this area',
    citiesCountUnit: (n) => `${n} cities`,
    recenterTitle: 'Recenter on city center',
    recenterBtn: 'City Center',
    nichesTitle: (n) => `3. Industry or Niche (${n} selected)`,
    reset: 'Reset',
    customNichePh: 'Specify custom niche (e.g., Pharmacies, Auto Garages, Warehouses)...',
    limitTitle: '4. Number of Companies to Discover (Results)',
    targetUnit: (n) => `${n} target companies`,
    infoLine: (cityTxt) => `Scanning ${cityTxt} • Extracting only real businesses with verified contact info.`,
    cityFallback: 'City',
    cancel: 'Cancel',
    scanning: 'Scanning businesses in area...',
    startSearch: (limit, targetTxt) => `Start Search (${limit} companies in ${targetTxt})`,
    niches: {
      accounting: 'Payroll & Accounting Firms',
      hotels: 'Hotels & Hospitality',
      restaurants: 'Restaurants',
      cleaning: 'Cleaning Companies',
      medical: 'Clinics & Medical Practices',
      construction: 'Construction & Trades',
      logistics: 'Logistics & Warehousing',
      beauty: 'Beauty Salons & Hairdressers',
      bakery: 'Bakeries & Pastry Shops',
      retail: 'Stores & Retail',
      other: 'Other Niche'
    }
  }
};

export default function HarveySearchModal({ isOpen, onClose, onSearchComplete }) {
  const { language } = useTranslation();
  const L_UI = HSM[language] || HSM.fr;
  const localizedCountries = getCountryNames(language);

  const [selectedCountry, setSelectedCountry] = useState('BE');
  const [customCountry, setCustomCountry] = useState('');
  const [selectedCities, setSelectedCities] = useState(['Bruxelles']);
  const [customCity, setCustomCity] = useState('');
  const [selectedNiches, setSelectedNiches] = useState(['hotels', 'restaurants']);
  const [customNiche, setCustomNiche] = useState('');
  const [limit, setLimit] = useState(40);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successInfo, setSuccessInfo] = useState(null);

  const [hasGooglePlacesKey, setHasGooglePlacesKey] = useState(false);
  const [googlePlacesApiKey, setGooglePlacesApiKey] = useState('');
  const [showGoogleKeyInput, setShowGoogleKeyInput] = useState(false);
  const [savingGoogleKey, setSavingGoogleKey] = useState(false);

  const [showMap, setShowMap] = useState(false);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [mapCenter, setMapCenter] = useState({ lat: 50.8503, lon: 4.3517 });
  const [mapBbox, setMapBbox] = useState(null);
  const [isMapMoved, setIsMapMoved] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const fetchSettings = async () => {
      try {
        const baseUrl = getApiUrl();
        const res = await fetch(`${baseUrl}/api/admin/harvey/settings`, {
          headers: getAuthHeaders()
        });
        const data = await res.json();
        if (data.success && data.settings) {
          setHasGooglePlacesKey(data.settings.has_google_places_key);
          if (data.settings.google_places_api_key) {
            setGooglePlacesApiKey(data.settings.google_places_api_key);
          }
        }
      } catch (err) {}
    };
    fetchSettings();
  }, [isOpen]);

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setError(L_UI.gpsUnsupported);
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([lat, lon], 14, { duration: 1 });
          setMapCenter({ lat, lon });
        }
        let detectedCity = 'Bruxelles';
        let detectedCountry = 'BE';
        try {
          const revRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
            headers: { 'Accept': 'application/json' }
          });
          if (revRes.ok) {
            const revData = await revRes.json();
            const addr = revData.address || {};
            const cName = addr.city || addr.town || addr.municipality || addr.village || addr.county;
            if (cName) detectedCity = cName.trim();
            if (addr.country_code) detectedCountry = addr.country_code.toUpperCase();
          }
        } catch (e) {
          let minDist = Infinity;
          for (const [cName, cCoord] of Object.entries(CITY_COORDS)) {
            const d = Math.hypot(cCoord.lat - lat, cCoord.lon - lon);
            if (d < minDist) { minDist = d; detectedCity = cName.charAt(0).toUpperCase() + cName.slice(1); }
          }
        }
        setSelectedCountry(detectedCountry);
        setSelectedCities([detectedCity]);
        setDetectingGps(false);
      },
      () => {
        setDetectingGps(false);
        setError(L_UI.gpsFailed);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveGoogleKey = async () => {
    if (!googlePlacesApiKey.trim()) return;
    setSavingGoogleKey(true);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ googlePlacesApiKey: googlePlacesApiKey.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setHasGooglePlacesKey(true);
        setShowGoogleKeyInput(false);
        setSuccessInfo(L_UI.keySavedOk);
        setTimeout(() => setSuccessInfo(null), 4000);
      }
    } catch (e) {
      setError(L_UI.keySaveErr + e.message);
    } finally {
      setSavingGoogleKey(false);
    }
  };

  const nicheOptions = [
    { id: 'accounting', label: L_UI.niches.accounting, query: 'Secrétariats Sociaux & Comptables' },
    { id: 'hotels', label: L_UI.niches.hotels, query: 'Hotels & Hospitality' },
    { id: 'restaurants', label: L_UI.niches.restaurants, query: 'Restaurants' },
    { id: 'cleaning', label: L_UI.niches.cleaning, query: 'Cleaning Services' },
    { id: 'medical', label: L_UI.niches.medical, query: 'Medical Clinics & Cabinets' },
    { id: 'construction', label: L_UI.niches.construction, query: 'Construction & Installations' },
    { id: 'logistics', label: L_UI.niches.logistics, query: 'Logistics & Warehouses' },
    { id: 'beauty', label: L_UI.niches.beauty, query: 'Beauty Salons & Hairdressers' },
    { id: 'bakery', label: L_UI.niches.bakery, query: 'Boulangeries & Bakeries' },
    { id: 'retail', label: L_UI.niches.retail, query: 'Retail Stores' },
    { id: '__OTHER_NICHE__', label: L_UI.niches.other, query: '' }
  ];

  const citiesByCountry = {
    BE: [
      'Bruxelles',
      'Anvers / Antwerpen',
      'Gent / Gand',
      'Liège / Luik',
      'Charleroi',
      'Brugge',
      'Namur',
      'Leuven',
      'Mons',
      '__OTHER_CITY__'
    ],
    FR: [
      'Paris',
      'Lyon',
      'Marseille',
      'Toulouse',
      'Nice',
      'Nantes',
      'Strasbourg',
      'Bordeaux',
      'Lille',
      '__OTHER_CITY__'
    ],
    DE: [
      'Berlin',
      'München',
      'Frankfurt',
      'Hamburg',
      'Köln',
      'Stuttgart',
      'Düsseldorf',
      '__OTHER_CITY__'
    ],
    NL: [
      'Amsterdam',
      'Rotterdam',
      'Den Haag',
      'Utrecht',
      'Eindhoven',
      '__OTHER_CITY__'
    ],
    IT: [
      'Roma',
      'Milano',
      'Napoli',
      'Torino',
      'Bologna',
      'Firenze',
      '__OTHER_CITY__'
    ],
    ES: [
      'Madrid',
      'Barcelona',
      'Valencia',
      'Sevilla',
      'Málaga',
      '__OTHER_CITY__'
    ],
    GB: [
      'London',
      'Manchester',
      'Birmingham',
      'Leeds',
      'Glasgow',
      '__OTHER_CITY__'
    ],
    AT: [
      'Wien',
      'Graz',
      'Salzburg',
      'Innsbruck',
      '__OTHER_CITY__'
    ],
    CUSTOM: [
      '__OTHER_CITY__'
    ]
  };

  const currentCitiesList = citiesByCountry[selectedCountry] || citiesByCountry.BE;
  const isAllCitiesSelected = selectedCities.length >= Math.max(1, currentCitiesList.filter((c) => c !== '__OTHER_CITY__').length);
  const unselectedCities = currentCitiesList.filter(
    (c) => c !== '__OTHER_CITY__' && !selectedCities.includes(c)
  );

  let cityDropdownValue = '__ALL__';
  if (isAllCitiesSelected && !selectedCities.includes('__OTHER_CITY__')) {
    cityDropdownValue = '__ALL__';
  } else if (selectedCities.includes('__OTHER_CITY__')) {
    cityDropdownValue = '__OTHER_CITY__';
  } else if (selectedCities.length === 1) {
    cityDropdownValue = selectedCities[0];
  } else {
    cityDropdownValue = '__MULTI__';
  }

  const handleCountryChange = (c) => {
    setSelectedCountry(c);
    const countryObj = COUNTRIES_LIST.find((item) => item.code === c);
    const defaultCity = countryObj ? countryObj.defaultCity : '__OTHER_CITY__';
    setSelectedCities([defaultCity]);
    setCustomCity('');
    setIsMapMoved(false);
  };

  const handleCityDropdownChange = (val) => {
    if (val === '__ALL__') {
      const all = currentCitiesList.filter((c) => c !== '__OTHER_CITY__');
      setSelectedCities(all);
      return;
    }
    if (val === '__OTHER_CITY__') {
      setSelectedCities(['__OTHER_CITY__']);
      return;
    }
    setSelectedCities([val]);
    setCustomCity('');
    const cityKey = val.toLowerCase();
    const coords = CITY_COORDS[cityKey];
    if (coords && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([coords.lat, coords.lon], 13, { duration: 0.8 });
      setMapCenter(coords);
      setIsMapMoved(false);
    }
  };

  const handleAddAdditionalCity = (cityToAdd) => {
    if (!cityToAdd || cityToAdd === '__ADD__') return;
    if (cityToAdd === '__OTHER_CITY__') {
      if (!selectedCities.includes('__OTHER_CITY__')) {
        setSelectedCities((prev) => [...prev.filter((c) => c !== '__OTHER_CITY__'), '__OTHER_CITY__']);
      }
      return;
    }
    setSelectedCities((prev) => {
      const filtered = prev.filter((c) => c !== '__OTHER_CITY__');
      if (filtered.includes(cityToAdd)) return filtered;
      return [...filtered, cityToAdd];
    });
    const cityKey = cityToAdd.toLowerCase();
    const coords = CITY_COORDS[cityKey];
    if (coords && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([coords.lat, coords.lon], 13, { duration: 0.8 });
      setMapCenter(coords);
      setIsMapMoved(false);
    }
  };

  const handleRemoveCity = (cityToRemove) => {
    setSelectedCities((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((c) => c !== cityToRemove);
    });
  };

  const selectAllCities = () => {
    const all = currentCitiesList.filter((c) => c !== '__OTHER_CITY__');
    if (selectedCities.length >= all.length) {
      const countryObj = COUNTRIES_LIST.find((item) => item.code === selectedCountry);
      setSelectedCities([countryObj ? countryObj.defaultCity : currentCitiesList[0]]);
    } else {
      setSelectedCities(all);
    }
  };

  useEffect(() => {
    if (!isOpen || !showMap) return;

    const primaryCity = selectedCities[0] || 'Bruxelles';
    const cityKey = (primaryCity === '__OTHER_CITY__' && customCity.trim() ? customCity.trim().split(',')[0].trim() : primaryCity).toLowerCase();
    const fallbackCoords = COUNTRY_DEFAULT_COORDS[selectedCountry] || COUNTRY_DEFAULT_COORDS.BE;
    const coords = CITY_COORDS[cityKey] || fallbackCoords;
    const targetLat = coords ? coords.lat : fallbackCoords.lat;
    const targetLon = coords ? coords.lon : fallbackCoords.lon;

    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [targetLat, targetLon],
          zoom: 13,
          zoomControl: false
        });

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
          maxZoom: 19
        }).addTo(map);

        L.control.zoom({ position: 'topright' }).addTo(map);

        map.on('move', () => {
          setIsMapMoved(true);
          const c = map.getCenter();
          setMapCenter({ lat: c.lat, lon: c.lng });
        });

        map.on('moveend', () => {
          const c = map.getCenter();
          const b = map.getBounds();
          setMapCenter({ lat: c.lat, lon: c.lng });
          setMapBbox([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
          setIsMapMoved(true);
        });

        mapInstanceRef.current = map;
        setMapCenter({ lat: targetLat, lon: targetLon });
      } else {
        mapInstanceRef.current.invalidateSize();
        mapInstanceRef.current.flyTo([targetLat, targetLon], 13, { duration: 0.8 });
        setMapCenter({ lat: targetLat, lon: targetLon });
        setIsMapMoved(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [isOpen, showMap, selectedCountry]);

  useEffect(() => {
    if (!showMap && mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
  }, [showMap]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const handleRecenter = () => {
    const primaryCity = selectedCities[0] || 'Bruxelles';
    const cityKey = (primaryCity === '__OTHER_CITY__' && customCity.trim() ? customCity.trim().split(',')[0].trim() : primaryCity).toLowerCase();
    const fallbackCoords = COUNTRY_DEFAULT_COORDS[selectedCountry] || COUNTRY_DEFAULT_COORDS.BE;
    const coords = CITY_COORDS[cityKey] || fallbackCoords;
    if (coords && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([coords.lat, coords.lon], 13, { duration: 0.8 });
      setMapCenter(coords);
      setIsMapMoved(false);
    }
  };

  const toggleNiche = (id) => {
    setSelectedNiches((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1 && !customNiche) return prev;
        return prev.filter((n) => n !== id);
      }
      return [...prev, id];
    });
  };

  const selectAllNiches = () => {
    const allIds = nicheOptions.filter((n) => n.id !== '__OTHER_NICHE__').map((n) => n.id);
    if (selectedNiches.length >= allIds.length) {
      setSelectedNiches(['hotels', 'restaurants']);
    } else {
      setSelectedNiches(allIds);
    }
  };

  const executeSearch = async (coordsOverride = null, bboxOverride = null) => {
    setLoading(true);
    setError(null);
    setSuccessInfo(null);

    const finalNiches = selectedNiches
      .filter((n) => n !== '__OTHER_NICHE__')
      .map((id) => nicheOptions.find((opt) => opt.id === id)?.query || id);
    if (selectedNiches.includes('__OTHER_NICHE__') && customNiche.trim()) {
      finalNiches.push(customNiche.trim());
    }

    let finalCities = selectedCities.filter((c) => c !== '__OTHER_CITY__');
    if (selectedCities.includes('__OTHER_CITY__')) {
      if (!customCity.trim() && finalCities.length === 0) {
        setError(L_UI.specCityErr);
        setLoading(false);
        return;
      }
      if (customCity.trim()) {
        const extras = customCity.split(',').map((c) => c.trim()).filter(Boolean);
        finalCities = [...finalCities, ...extras];
      }
    }

    if (finalCities.length === 0) {
      setError(L_UI.minCityErr);
      setLoading(false);
      return;
    }

    if (finalNiches.length === 0) {
      setError(L_UI.minNicheErr);
      setLoading(false);
      return;
    }

    const effectiveCoords = coordsOverride || mapCenter;
    const effectiveBbox = bboxOverride || mapBbox;

    const finalCountry = selectedCountry === 'CUSTOM' ? (customCountry.trim() || 'GLOBAL') : selectedCountry;
    if (selectedCountry === 'CUSTOM' && !customCountry.trim()) {
      setError(L_UI.specCountryErr);
      setLoading(false);
      return;
    }

    try {
      const payload = {
        niches: finalNiches,
        city: finalCities[0] || 'Bruxelles',
        cities: finalCities,
        country: finalCountry,
        limit: Number(limit),
        mapCenter: effectiveCoords,
        bbox: effectiveBbox,
        googlePlacesApiKey: googlePlacesApiKey || undefined
      };

      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/search`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      let data = {};
      try {
        data = await res.json();
      } catch (jsonErr) {}

      if (!res.ok || !data.success) {
        throw new Error(data.message || L_UI.serverErr(res.status));
      }

      if (onSearchComplete) {
        onSearchComplete(data.leads, data.message, finalCountry, finalCities, finalNiches);
      }
      onClose();
    } catch (err) {
      if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
        setError(L_UI.connErr);
      } else {
        setError(err.message || L_UI.scanErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch();
  };

  if (!isOpen) return null;

  const currentCityLabel = selectedCities.length === 1
    ? (selectedCities[0] === '__OTHER_CITY__' ? (customCity || L_UI.cityFallback) : selectedCities[0])
    : L_UI.citiesCountUnit(selectedCities.length);

  return (
    <div className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="ui-sheet relative w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[92vh] overscroll-contain">
        {/* Compact Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="ui-accent-badge w-8 h-8 rounded-full flex items-center justify-center shrink-0">
              <MapPin size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white leading-tight truncate">
                  {L_UI.title}
                </h3>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {hasGooglePlacesKey ? L_UI.badgePlaces : L_UI.badgeDir}
                </span>
                <button
                  type="button"
                  onClick={() => setShowGoogleKeyInput(prev => !prev)}
                  className="text-[11px] font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  title={L_UI.keyTitle}
                >
                  <Key size={11} className="shrink-0" />
                  <span>{hasGooglePlacesKey ? L_UI.keyBtnEdit : L_UI.keyBtnAdd}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {L_UI.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={L_UI.close}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer ml-2"
          >
            <X size={16} />
          </button>
        </div>

        {/* Google Places API Bar */}
        {showGoogleKeyInput && (
          <div className="px-5 py-2 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2 animate-fade-in text-xs">
            <input
              type="password"
              value={googlePlacesApiKey}
              onChange={(e) => setGooglePlacesApiKey(e.target.value)}
              placeholder={L_UI.keyPh}
              className="flex-1 min-w-0 px-3 h-8 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none"
            />
            <button
              type="button"
              onClick={handleSaveGoogleKey}
              disabled={savingGoogleKey || !googlePlacesApiKey.trim()}
              className="ui-btn-primary px-3 h-8 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1 disabled:opacity-50 cursor-pointer"
            >
              {savingGoogleKey ? <Loader2 size={12} className="animate-spin shrink-0" /> : <Check size={12} className="shrink-0" />}
              <span>{L_UI.save}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGoogleKeyInput(false)}
              className="px-2.5 h-8 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {L_UI.close}
            </button>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
          {error && (
            <div role="alert" className="flex items-center gap-2 p-2.5 text-xs font-semibold text-red-700 bg-red-50 dark:bg-red-950/40 dark:text-red-400 rounded-2xl border border-red-200 dark:border-red-800">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successInfo && (
            <div className="flex items-center gap-2 p-2.5 text-xs font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 rounded-2xl border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{successInfo}</span>
            </div>
          )}

          {/* 1 & 2. COUNTRY & CITIES */}
          <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Country */}
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <Globe size={13} className="text-primary-600 shrink-0" />
                    <span>{L_UI.countryLbl}</span>
                  </label>
                  <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap shrink-0">
                    {L_UI.nationalFilter}
                  </span>
                </div>

                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none flex items-center justify-center shrink-0">
                    {(() => {
                      const countryObj = COUNTRIES_LIST.find((c) => c.code === selectedCountry);
                      if (countryObj && countryObj.Flag) {
                        const FlagComp = countryObj.Flag;
                        return <FlagComp />;
                      }
                      return <Globe size={15} className="text-slate-400 shrink-0" />;
                    })()}
                  </div>
                  <select
                    value={selectedCountry}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="w-full h-10 pl-10 pr-9 text-base sm:text-xs font-semibold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-hidden transition-all shadow-xs appearance-none cursor-pointer"
                  >
                    {COUNTRIES_LIST.map((c) => (
                      <option key={c.code} value={c.code} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white py-1">
                        {localizedCountries[c.code] || c.code}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3.5 pointer-events-none text-slate-400">
                    <ChevronDown size={14} className="shrink-0" />
                  </div>
                </div>

                {selectedCountry === 'CUSTOM' && (
                  <div className="mt-2 animate-fade-in">
                    <input
                      type="text"
                      value={customCountry}
                      onChange={(e) => setCustomCountry(e.target.value)}
                      placeholder={L_UI.customCountryPh}
                      className="w-full px-4 h-9 text-base sm:text-xs font-semibold rounded-full border border-primary-500 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-hidden shadow-xs"
                      autoFocus
                    />
                  </div>
                )}
              </div>

              {/* Cities */}
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <MapPin size={13} className="text-primary-600 shrink-0" />
                    <span>{L_UI.citiesLbl(localizedCountries[selectedCountry] || customCountry || '')}</span>
                  </label>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleDetectGps}
                      className="text-[11px] font-bold ui-accent-text hover:underline cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
                      title={L_UI.gpsTitle}
                    >
                      <Navigation size={11} className={detectingGps ? 'animate-spin shrink-0' : 'shrink-0'} />
                      <span>{detectingGps ? L_UI.gpsLoading : L_UI.gpsBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={selectAllCities}
                      className="text-[11px] font-bold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {isAllCitiesSelected ? L_UI.capitalOnly : L_UI.selectAll}
                    </button>
                  </div>
                </div>

                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
                    <MapPin size={14} className="shrink-0" />
                  </div>
                  <select
                    value={cityDropdownValue}
                    onChange={(e) => handleCityDropdownChange(e.target.value)}
                    className="w-full h-10 pl-10 pr-9 text-base sm:text-xs font-semibold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-hidden transition-all shadow-xs appearance-none cursor-pointer"
                  >
                    {cityDropdownValue === '__MULTI__' && (
                      <option value="__MULTI__" disabled>
                        {L_UI.multiSelected(selectedCities.length)}
                      </option>
                    )}
                    <option value="__ALL__">
                      {L_UI.allMainInCountry(localizedCountries[selectedCountry] || '', currentCitiesList.filter((c) => c !== '__OTHER_CITY__').length)}
                    </option>
                    <option disabled>──────────</option>
                    {currentCitiesList.filter((c) => c !== '__OTHER_CITY__').map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                    <option disabled>──────────</option>
                    <option value="__OTHER_CITY__">{L_UI.otherCityOpt}</option>
                  </select>
                  <div className="absolute right-3.5 pointer-events-none text-slate-400">
                    <ChevronDown size={14} className="shrink-0" />
                  </div>
                </div>

                {selectedCities.includes('__OTHER_CITY__') && (
                  <div className="mt-2 animate-fade-in">
                    <input
                      type="text"
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder={L_UI.customCityPh}
                      className="w-full px-4 h-9 text-base sm:text-xs rounded-full border border-primary-500 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-hidden shadow-xs"
                      autoFocus
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Active Cities Chips */}
            <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                {L_UI.activeCitiesLbl(selectedCities.length)}
              </span>

              {isAllCitiesSelected && !selectedCities.includes('__OTHER_CITY__') ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0 shadow-2xs tabular-nums">
                  <Check size={12} className="shrink-0 text-emerald-600" />
                  <span>{L_UI.allMainIncluded(currentCitiesList.filter((c) => c !== '__OTHER_CITY__').length)}</span>
                </span>
              ) : (
                selectedCities.map((city) => (
                  <span
                    key={city}
                    className="ui-accent-badge inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0"
                  >
                    <span>{city === '__OTHER_CITY__' ? (customCity || L_UI.otherCityOpt) : city}</span>
                    {selectedCities.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCity(city)}
                        className="opacity-70 hover:opacity-100 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
                        title={L_UI.removeTitle(city)}
                        aria-label={L_UI.removeTitle(city)}
                      >
                        <X size={12} className="shrink-0" />
                      </button>
                    )}
                  </span>
                ))
              )}

              {!isAllCitiesSelected && unselectedCities.length > 0 && (
                <div className="relative inline-flex items-center">
                  <select
                    value="__ADD__"
                    onChange={(e) => {
                      handleAddAdditionalCity(e.target.value);
                      e.target.value = '__ADD__';
                    }}
                    className="h-6 pl-2.5 pr-6 text-[11px] font-bold rounded-full border border-dashed border-[var(--tenant-accent-border)] bg-[var(--tenant-accent-soft)] ui-accent-text hover:bg-[var(--tenant-accent-soft-hover)] transition-colors cursor-pointer appearance-none whitespace-nowrap shrink-0"
                  >
                    <option value="__ADD__" disabled>{L_UI.addCityOpt}</option>
                    {unselectedCities.map((c) => (
                      <option key={c} value={c} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white">
                        + {c}
                      </option>
                    ))}
                  </select>
                  <Plus size={11} className="ui-accent-text absolute right-2 pointer-events-none shrink-0" />
                </div>
              )}
            </div>

            {/* Optional Map Toggle */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                  showMap ? 'ui-accent-solid' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                }`}>
                  <MapPin size={12} />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-800 dark:text-white block leading-tight">
                    {L_UI.mapSearchTitle}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-tight">
                    {showMap ? L_UI.mapActiveDesc : L_UI.mapInactiveDesc}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextState = !showMap;
                  setShowMap(nextState);
                  if (nextState) {
                    setTimeout(() => {
                      mapInstanceRef.current?.invalidateSize();
                    }, 200);
                  }
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  showMap
                    ? 'ui-accent-solid shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <span>{showMap ? L_UI.hideMap : L_UI.openMap}</span>
              </button>
            </div>

            {showMap && (
              <div className="space-y-2 animate-fade-in">
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm bg-slate-100 dark:bg-slate-800">
                  <div
                    ref={mapContainerRef}
                    className="w-full h-56 z-0 cursor-grab active:cursor-grabbing"
                  />

                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[400] flex flex-col items-center">
                    <div className="relative flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-primary-500/25 animate-ping absolute" />
                      <div className="ui-accent-solid w-8 h-8 rounded-full shadow-xl flex items-center justify-center border-2 border-white">
                        <MapPin size={18} />
                      </div>
                    </div>
                    <div className="w-3 h-1 bg-black/40 rounded-full blur-[1px] mt-0.5" />
                  </div>

                  <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[450]">
                    <button
                      type="button"
                      onClick={() => executeSearch()}
                      disabled={loading}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-xl border flex items-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        isMapMoved
                          ? 'ui-accent-solid border-[var(--tenant-accent-border)] ring-2 ring-[var(--tenant-accent-border)] animate-pulse'
                          : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                      title={L_UI.searchAreaTitle}
                    >
                      <Search size={13} className="shrink-0" />
                      <span>{L_UI.searchAreaBtn}</span>
                      {isMapMoved && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-ping" />
                      )}
                    </button>
                  </div>

                  <div className="absolute bottom-2 left-2 z-[450] flex items-center gap-1.5 pointer-events-none">
                    <div className="px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-semibold flex items-center gap-1.5 shadow-md tabular-nums">
                      <Navigation size={10} className="text-primary-400 shrink-0" />
                      <span className="whitespace-nowrap shrink-0">
                        {currentCityLabel}: {mapCenter.lat.toFixed(4)}, {mapCenter.lon.toFixed(4)}
                      </span>
                    </div>
                  </div>

                  <div className="absolute bottom-2 right-2 z-[450]">
                    <button
                      type="button"
                      onClick={handleRecenter}
                      className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold shadow-md border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0"
                      title={L_UI.recenterTitle}
                    >
                      <Crosshair size={11} className="text-primary-600 shrink-0" />
                      <span>{L_UI.recenterBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3. INDUSTRIES / NICHES */}
          <div>
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 tabular-nums">
                <Building2 size={13} className="text-primary-600 shrink-0" />
                {L_UI.nichesTitle(selectedNiches.length)}
              </label>
              <button
                type="button"
                onClick={selectAllNiches}
                className="text-[11px] font-bold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                {selectedNiches.length >= nicheOptions.length - 1 ? L_UI.reset : L_UI.selectAll}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mb-1.5">
              {nicheOptions.map((item) => {
                const isSelected = selectedNiches.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleNiche(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all flex items-center justify-between whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'ui-accent-solid border-transparent font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    {isSelected && <Check size={13} className="shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>

            {selectedNiches.includes('__OTHER_NICHE__') && (
              <input
                type="text"
                value={customNiche}
                onChange={(e) => setCustomNiche(e.target.value)}
                placeholder={L_UI.customNichePh}
                className="w-full px-4 h-9 text-base sm:text-xs rounded-full border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none transition-all shadow-xs"
              />
            )}
          </div>

          {/* 4. RESULTS LIMIT */}
          <div>
            <div className="flex items-center justify-between mb-1 gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {L_UI.limitTitle}
              </label>
              <span className="ui-accent-badge text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 tabular-nums">
                {L_UI.targetUnit(limit)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 mb-1.5 overflow-x-auto pb-0.5">
              {[20, 40, 60, 80, 100, 150, 200].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLimit(preset)}
                  className={`px-2.5 py-0.5 text-xs font-bold rounded-full border transition-all whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    limit === preset
                      ? 'ui-accent-solid border-transparent shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <input
              type="range"
              min="10"
              max="200"
              step="5"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 py-1">
            <Building2 size={13} className="text-primary-600 shrink-0" />
            <span className="truncate">{L_UI.infoLine(currentCityLabel)}</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {L_UI.cancel}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="ui-btn-primary px-6 h-10 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer tabular-nums"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin shrink-0" />
                  <span>{L_UI.scanning}</span>
                </>
              ) : (
                <>
                  <Search size={16} className="shrink-0" />
                  <span>{L_UI.startSearch(limit, currentCityLabel)}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

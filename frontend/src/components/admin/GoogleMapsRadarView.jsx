import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MapPin,
  Compass,
  Search,
  Phone,
  Mail,
  MessageCircle,
  ExternalLink,
  Star,
  Building2,
  RefreshCw,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Crosshair,
  X,
  Navigation,
  Send,
  RotateCcw,
  Eye,
  Check,
  ChevronDown,
  Download,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Pencil,
  ChevronUp,
  ArrowUpDown
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import * as XLSX from 'xlsx';
import { getApiUrl, getAuthHeaders } from '../../utils/apiUrl';
import HarveyReviewEmailModal from './HarveyReviewEmailModal';
import { useTranslation } from '../../utils/i18n';

const CITY_COORDS = {
  // Belgique
  'bruxelles': { lat: 50.8503, lon: 4.3517 },
  'brussels': { lat: 50.8503, lon: 4.3517 },
  'antwerpen': { lat: 51.2194, lon: 4.4025 },
  'anvers': { lat: 51.2194, lon: 4.4025 },
  'gent': { lat: 51.0543, lon: 3.7174 },
  'gand': { lat: 51.0543, lon: 3.7174 },
  'liege': { lat: 50.6326, lon: 5.5797 },
  'liège': { lat: 50.6326, lon: 5.5797 },
  'charleroi': { lat: 50.4108, lon: 4.4446 },
  'brugge': { lat: 51.2093, lon: 3.2247 },
  'namur': { lat: 50.4674, lon: 4.8719 },
  // France
  'paris': { lat: 48.8566, lon: 2.3522 },
  'lyon': { lat: 45.7640, lon: 4.8357 },
  'marseille': { lat: 43.2965, lon: 5.3698 },
  // Allemagne
  'berlin': { lat: 52.5200, lon: 13.4050 },
  'münchen': { lat: 48.1351, lon: 11.5820 },
  'frankfurt': { lat: 50.1109, lon: 8.6821 },
  // Pays-Bas
  'amsterdam': { lat: 52.3676, lon: 4.9041 },
  'rotterdam': { lat: 51.9244, lon: 4.4777 },
  // Italie
  'roma': { lat: 41.9028, lon: 12.4964 },
  'milano': { lat: 45.4642, lon: 9.1900 },
  // Espagne
  'madrid': { lat: 40.4168, lon: -3.7038 },
  'barcelona': { lat: 41.3879, lon: 2.1699 },
  // UK
  'london': { lat: 51.5074, lon: -0.1278 }
};

const COUNTRY_COORDS = {
  BE: { lat: 50.5039, lon: 4.4699 },
  FR: { lat: 46.2276, lon: 2.2137 },
  DE: { lat: 51.1657, lon: 10.4515 },
  NL: { lat: 52.1326, lon: 5.2913 },
  IT: { lat: 41.8719, lon: 12.5674 },
  ES: { lat: 40.4637, lon: -3.7492 },
  GB: { lat: 55.3781, lon: -3.4360 },
  AT: { lat: 47.5162, lon: 14.5501 }
};

const CITIES_BY_COUNTRY = {
  BE: ['__ALL__', 'Bruxelles', 'Antwerpen', 'Gent', 'Liège', 'Charleroi', 'Brugge', 'Namur'],
  FR: ['__ALL__', 'Paris', 'Lyon', 'Marseille'],
  DE: ['__ALL__', 'Berlin', 'München', 'Frankfurt'],
  NL: ['__ALL__', 'Amsterdam', 'Rotterdam'],
  IT: ['__ALL__', 'Roma', 'Milano'],
  ES: ['__ALL__', 'Madrid', 'Barcelona'],
  GB: ['__ALL__', 'London']
};

const DIAL_CODES = {
  BE: '32',
  FR: '33',
  NL: '31',
  DE: '49',
  IT: '39',
  ES: '34',
  GB: '44',
  AT: '43'
};

const GMR = {
  fr: {
    yourLocation: 'Votre position',
    ipDetecting: 'GPS indisponible. Détection via réseau IP...',
    ipFallbackLabel: 'Localisation Réseau / IP',
    ipFailedCoords: 'Impossible d’extraire les coordonnées IP',
    gpsDenied: 'Autorisation GPS refusée par le navigateur. Débloquez-la dans les paramètres du navigateur.',
    locDetected: (c, co) => `Position détectée : ${c} (${co})`,
    gpsFinding: 'Recherche de la position GPS exacte...',
    gpsCurrentLabel: 'Votre position actuelle (GPS)',
    scanServerErr: (s) => `Erreur serveur (${s}) lors du scan radar`,
    scanFound: (n) => `${n} entreprises identifiées via Google Places.`,
    scanEmpty: 'Aucune nouvelle entreprise trouvée dans cette zone.',
    scanErr: 'Erreur lors du scan',
    bulkSendErr: 'Erreur lors de l’envoi groupé.',
    bulkSendOk: (n) => `E-mails envoyés pour ${n} entreprises.`,
    bulkSendErrFallback: 'Erreur lors de l’envoi groupé',
    delSingleErr: 'Erreur lors de la suppression.',
    delSingleOk: 'Entreprise supprimée du tableau.',
    delBulkErr: 'Erreur lors de la suppression groupée.',
    delBulkOk: (n) => `${n} entreprises supprimées.`,
    delErr: 'Erreur lors de la suppression',
    editSaveErr: 'Erreur lors de l’enregistrement des modifications.',
    editSaveOk: (name) => `Données mises à jour pour « ${name} ».`,
    saveErr: 'Erreur lors de l’enregistrement',
    sendErr: 'L’envoi a échoué.',
    sendOk: (name) => `E-mail envoyé avec succès à ${name} !`,
    excelExportOk: (n) => `Fichier Excel de ${n} entreprises téléchargé.`,
    excelExportErr: 'Erreur lors de l’export Excel : ',
    excelCols: {
      nr: 'N°',
      company: 'Entreprise',
      city: 'Ville',
      address: 'Adresse',
      phone: 'Téléphone',
      email: 'E-mail',
      website: 'Site web',
      rating: 'Note Google',
      reviews: 'Avis',
      vat: 'TVA / BCE',
      niche: 'Secteur',
      date: 'Date'
    },
    title: 'Google Maps Radar',
    placesActive: 'Google Places API Actif',
    dirActive: 'Annuaire Actif',
    inDbCount: (n) => `${n} entreprises en base`,
    subtitle: 'Scan territorial Google Maps, actions groupées, sélection multiple et export Excel',
    hideMapTitle: 'Masquer temporairement la carte au-dessus du tableau',
    showMapTitle: 'Afficher la carte au-dessus du tableau',
    hideMapBtn: 'Masquer la carte',
    showMapBtn: 'Afficher la carte',
    myPosTitle: 'Détecter votre position GPS et scanner les entreprises alentour',
    myPosBtn: 'Ma position',
    scanning: 'Scan en cours...',
    scanRadarBtn: 'Scanner Radar',
    scanCityBtn: (c) => `Scanner ${c}`,
    refresh: 'Actualiser',
    countryLbl: 'Pays :',
    cityLbl: 'Ville :',
    nicheLbl: 'Secteur :',
    allCities: 'Toutes les villes',
    allNiches: 'Tous les secteurs',
    gpsLocSuffix: '(Position GPS)',
    filterPh: 'Filtrer par entreprise, adresse, tél., TVA...',
    filterAll: (n) => `Tous (${n})`,
    filterWa: 'WhatsApp Direct',
    filterEmail: 'E-mail vérifié',
    radarTitlePrefix: 'Carte Radar —',
    allRegionText: (countryName, n) => `${countryName} (${n} entreprises)`,
    locationsOnMap: (n) => `${n} lieux sur carte`,
    recenterTitle: 'Recentrer sur la ville',
    recenterBtn: 'Recentrer',
    gpsBtnTitle: 'Centrer sur votre position GPS exacte',
    tableTitle: 'Tableau résultats Google Maps',
    companiesCount: (n) => `${n} entreprises`,
    selectedCount: (n) => `${n} sélectionnées`,
    sendEmailBulkTitle: 'Envoyer l’e-mail préparé aux entreprises sélectionnées',
    sendEmailBulkBtn: (n) => `Envoyer e-mail (${n})`,
    deleteBulkTitle: 'Supprimer définitivement les entreprises sélectionnées',
    deleteBulkBtn: (n) => `Supprimer (${n})`,
    exportSelectedTitle: 'Exporter uniquement la sélection en Excel',
    exportSelectedBtn: 'Export sélection',
    deselectBtn: 'Désélectionner',
    seeMapTitle: 'Ouvrir la vue carte',
    seeMapBtn: 'Voir sur carte',
    exportAllTitle: 'Télécharger toutes les entreprises filtrées en Excel',
    exportAllBtn: (n) => `Exporter tout (${n})`,
    loadingTable: 'Chargement du tableau des entreprises...',
    emptyTitle: 'Aucune entreprise trouvée avec les filtres actuels',
    emptyDesc: (c) => `Cliquez sur « Scanner ${c} maintenant » ou « Ma position (GPS) » pour trouver des entreprises réelles sur Google Maps.`,
    scanNowBtn: (c) => `Scanner ${c} maintenant`,
    deselectPageTitle: 'Désélectionner la page',
    selectPageTitle: 'Sélectionner toute la page',
    sortNicheTitle: 'Trier par secteur',
    colNiche: 'Secteur',
    sortCompanyTitle: 'Trier par nom d’entreprise',
    colCompanyRating: 'Entreprise & Note',
    sortPhoneTitle: 'Trier par téléphone',
    colPhone: 'Téléphone',
    sortEmailTitle: 'Trier par e-mail',
    colEmail: 'E-mail officiel',
    colActions: 'Actions',
    officialSiteTitle: 'Site officiel',
    mobileBadgeTitle: 'Numéro mobile (WhatsApp disponible)',
    openConfirmEmailTitle: 'Ouvrir l’envoi / confirmation d’e-mail',
    waOneClickTitle: 'WhatsApp Direct 1-Click',
    previewEmailTitle: 'Prévisualiser et envoyer l’e-mail',
    resendEmailTitle: 'Renvoyer l’e-mail à ce lead',
    sendNowTitle: 'Approuver et envoyer maintenant',
    openGmapsTitle: 'Ouvrir dans Google Maps',
    convertTenantTitle: 'Convertir en compte client',
    editCompanyTitle: 'Modifier l’entreprise',
    deleteRowTitle: 'Supprimer du tableau',
    showLabel: 'Afficher :',
    perPage: (n) => `${n} / page`,
    pageSummary: (p, tp, tot) => `Page ${p} sur ${tp} (${tot} entreprises)`,
    prev: 'Précédent',
    next: 'Suivant',
    editModalTitle: 'Modifier l’entreprise',
    editCompanyName: 'Nom de l’entreprise',
    editPhone: 'Téléphone de contact',
    editEmail: 'E-mail officiel',
    editCity: 'Ville',
    editVat: 'TVA / Numéro BCE',
    editAddress: 'Adresse complète',
    editNotes: 'Notes / Remarques',
    cancel: 'Annuler',
    saving: 'Enregistrement...',
    saveChanges: 'Enregistrer',
    delSingleQ: (name) => `Supprimer « ${name} » ?`,
    delBulkQ: (n) => `Supprimer définitivement ${n} entreprises sélectionnées ?`,
    delWarning: 'Cette action supprimera définitivement les enregistrements de la base de données.',
    deleting: 'Suppression...',
    delConfirmBtn: 'Supprimer définitivement',
    confirmResendTitle: 'Confirmer le renvoi d’e-mail',
    confirmSendTitle: 'Confirmer l’envoi d’e-mail',
    confirmResendSub: 'Réexpédition manuelle via Brevo',
    confirmSendSub: 'Vérification manuelle avant envoi Brevo',
    lblCompany: 'Entreprise :',
    lblPrevSent: 'Envoyé précédemment :',
    lblRecipients: (n) => `Destinataires (${n}) :`,
    lblRecipient: 'Destinataire :',
    lblSubject: 'Objet :',
    defaultSubject: 'Pointage digital QR',
    hidePreview: 'Masquer l’aperçu',
    previewContent: 'Prévisualiser le contenu de l’e-mail',
    autoGenNote: '(Le texte sera adapté automatiquement par Harvey SDR au moment de l’envoi)',
    confirmResendMulti: (co, n, list) => `Ce lead a déjà été contacté. Voulez-vous renvoyer cet e-mail à ${co} ? Il sera envoyé aux ${n} adresses (${list}).`,
    confirmResendSingle: (co) => `Ce lead a déjà été contacté. Voulez-vous renvoyer cet e-mail à ${co} sur l’adresse enregistrée ?`,
    confirmSendMulti: (co, n, list) => `Confirmer l’envoi de cet e-mail à ${co} ? Il sera livré aux ${n} adresses (${list}).`,
    confirmSendSingle: (co) => `Confirmer l’envoi de cet e-mail à ${co} sur son adresse de contact ?`,
    hideBtnShort: 'Masquer aperçu',
    showBtnShort: 'Aperçu e-mail',
    sendingMail: 'Envoi...',
    resendNowBtn: 'Renvoyer maintenant',
    sendNowBtn: 'Envoyer via Brevo',
    close: 'Fermer',
    countries: { BE: 'Belgique (BE)', FR: 'France (FR)', DE: 'Allemagne (DE)', NL: 'Pays-Bas (NL)', IT: 'Italie (IT)', ES: 'Espagne (ES)', GB: 'Royaume-Uni (UK)' },
    niches: {
      __ALL__: 'Tous les secteurs',
      hotels: 'Hôtels & Hébergement',
      restaurants: 'Restaurants & Bars',
      construction: 'Construction & Installations',
      medical: 'Cliniques & Cabinets Médicaux',
      logistics: 'Entrepôts & Logistique',
      transport: 'Transport & Distribution',
      factories: 'Usines & Production',
      salons: 'Salons de Beauté & Coiffure',
      auto: 'Garages Auto & Pièces'
    }
  },
  nl: {
    yourLocation: 'Uw locatie',
    ipDetecting: 'GPS niet beschikbaar. Locatie detecteren via IP...',
    ipFallbackLabel: 'Netwerk- / IP-locatie',
    ipFailedCoords: 'Kan IP-coördinaten niet ophalen',
    gpsDenied: 'GPS-toegang geweigerd door browser. Sta locatie toe in browserinstellingen.',
    locDetected: (c, co) => `Locatie gedetecteerd: ${c} (${co})`,
    gpsFinding: 'Exacte GPS-positie bepalen...',
    gpsCurrentLabel: 'Uw huidige locatie (GPS)',
    scanServerErr: (s) => `Serverfout (${s}) bij radarscan`,
    scanFound: (n) => `${n} bedrijven gevonden via Google Places.`,
    scanEmpty: 'Geen nieuwe bedrijven gevonden in dit gebied.',
    scanErr: 'Fout bij scannen',
    bulkSendErr: 'Fout bij bulkverzending.',
    bulkSendOk: (n) => `E-mails verzonden naar ${n} bedrijven.`,
    bulkSendErrFallback: 'Fout bij bulkverzending',
    delSingleErr: 'Fout bij verwijderen bedrijf.',
    delSingleOk: 'Bedrijf verwijderd uit tabel.',
    delBulkErr: 'Fout bij bulkverwijdering.',
    delBulkOk: (n) => `${n} bedrijven verwijderd.`,
    delErr: 'Fout bij verwijderen',
    editSaveErr: 'Fout bij opslaan wijzigingen.',
    editSaveOk: (name) => `Gegevens bijgewerkt voor "${name}".`,
    saveErr: 'Fout bij opslaan',
    sendErr: 'Verzenden mislukt.',
    sendOk: (name) => `E-mail succesvol verzonden naar ${name}!`,
    excelExportOk: (n) => `Excel-bestand met ${n} bedrijven gedownload.`,
    excelExportErr: 'Fout bij Excel-export: ',
    excelCols: {
      nr: 'Nr.',
      company: 'Bedrijf',
      city: 'Stad',
      address: 'Adres',
      phone: 'Telefoon',
      email: 'E-mail',
      website: 'Website',
      rating: 'Google-score',
      reviews: 'Beoordelingen',
      vat: 'BTW / KBO',
      niche: 'Sector',
      date: 'Datum'
    },
    title: 'Google Maps Radar',
    placesActive: 'Google Places API Actief',
    dirActive: 'Directory Actief',
    inDbCount: (n) => `${n} bedrijven in database`,
    subtitle: 'Territoriale Google Maps-scan, bulkacties, meerkeuzeselectie en Excel-export',
    hideMapTitle: 'Kaart boven tabel tijdelijk verbergen',
    showMapTitle: 'Kaart boven tabel tonen',
    hideMapBtn: 'Kaart verbergen',
    showMapBtn: 'Kaart tonen',
    myPosTitle: 'Detecteer GPS-locatie en scan omliggende bedrijven',
    myPosBtn: 'Mijn locatie',
    scanning: 'Scannen...',
    scanRadarBtn: 'Radar scannen',
    scanCityBtn: (c) => `Scan ${c}`,
    refresh: 'Vernieuwen',
    countryLbl: 'Land:',
    cityLbl: 'Stad:',
    nicheLbl: 'Sector:',
    allCities: 'Alle steden',
    allNiches: 'Alle sectoren',
    gpsLocSuffix: '(GPS-locatie)',
    filterPh: 'Filter op bedrijf, adres, telefoon, BTW...',
    filterAll: (n) => `Alle (${n})`,
    filterWa: 'WhatsApp Direct',
    filterEmail: 'E-mail geverifieerd',
    radarTitlePrefix: 'Radarkaart —',
    allRegionText: (countryName, n) => `${countryName} (${n} bedrijven)`,
    locationsOnMap: (n) => `${n} locaties op kaart`,
    recenterTitle: 'Opnieuw centreren op stad',
    recenterBtn: 'Centreren',
    gpsBtnTitle: 'Centreren op exacte GPS-locatie',
    tableTitle: 'Google Maps Resultatentabel',
    companiesCount: (n) => `${n} bedrijven`,
    selectedCount: (n) => `${n} geselecteerd`,
    sendEmailBulkTitle: 'Stuur voorbereide e-mail naar geselecteerde bedrijven',
    sendEmailBulkBtn: (n) => `E-mail sturen (${n})`,
    deleteBulkTitle: 'Geselecteerde bedrijven definitief verwijderen',
    deleteBulkBtn: (n) => `Verwijderen (${n})`,
    exportSelectedTitle: 'Alleen geselecteerde rijen exporteren naar Excel',
    exportSelectedBtn: 'Export selectie',
    deselectBtn: 'Deselecteren',
    seeMapTitle: 'Kaartweergave openen',
    seeMapBtn: 'Bekijk op kaart',
    exportAllTitle: 'Download alle gefilterde bedrijven in Excel',
    exportAllBtn: (n) => `Alles exporteren (${n})`,
    loadingTable: 'Bedrijventabel laden...',
    emptyTitle: 'Geen bedrijven gevonden met huidige filters',
    emptyDesc: (c) => `Klik op "Scan ${c} nu" of "Mijn locatie (GPS)" om echte bedrijven op Google Maps te zoeken.`,
    scanNowBtn: (c) => `Scan ${c} nu`,
    deselectPageTitle: 'Pagina deselecteren',
    selectPageTitle: 'Alles op pagina selecteren',
    sortNicheTitle: 'Sorteren op sector',
    colNiche: 'Sector',
    sortCompanyTitle: 'Sorteren op bedrijfsnaam',
    colCompanyRating: 'Bedrijf & Score',
    sortPhoneTitle: 'Sorteren op telefoon',
    colPhone: 'Telefoon',
    sortEmailTitle: 'Sorteren op e-mail',
    colEmail: 'Officieel e-mail',
    colActions: 'Acties',
    officialSiteTitle: 'Officiële website',
    mobileBadgeTitle: 'Mobiel nummer (WhatsApp beschikbaar)',
    openConfirmEmailTitle: 'E-mailbevestiging en verzending openen',
    waOneClickTitle: '1-Click WhatsApp Direct',
    previewEmailTitle: 'E-mail bekijken en verzenden',
    resendEmailTitle: 'E-mail opnieuw versturen',
    sendNowTitle: 'Nu goedkeuren en verzenden',
    openGmapsTitle: 'Openen in Google Maps',
    convertTenantTitle: 'Omzetten naar klantaccount',
    editCompanyTitle: 'Bedrijf bewerken',
    deleteRowTitle: 'Verwijderen uit tabel',
    showLabel: 'Tonen:',
    perPage: (n) => `${n} / pagina`,
    pageSummary: (p, tp, tot) => `Pagina ${p} van ${tp} (${tot} bedrijven)`,
    prev: 'Vorige',
    next: 'Volgende',
    editModalTitle: 'Bedrijf bewerken',
    editCompanyName: 'Bedrijfsnaam',
    editPhone: 'Contacttelefoon',
    editEmail: 'Officieel e-mail',
    editCity: 'Stad',
    editVat: 'BTW- / KBO-nummer',
    editAddress: 'Volledig adres',
    editNotes: 'Notities / Opmerkingen',
    cancel: 'Annuleren',
    saving: 'Opslaan...',
    saveChanges: 'Wijzigingen opslaan',
    delSingleQ: (name) => `Bedrijf "${name}" verwijderen?`,
    delBulkQ: (n) => `${n} geselecteerde bedrijven definitief verwijderen?`,
    delWarning: 'Deze actie verwijdert de gegevens permanent uit de database.',
    deleting: 'Verwijderen...',
    delConfirmBtn: 'Definitief verwijderen',
    confirmResendTitle: 'Opnieuw verzenden bevestigen',
    confirmSendTitle: 'E-mailverzending bevestigen',
    confirmResendSub: 'Handmatige herverzending via Brevo',
    confirmSendSub: 'Handmatige controle vóór verzending via Brevo',
    lblCompany: 'Bedrijf:',
    lblPrevSent: 'Eerder verzonden:',
    lblRecipients: (n) => `Ontvangers (${n}):`,
    lblRecipient: 'Ontvanger:',
    lblSubject: 'Onderwerp:',
    defaultSubject: 'Digitale QR-prikklok',
    hidePreview: 'Voorbeeld verbergen',
    previewContent: 'E-mailinhoud bekijken',
    autoGenNote: '(Tekst wordt automatisch gegenereerd door Harvey SDR bij verzending)',
    confirmResendMulti: (co, n, list) => `Deze lead werd eerder gecontacteerd. Opnieuw verzenden naar ${co}? Gaat naar alle ${n} adressen (${list}).`,
    confirmResendSingle: (co) => `Deze lead werd eerder gecontacteerd. Opnieuw verzenden naar ${co}?`,
    confirmSendMulti: (co, n, list) => `Verzending naar ${co} bevestigen? Gaat naar alle ${n} adressen (${list}).`,
    confirmSendSingle: (co) => `Verzending bevestigen naar ${co}?`,
    hideBtnShort: 'Verberg voorbeeld',
    showBtnShort: 'Voorbeeld e-mail',
    sendingMail: 'Verzenden...',
    resendNowBtn: 'Nu opnieuw zenden',
    sendNowBtn: 'Verzenden via Brevo',
    close: 'Sluiten',
    countries: { BE: 'België (BE)', FR: 'Frankrijk (FR)', DE: 'Duitsland (DE)', NL: 'Nederland (NL)', IT: 'Italië (IT)', ES: 'Spanje (ES)', GB: 'Verenigd Koninkrijk (UK)' },
    niches: {
      __ALL__: 'Alle sectoren',
      hotels: 'Hotels & Verblijf',
      restaurants: 'Restaurants & Bars',
      construction: 'Bouw & Installaties',
      medical: 'Klinieken & Praktijken',
      logistics: 'Magazijnen & Logistiek',
      transport: 'Transport & Distributie',
      factories: 'Fabrieken & Productie',
      salons: 'Salons & Kappers',
      auto: 'Garages & Auto-onderdelen'
    }
  },
  en: {
    yourLocation: 'Your Location',
    ipDetecting: 'GPS unavailable. Detecting location via IP...',
    ipFallbackLabel: 'Network / IP Location',
    ipFailedCoords: 'Could not determine IP coordinates',
    gpsDenied: 'GPS permission denied by browser. Enable location permissions in your browser settings.',
    locDetected: (c, co) => `Location detected: ${c} (${co})`,
    gpsFinding: 'Finding exact GPS coordinates...',
    gpsCurrentLabel: 'Your Current Location (GPS)',
    scanServerErr: (s) => `Server error (${s}) during radar scan`,
    scanFound: (n) => `Identified ${n} businesses via Google Places.`,
    scanEmpty: 'No new businesses found in this area.',
    scanErr: 'Error scanning area',
    bulkSendErr: 'Bulk send failed.',
    bulkSendOk: (n) => `Sent emails for ${n} businesses.`,
    bulkSendErrFallback: 'Error sending bulk emails',
    delSingleErr: 'Error deleting business.',
    delSingleOk: 'Business removed from table.',
    delBulkErr: 'Error during bulk deletion.',
    delBulkOk: (n) => `Deleted ${n} businesses.`,
    delErr: 'Delete error',
    editSaveErr: 'Error saving changes.',
    editSaveOk: (name) => `Updated details for "${name}".`,
    saveErr: 'Save error',
    sendErr: 'Failed to send email.',
    sendOk: (name) => `Email sent successfully to ${name}!`,
    excelExportOk: (n) => `Downloaded Excel file with ${n} businesses.`,
    excelExportErr: 'Excel export error: ',
    excelCols: {
      nr: 'No.',
      company: 'Company',
      city: 'City',
      address: 'Address',
      phone: 'Phone',
      email: 'Email',
      website: 'Website',
      rating: 'Google Rating',
      reviews: 'Reviews',
      vat: 'VAT / CBE',
      niche: 'Industry',
      date: 'Date'
    },
    title: 'Google Maps Radar',
    placesActive: 'Google Places API Active',
    dirActive: 'Directory Active',
    inDbCount: (n) => `${n} businesses in DB`,
    subtitle: 'Territorial Google Maps business discovery, bulk outreach, multi-select, and Excel export',
    hideMapTitle: 'Temporarily hide map above table',
    showMapTitle: 'Show map above table',
    hideMapBtn: 'Hide Map',
    showMapBtn: 'Show Map',
    myPosTitle: 'Auto-detect browser GPS location and scan nearby businesses',
    myPosBtn: 'My Location',
    scanning: 'Scanning...',
    scanRadarBtn: 'Scan Radar',
    scanCityBtn: (c) => `Scan ${c}`,
    refresh: 'Refresh',
    countryLbl: 'Country:',
    cityLbl: 'City:',
    nicheLbl: 'Industry:',
    allCities: 'All Cities',
    allNiches: 'All Industries',
    gpsLocSuffix: '(GPS Location)',
    filterPh: 'Filter by company, address, phone, VAT...',
    filterAll: (n) => `All (${n})`,
    filterWa: 'WhatsApp Direct',
    filterEmail: 'Verified Email',
    radarTitlePrefix: 'Radar Map —',
    allRegionText: (countryName, n) => `${countryName} (${n} businesses)`,
    locationsOnMap: (n) => `${n} pins on map`,
    recenterTitle: 'Recenter on city',
    recenterBtn: 'Recenter',
    gpsBtnTitle: 'Center on exact GPS location',
    tableTitle: 'Google Maps Results Table',
    companiesCount: (n) => `${n} companies`,
    selectedCount: (n) => `${n} selected`,
    sendEmailBulkTitle: 'Send pitch email to selected companies',
    sendEmailBulkBtn: (n) => `Send Email (${n})`,
    deleteBulkTitle: 'Permanently delete selected companies',
    deleteBulkBtn: (n) => `Delete (${n})`,
    exportSelectedTitle: 'Export only selected companies to Excel',
    exportSelectedBtn: 'Export Selected',
    deselectBtn: 'Deselect',
    seeMapTitle: 'Open map view',
    seeMapBtn: 'View on Map',
    exportAllTitle: 'Download all filtered companies in Excel format',
    exportAllBtn: (n) => `Export All (${n})`,
    loadingTable: 'Loading businesses table...',
    emptyTitle: 'No companies match current filters',
    emptyDesc: (c) => `Click "Scan ${c} now" or "My Location (GPS)" to discover real businesses on Google Maps.`,
    scanNowBtn: (c) => `Scan ${c} now`,
    deselectPageTitle: 'Deselect page',
    selectPageTitle: 'Select all on page',
    sortNicheTitle: 'Sort by industry',
    colNiche: 'Industry',
    sortCompanyTitle: 'Sort by company name',
    colCompanyRating: 'Company & Rating',
    sortPhoneTitle: 'Sort by phone',
    colPhone: 'Phone',
    sortEmailTitle: 'Sort by email',
    colEmail: 'Official Email',
    colActions: 'Actions',
    officialSiteTitle: 'Official website',
    mobileBadgeTitle: 'Mobile number (WhatsApp ready)',
    openConfirmEmailTitle: 'Open email confirmation and send dialog',
    waOneClickTitle: '1-Click WhatsApp Direct',
    previewEmailTitle: 'Preview & Send Email (Quick Confirm)',
    resendEmailTitle: 'Resend email to this lead',
    sendNowTitle: 'Approve & send now',
    openGmapsTitle: 'Open in Google Maps',
    convertTenantTitle: 'Convert to Client Account',
    editCompanyTitle: 'Edit company',
    deleteRowTitle: 'Remove from table',
    showLabel: 'Show:',
    perPage: (n) => `${n} / page`,
    pageSummary: (p, tp, tot) => `Page ${p} of ${tp} (${tot} businesses)`,
    prev: 'Previous',
    next: 'Next',
    editModalTitle: 'Edit Business',
    editCompanyName: 'Company Name',
    editPhone: 'Contact Phone',
    editEmail: 'Official Email',
    editCity: 'City',
    editVat: 'VAT / CBE Number',
    editAddress: 'Full Address',
    editNotes: 'Notes / Remarks',
    cancel: 'Cancel',
    saving: 'Saving...',
    saveChanges: 'Save Changes',
    delSingleQ: (name) => `Delete "${name}"?`,
    delBulkQ: (n) => `Permanently delete ${n} selected companies?`,
    delWarning: 'This action will permanently remove records from the database.',
    deleting: 'Deleting...',
    delConfirmBtn: 'Delete Permanently',
    confirmResendTitle: 'Confirm Email Resend',
    confirmSendTitle: 'Confirm Email Send',
    confirmResendSub: 'Manual resend via Brevo',
    confirmSendSub: 'Manual verification before Brevo dispatch',
    lblCompany: 'Company:',
    lblPrevSent: 'Previously sent:',
    lblRecipients: (n) => `Recipients (${n}):`,
    lblRecipient: 'Recipient:',
    lblSubject: 'Subject:',
    defaultSubject: 'Digital QR Time Tracking',
    hidePreview: 'Hide preview',
    previewContent: 'Preview email content',
    autoGenNote: '(Message body will be tailored automatically by Harvey SDR when sending)',
    confirmResendMulti: (co, n, list) => `This lead was previously contacted. Resend this email to ${co}? Will dispatch to all ${n} addresses (${list}).`,
    confirmResendSingle: (co) => `This lead was previously contacted. Resend this email to ${co}?`,
    confirmSendMulti: (co, n, list) => `Confirm sending this email to ${co}? Will dispatch to all ${n} addresses (${list}).`,
    confirmSendSingle: (co) => `Confirm sending this email to ${co}?`,
    hideBtnShort: 'Hide Preview',
    showBtnShort: 'Preview Email',
    sendingMail: 'Sending...',
    resendNowBtn: 'Resend Now',
    sendNowBtn: 'Send via Brevo',
    close: 'Close',
    countries: { BE: 'Belgium (BE)', FR: 'France (FR)', DE: 'Germany (DE)', NL: 'Netherlands (NL)', IT: 'Italy (IT)', ES: 'Spain (ES)', GB: 'United Kingdom (UK)' },
    niches: {
      __ALL__: 'All Industries',
      hotels: 'Hotels & Hospitality',
      restaurants: 'Restaurants & Bars',
      construction: 'Construction & Trades',
      medical: 'Clinics & Medical Practices',
      logistics: 'Warehouses & Logistics',
      transport: 'Transport & Distribution',
      factories: 'Factories & Manufacturing',
      salons: 'Salons & Barbershops',
      auto: 'Auto Garages & Parts'
    }
  }
};

const NICHE_QUERIES = {
  __ALL__: ['Hotels & Hospitality', 'Restaurants & Bars', 'Construction & Installations'],
  hotels: 'Hotels & Hospitality',
  restaurants: 'Restaurants & Bars',
  construction: 'Construction & Installations',
  medical: 'Clinics & Medical Cabinets',
  logistics: 'Logistics & Warehouses',
  transport: 'Transport & Logistics',
  factories: 'Manufacturing & Factories',
  salons: 'Beauty Salons & Hairdressers',
  auto: 'Auto Service & Garages'
};

export default function GoogleMapsRadarView({ onConvertToTenant }) {
  const { language, locale } = useTranslation();
  const L_UI = GMR[language] || GMR.fr;
  const dateLocale = locale || 'fr-BE';

  const [country, setCountry] = useState('BE');
  const [city, setCity] = useState('__ALL__');
  const [niche, setNiche] = useState('hotels');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showMap, setShowMap] = useState(true);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scanningMap, setScanningMap] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [hasGooglePlacesKey, setHasGooglePlacesKey] = useState(true);

  const [selectedLeadIds, setSelectedLeadIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  const [editingLead, setEditingLead] = useState(null);
  const [editFormData, setEditFormData] = useState({
    companyName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    cui: '',
    notes: ''
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteConfirmState, setDeleteConfirmState] = useState(null);
  const [selectedLeadForEmailReview, setSelectedLeadForEmailReview] = useState(null);
  const [leadToSendConfirm, setLeadToSendConfirm] = useState(null);
  const [isSendingConfirm, setIsSendingConfirm] = useState(false);
  const [showEmailPreviewInConfirm, setShowEmailPreviewInConfirm] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);
  const radarCircleRef = useRef(null);
  const userMarkerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const baseUrl = getApiUrl();
        const res = await fetch(`${baseUrl}/api/admin/harvey/settings`, {
          headers: getAuthHeaders()
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.settings) {
            setHasGooglePlacesKey(Boolean(data.settings.has_google_places_key));
          }
        }
      } catch {}
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    if (!editingLead && !leadToSendConfirm && !deleteConfirmState) return;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (leadToSendConfirm) setLeadToSendConfirm(null);
      else if (editingLead) setEditingLead(null);
      else if (deleteConfirmState) setDeleteConfirmState(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingLead, leadToSendConfirm, deleteConfirmState]);

  const loadExistingLeads = async (customCity = null, customCountry = null) => {
    setLoading(true);
    try {
      const targetCountry = customCountry || country;
      const targetCity = customCity !== null ? customCity : city;
      const baseUrl = getApiUrl();
      let url = `${baseUrl}/api/admin/harvey/leads?country=${targetCountry}`;
      if (targetCity && targetCity !== '__ALL__' && targetCity !== 'all') {
        url += `&city=${encodeURIComponent(targetCity)}`;
      }
      const res = await fetch(url, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        if (data.leads) {
          setLeads(data.leads);
          setSelectedLeadIds(new Set());
        }
      }
    } catch (e) {
      console.warn('Radar leads fetch error:', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExistingLeads();
  }, [country, city]);

  const applyDetectedCoords = (lat, lon, label = L_UI.yourLocation) => {
    setUserLocation({ lat, lon });

    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.flyTo([lat, lon], 14, { duration: 1.2 });
      } catch (_) {}
    }

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const userPinHtml = `
      <div style="position: relative; width: 28px; height: 28px;">
        <div style="position: absolute; inset: -6px; border-radius: 9999px; background: rgba(24, 24, 27, 0.35); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="position: absolute; inset: 0; border-radius: 9999px; background: #18181b; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; color: white;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="7"></circle>
          </svg>
        </div>
      </div>
    `;
    const userPin = L.divIcon({
      className: 'user-pulse-pin',
      html: userPinHtml,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    if (mapInstanceRef.current) {
      userMarkerRef.current = L.marker([lat, lon], { icon: userPin }).addTo(mapInstanceRef.current);
      userMarkerRef.current.bindPopup(
        `<div style="display:flex;align-items:center;gap:6px;font-family:system-ui,sans-serif;font-weight:800;font-size:12px;color:#18181b;padding:2px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#18181b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><span>${label}</span></div>`
      ).openPopup();
    }

    if (radarCircleRef.current) {
      radarCircleRef.current.setLatLng([lat, lon]);
    }
  };

  const detectLocationByIpFallback = async (autoScan = false) => {
    try {
      showToast(L_UI.ipDetecting, 'info');
      let data = null;
      try {
        const srvRes = await fetch('/api/admin/harvey/my-location');
        if (srvRes.ok) {
          const json = await srvRes.json();
          if (json?.success && json?.lat && json?.lon) {
            data = json;
          }
        }
      } catch (_) {}

      if (!data) {
        const ipRes = await fetch('https://ipwho.is/');
        if (ipRes.ok) {
          const json = await ipRes.json();
          if (json?.success && json?.latitude && json?.longitude) {
            data = {
              city: json.city,
              country: json.country_code || 'BE',
              lat: Number(json.latitude),
              lon: Number(json.longitude)
            };
          }
        }
      }

      if (!data || !data.lat || !data.lon) {
        throw new Error(L_UI.ipFailedCoords);
      }

      const lat = Number(data.lat);
      const lon = Number(data.lon);
      const detectedCity = data.city || 'Bruxelles';
      const detectedCountry = data.country || 'BE';

      applyDetectedCoords(lat, lon, L_UI.ipFallbackLabel);

      setCountry(detectedCountry);
      setCity(detectedCity);
      setDetectingLocation(false);
      showToast(L_UI.locDetected(detectedCity, detectedCountry));

      if (autoScan) {
        handleScanRadarWithCoords({ lat, lon }, detectedCity, detectedCountry);
      } else {
        loadExistingLeads(detectedCity, detectedCountry);
      }
      return true;
    } catch (e) {
      console.warn('IP fallback failed:', e);
      setDetectingLocation(false);
      showToast(L_UI.gpsDenied, 'warning');
      return false;
    }
  };

  const detectCurrentLocation = (autoScan = false) => {
    setDetectingLocation(true);

    if (!navigator.geolocation) {
      detectLocationByIpFallback(autoScan);
      return;
    }

    showToast(L_UI.gpsFinding);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos?.coords?.latitude);
        const lon = Number(pos?.coords?.longitude);

        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
          detectLocationByIpFallback(autoScan);
          return;
        }

        applyDetectedCoords(lat, lon, L_UI.gpsCurrentLabel);

        let detectedCity = 'Bruxelles';
        let detectedCountry = 'BE';

        try {
          const revRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
            headers: { 'Accept': 'application/json' }
          });
          if (revRes.ok) {
            const revData = await revRes.json();
            const addr = revData.address || {};
            const foundCity = addr.city || addr.town || addr.municipality || addr.village || addr.county;
            if (foundCity) {
              detectedCity = foundCity.trim();
            }
            if (addr.country_code) {
              detectedCountry = addr.country_code.toUpperCase();
            }
          }
        } catch {
          let minDist = Infinity;
          for (const [cName, cCoord] of Object.entries(CITY_COORDS)) {
            const d = Math.hypot(cCoord.lat - lat, cCoord.lon - lon);
            if (d < minDist) {
              minDist = d;
              detectedCity = cName.charAt(0).toUpperCase() + cName.slice(1);
            }
          }
        }

        setCountry(detectedCountry);
        setCity(detectedCity);
        setDetectingLocation(false);
        showToast(L_UI.locDetected(detectedCity, detectedCountry));

        if (autoScan) {
          handleScanRadarWithCoords({ lat, lon }, detectedCity, detectedCountry);
        } else {
          loadExistingLeads(detectedCity, detectedCountry);
        }
      },
      () => {
        detectLocationByIpFallback(autoScan);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 30000 }
    );
  };

  const isValidCoord = (c) => Boolean(c && Number.isFinite(Number(c.lat)) && Number.isFinite(Number(c.lon)));

  const getSafeCityCoords = () => {
    if (isValidCoord(userLocation)) {
      return { lat: Number(userLocation.lat), lon: Number(userLocation.lon) };
    }
    const effectiveCity = (!city || city === '__ALL__') ? 'bruxelles' : city;
    const cityKey = String(effectiveCity).trim().toLowerCase();
    if (CITY_COORDS[cityKey] && isValidCoord(CITY_COORDS[cityKey])) {
      return { lat: Number(CITY_COORDS[cityKey].lat), lon: Number(CITY_COORDS[cityKey].lon) };
    }
    const countryKey = String(country || 'BE').trim().toUpperCase();
    if (COUNTRY_COORDS[countryKey] && isValidCoord(COUNTRY_COORDS[countryKey])) {
      return { lat: Number(COUNTRY_COORDS[countryKey].lat), lon: Number(COUNTRY_COORDS[countryKey].lon) };
    }
    return { lat: 50.8503, lon: 4.3517 };
  };

  useEffect(() => {
    if (!showMap) {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (_) {}
        mapInstanceRef.current = null;
        markersGroupRef.current = null;
        radarCircleRef.current = null;
      }
      return;
    }

    if (!mapContainerRef.current) return;

    const initCoords = getSafeCityCoords();

    if (mapContainerRef.current && mapContainerRef.current._leaflet_id && !mapInstanceRef.current) {
      mapContainerRef.current._leaflet_id = null;
    }

    if (!mapInstanceRef.current && mapContainerRef.current) {
      try {
        const map = L.map(mapContainerRef.current, {
          center: [initCoords.lat, initCoords.lon],
          zoom: 13,
          zoomControl: false
        });

        L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
          maxZoom: 20,
          subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
          attribution: '&copy; Google Maps'
        }).addTo(map);

        L.control.zoom({ position: 'bottomright' }).addTo(map);

        markersGroupRef.current = L.featureGroup().addTo(map);

        radarCircleRef.current = L.circle([initCoords.lat, initCoords.lon], {
          radius: 3500,
          color: '#18181b',
          fillColor: '#27272a',
          fillOpacity: 0.08,
          weight: 1.5,
          dashArray: '4, 8'
        }).addTo(map);

        mapInstanceRef.current = map;

        setTimeout(() => {
          map.invalidateSize();
        }, 150);
      } catch (e) {
        console.warn('Leaflet init error:', e);
      }
    } else if (mapInstanceRef.current) {
      try {
        if (Number.isFinite(initCoords.lat) && Number.isFinite(initCoords.lon)) {
          mapInstanceRef.current.flyTo([initCoords.lat, initCoords.lon], 13, { duration: 1 });
          if (radarCircleRef.current) {
            radarCircleRef.current.setLatLng([initCoords.lat, initCoords.lon]);
          }
        }
        setTimeout(() => {
          mapInstanceRef.current?.invalidateSize();
        }, 100);
      } catch {}
    }
  }, [city, country, showMap]);

  useEffect(() => {
    if (showMap && mapInstanceRef.current) {
      setTimeout(() => {
        try {
          mapInstanceRef.current?.invalidateSize();
        } catch (_) {}
      }, 200);
    }
  }, [showMap]);

  const isMobileNumber = (phone) => {
    if (!phone) return false;
    const digits = phone.replace(/\D/g, '');
    return (
      digits.startsWith('324') ||
      digits.startsWith('04') ||
      digits.startsWith('336') ||
      digits.startsWith('337') ||
      digits.startsWith('316') ||
      digits.startsWith('06')
    );
  };

  useEffect(() => {
    if (!showMap || !mapInstanceRef.current || !markersGroupRef.current) return;

    markersGroupRef.current.clearLayers();
    const cityCoords = getSafeCityCoords();

    leads.forEach((lead, idx) => {
      let lat = Number(lead.lat);
      let lon = Number(lead.lon);

      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        const angle = (idx * 137.5) * (Math.PI / 180);
        const radius = 0.005 + (idx % 6) * 0.004;
        lat = cityCoords.lat + radius * Math.cos(angle);
        lon = cityCoords.lon + radius * Math.sin(angle);
      }

      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        lat = cityCoords.lat;
        lon = cityCoords.lon;
      }

      const isMobile = isMobileNumber(lead.phone);
      const isSelectedRow = selectedLeadIds.has(lead.id);
      const pinColor = isSelectedRow ? '#f59e0b' : (isMobile ? '#10b981' : (lead.rating && lead.rating >= 4.5 ? '#8b5cf6' : '#18181b'));

      const customIcon = L.divIcon({
        className: 'custom-radar-pin',
        html: `
          <div style="background-color: ${pinColor}; width: 28px; height: 28px; border-radius: 9999px; display: flex; align-items: center; justify-content: center; color: white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); border: 2px solid white; cursor: pointer; transform: scale(${selectedLead?.id === lead.id ? '1.25' : '1'}); transition: transform 0.2s;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      try {
        const marker = L.marker([lat, lon], { icon: customIcon });
        const popupContent = `
          <div style="min-width: 200px; font-family: system-ui, -apple-system, sans-serif;">
            <div style="font-weight: 800; font-size: 13px; color: #0f172a; margin-bottom: 2px;">${lead.company_name}</div>
            <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">${lead.address || lead.city}</div>
            ${lead.phone ? `<div style="font-size: 11px; font-weight: 700; color: #059669; margin-bottom: 4px;">Tel: ${lead.phone}</div>` : ''}
            ${lead.email ? `<div style="font-size: 11px; color: #18181b; font-weight: 600; margin-bottom: 6px;">${lead.email}</div>` : ''}
            <div style="display: flex; gap: 4px; margin-top: 8px;">
              <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.company_name + ' ' + (lead.address || lead.city))}" target="_blank" style="padding: 4px 8px; border-radius: 9999px; background: #18181b; color: white; text-decoration: none; font-size: 10px; font-weight: 700;">Google Maps</a>
            </div>
          </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('click', () => {
          setSelectedLead(lead);
        });
        markersGroupRef.current.addLayer(marker);
      } catch (e) {
        console.warn('Marker skipped:', e);
      }
    });
  }, [leads, selectedLead, selectedLeadIds, city, country, userLocation, showMap]);

  const handleScanRadarWithCoords = async (coordsOverride = null, cityOverride = null, countryOverride = null) => {
    setScanningMap(true);
    try {
      const targetCountry = countryOverride || country;
      let targetCity = cityOverride || city;
      if (!targetCity || targetCity === '__ALL__') {
        const fallbackCity = CITIES_BY_COUNTRY[targetCountry]?.[1] || 'Bruxelles';
        targetCity = fallbackCity;
      }
      const cityKey = targetCity.toLowerCase();
      const coords = coordsOverride || userLocation || CITY_COORDS[cityKey] || COUNTRY_COORDS[targetCountry] || { lat: 50.8503, lon: 4.3517 };

      const activeNiches = niche === '__ALL__'
        ? NICHE_QUERIES.__ALL__
        : [NICHE_QUERIES[niche] || niche];

      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/search`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          city: targetCity,
          cities: [targetCity],
          niche: activeNiches[0],
          niches: activeNiches,
          country: targetCountry,
          limit: 25,
          mapCenter: coords
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.message || L_UI.scanServerErr(res.status));
      }

      const data = await res.json();
      if (data.leads && data.leads.length > 0) {
        setLeads(data.leads);
        setCurrentPage(1);
        setSelectedLeadIds(new Set());
        showToast(data.message || L_UI.scanFound(data.leads.length));
      } else {
        showToast(L_UI.scanEmpty, 'warning');
      }
    } catch (err) {
      showToast(err.message || L_UI.scanErr, 'error');
    } finally {
      setScanningMap(false);
    }
  };

  const handleScanRadar = () => {
    handleScanRadarWithCoords(userLocation || null);
  };

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        (lead.company_name && lead.company_name.toLowerCase().includes(q)) ||
        (lead.city && lead.city.toLowerCase().includes(q)) ||
        (lead.address && lead.address.toLowerCase().includes(q)) ||
        (lead.phone && lead.phone.toLowerCase().includes(q)) ||
        (lead.email && lead.email.toLowerCase().includes(q)) ||
        (lead.cui && lead.cui.toLowerCase().includes(q));

      const isMobile = isMobileNumber(lead.phone);

      if (filterType === 'whatsapp') return matchesSearch && isMobile;
      if (filterType === 'email') return matchesSearch && Boolean(lead.email);
      if (filterType === 'rated') return matchesSearch && (lead.rating >= 4.5 || (lead.notes && lead.notes.includes('Rating')));
      return matchesSearch;
    });
  }, [leads, searchQuery, filterType]);

  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (columnKey) => {
    setSortConfig((prev) => {
      if (prev.key === columnKey) {
        if (prev.direction === 'asc') return { key: columnKey, direction: 'desc' };
        return { key: null, direction: 'asc' };
      }
      return { key: columnKey, direction: columnKey === 'rating' ? 'desc' : 'asc' };
    });
  };

  const sortedLeads = useMemo(() => {
    const items = [...filteredLeads];
    if (sortConfig.key) {
      items.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];

        if (sortConfig.key === 'rating') {
          aVal = aVal ? parseFloat(aVal) : 0;
          bVal = bVal ? parseFloat(bVal) : 0;
        } else {
          aVal = (aVal || '').toString().toLowerCase();
          bVal = (bVal || '').toString().toLowerCase();
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return items;
  }, [filteredLeads, sortConfig]);

  const renderSortIndicator = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={10} className="text-slate-400 opacity-60 shrink-0" />;
    }
    return sortConfig.direction === 'asc'
      ? <ChevronUp size={12} className="ui-accent-text shrink-0 font-bold" />
      : <ChevronDown size={12} className="ui-accent-text shrink-0 font-bold" />;
  };

  const totalItems = sortedLeads.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const paginatedLeads = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedLeads.slice(start, start + pageSize);
  }, [sortedLeads, currentPage, pageSize]);

  const toggleSelectRow = (id, e) => {
    e.stopPropagation();
    setSelectedLeadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isAllCurrentPageSelected = paginatedLeads.length > 0 && paginatedLeads.every((l) => selectedLeadIds.has(l.id));
  const toggleSelectAllCurrentPage = () => {
    setSelectedLeadIds((prev) => {
      const next = new Set(prev);
      if (isAllCurrentPageSelected) {
        paginatedLeads.forEach((l) => next.delete(l.id));
      } else {
        paginatedLeads.forEach((l) => next.add(l.id));
      }
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedLeadIds(new Set());
  };

  const handleBulkSendEmails = async () => {
    if (selectedLeadIds.size === 0) return;
    setBulkActionLoading(true);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/bulk-send`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ leadIds: Array.from(selectedLeadIds) })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L_UI.bulkSendErr);
      }
      showToast(data.message || L_UI.bulkSendOk(selectedLeadIds.size));
      clearSelection();
      loadExistingLeads();
    } catch (err) {
      showToast(err.message || L_UI.bulkSendErrFallback, 'error');
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmState) return;
    setBulkActionLoading(true);
    try {
      const baseUrl = getApiUrl();
      if (deleteConfirmState.type === 'single') {
        const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${deleteConfirmState.id}`, {
          method: 'DELETE',
          headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error(L_UI.delSingleErr);
        setLeads((prev) => prev.filter((l) => l.id !== deleteConfirmState.id));
        showToast(L_UI.delSingleOk);
      } else {
        const ids = deleteConfirmState.ids || Array.from(selectedLeadIds);
        const res = await fetch(`${baseUrl}/api/admin/harvey/leads/bulk-delete`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ leadIds: ids })
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || L_UI.delBulkErr);
        setLeads((prev) => prev.filter((l) => !ids.includes(l.id)));
        setSelectedLeadIds(new Set());
        showToast(data.message || L_UI.delBulkOk(ids.length));
      }
    } catch (err) {
      showToast(err.message || L_UI.delErr, 'error');
    } finally {
      setBulkActionLoading(false);
      setDeleteConfirmState(null);
    }
  };

  const openEditModal = (lead, e) => {
    e.stopPropagation();
    setEditingLead(lead);
    setEditFormData({
      companyName: lead.company_name || '',
      phone: lead.phone || '',
      email: lead.email || '',
      address: lead.address || '',
      city: lead.city || '',
      cui: lead.cui || '',
      notes: lead.notes || ''
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingLead) return;
    setSavingEdit(true);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${editingLead.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          companyName: editFormData.companyName,
          phone: editFormData.phone,
          email: editFormData.email,
          address: editFormData.address,
          city: editFormData.city,
          cui: editFormData.cui,
          notes: editFormData.notes
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || L_UI.editSaveErr);

      setLeads((prev) => prev.map((l) => (l.id === editingLead.id ? { ...l, ...data.lead } : l)));
      showToast(L_UI.editSaveOk(editFormData.companyName));
      setEditingLead(null);
    } catch (err) {
      showToast(err.message || L_UI.saveErr, 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const getWhatsAppUrl = (lead) => {
    if (!lead || !lead.phone) return null;
    const dial = DIAL_CODES[(lead.country || country || 'BE').toUpperCase()] || '32';
    let cleanDigits = lead.phone.replace(/\D/g, '');
    if (cleanDigits.startsWith('00')) cleanDigits = cleanDigits.slice(2);
    else if (cleanDigits.startsWith('0')) cleanDigits = dial + cleanDigits.slice(1);
    else if (!cleanDigits.startsWith(dial) && cleanDigits.length <= 9) cleanDigits = dial + cleanDigits;
    if (cleanDigits.length < 10) return null;

    let message = `Bonjour,\n\nJe vous contacte au sujet de ${lead.company_name}. Nous proposons QR Time (qrtime.be) — pointeuse digitale sur tablette avec code QR dynamique, sans papier et avec export automatique pour votre secrétariat social.\n\nSouhaitez-vous planifier une courte démonstration gratuite de 5 minutes ?`;
    if (language === 'nl') {
      message = `Goedendag,\n\nIk contacteer u in verband met ${lead.company_name}. Wij bieden QR Time (qrtime.be) — een digitale prikklok op tablet met dynamische QR-code, zonder papierwerk en met automatische export voor uw sociaal secretariaat.\n\nKunnen we een korte gratis demo van 5 minuten inplannen?`;
    } else if (language === 'en') {
      message = `Hello,\n\nI am reaching out regarding ${lead.company_name}. We provide QR Time (qrtime.be) — a digital tablet time clock using dynamic QR codes, zero paperwork, and automatic payroll export.\n\nWould you like to schedule a quick 5-minute free demo?`;
    }
    return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
  };

  const getLeadEmails = (emailStr) => {
    if (!emailStr) return [];
    const parts = String(emailStr).split(/[;,\/\|\n\r\s]+/);
    const seen = new Set();
    const list = [];
    for (let p of parts) {
      p = p.trim().replace(/^<|>$/g, '').replace(/^['"]|['"]$/g, '').toLowerCase();
      if (p && p.includes('@') && !seen.has(p)) {
        seen.add(p);
        list.push(p);
      }
    }
    return list;
  };

  const handleInitiateSend = (lead, openPreview = false) => {
    setShowEmailPreviewInConfirm(Boolean(openPreview));
    setLeadToSendConfirm(lead);
  };

  const handleConfirmSendDirect = async () => {
    if (!leadToSendConfirm) return;
    setIsSendingConfirm(true);
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/api/admin/harvey/leads/${leadToSendConfirm.id}/send`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || L_UI.sendErr);
      }
      showToast(data.message || L_UI.sendOk(leadToSendConfirm.company_name));
      setLeadToSendConfirm(null);
      loadExistingLeads();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSendingConfirm(false);
    }
  };

  const exportToExcel = (onlySelected = false) => {
    try {
      const source = onlySelected
        ? filteredLeads.filter((l) => selectedLeadIds.has(l.id))
        : filteredLeads;

      const c = L_UI.excelCols;
      const exportRows = source.map((lead, idx) => ({
        [c.nr]: idx + 1,
        [c.company]: lead.company_name,
        [c.city]: lead.city,
        [c.address]: lead.address,
        [c.phone]: lead.phone || '',
        [c.email]: lead.email || '',
        [c.website]: lead.website || '',
        [c.rating]: lead.rating || '',
        [c.reviews]: lead.user_ratings_total || 0,
        [c.vat]: lead.cui || '',
        [c.niche]: lead.industry || '',
        [c.date]: lead.created_at ? new Date(lead.created_at).toLocaleDateString(dateLocale) : ''
      }));

      const ws = XLSX.utils.json_to_sheet(exportRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Google Maps Leads');
      const citySlug = city === '__ALL__' ? country : city;
      XLSX.writeFile(wb, `Google_Maps_Leads_${citySlug}_${new Date().toISOString().slice(0, 10)}.xlsx`);
      showToast(L_UI.excelExportOk(exportRows.length));
    } catch (e) {
      showToast(L_UI.excelExportErr + e.message, 'error');
    }
  };

  const cityDisplay = city === '__ALL__' ? L_UI.allCities : city;
  const activeCountryLabel = L_UI.countries[country] || country;

  return (
    <div className="flex flex-col gap-4 animate-fade-in pb-12">
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-full text-xs font-bold text-white shadow-xl flex items-center gap-2 animate-fade-in ${
          toastMessage.type === 'error' ? 'bg-rose-600' : toastMessage.type === 'warning' ? 'bg-amber-600' : 'bg-emerald-600'
        }`}>
          {toastMessage.type === 'error' ? <AlertCircle size={15} className="shrink-0" /> : <CheckCircle2 size={15} className="shrink-0" />}
          <span>{toastMessage.message}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="ui-accent-solid w-11 h-11 rounded-full flex items-center justify-center shrink-0">
            <Compass size={22} className="animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {L_UI.title}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0 flex items-center gap-1">
                <CheckCircle2 size={10} className="shrink-0" />
                <span>{hasGooglePlacesKey ? L_UI.placesActive : L_UI.dirActive}</span>
              </span>
              <span className="ui-accent-badge px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 tabular-nums">
                {L_UI.inDbCount(leads.length)}
              </span>
              {userLocation && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 whitespace-nowrap shrink-0 flex items-center gap-1">
                  <Crosshair size={10} className="shrink-0" />
                  <span>GPS: {cityDisplay}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {L_UI.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowMap((prev) => !prev)}
            className={`h-9 px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 cursor-pointer border ${
              showMap
                ? 'ui-accent-badge'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
            title={showMap ? L_UI.hideMapTitle : L_UI.showMapTitle}
          >
            <MapPin size={13} className="ui-accent-text shrink-0" />
            <span>{showMap ? L_UI.hideMapBtn : L_UI.showMapBtn}</span>
            {showMap ? <ChevronUp size={13} className="shrink-0 text-slate-400" /> : <ChevronDown size={13} className="shrink-0 text-slate-400" />}
          </button>

          <button
            type="button"
            onClick={() => detectCurrentLocation(true)}
            disabled={detectingLocation}
            className="h-9 px-3.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            title={L_UI.myPosTitle}
          >
            <Navigation size={13} className={detectingLocation ? 'animate-spin ui-accent-text shrink-0' : 'ui-accent-text shrink-0'} />
            <span>{detectingLocation ? 'GPS...' : L_UI.myPosBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleScanRadar}
            disabled={scanningMap}
            className="ui-btn-primary h-9 px-4 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-60"
          >
            <Crosshair size={14} className={scanningMap ? 'animate-spin shrink-0' : 'shrink-0'} />
            <span>{scanningMap ? L_UI.scanning : (city === '__ALL__' ? L_UI.scanRadarBtn : L_UI.scanCityBtn(city))}</span>
          </button>

          <button
            type="button"
            onClick={() => loadExistingLeads()}
            disabled={loading}
            className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            title={L_UI.refresh}
            aria-label={L_UI.refresh}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin ui-accent-text' : ''} />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{L_UI.countryLbl}</span>
          <select
            value={country}
            onChange={(e) => {
              const newC = e.target.value;
              setCountry(newC);
              const available = CITIES_BY_COUNTRY[newC] || ['__ALL__'];
              setCity(available[0]);
            }}
            className="h-9 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer shrink-0"
          >
            {Object.keys(L_UI.countries).map((code) => (
              <option key={code} value={code}>{L_UI.countries[code]}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{L_UI.cityLbl}</span>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer shrink-0"
          >
            {(CITIES_BY_COUNTRY[country] || ['__ALL__']).map((c) => (
              <option key={c} value={c}>
                {c === '__ALL__' ? L_UI.allCities : c}
              </option>
            ))}
            {city !== '__ALL__' && !CITIES_BY_COUNTRY[country]?.includes(city) && (
              <option value={city}>{city} {L_UI.gpsLocSuffix}</option>
            )}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{L_UI.nicheLbl}</span>
          <select
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            className="h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer shrink-0"
          >
            {Object.keys(NICHE_QUERIES).map((key) => (
              <option key={key} value={key}>
                {L_UI.niches[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={L_UI.filterPh}
            className="w-full h-9 pl-9 pr-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-[var(--tenant-accent)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={L_UI.deselectBtn}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 ml-auto tabular-nums flex-wrap">
          <button
            type="button"
            onClick={() => { setFilterType('all'); setCurrentPage(1); }}
            className={`h-8 px-3 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              filterType === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {L_UI.filterAll(leads.length)}
          </button>
          <button
            type="button"
            onClick={() => { setFilterType('whatsapp'); setCurrentPage(1); }}
            className={`h-8 px-3 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 transition-all ${
              filterType === 'whatsapp'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60'
            }`}
          >
            <MessageCircle size={11} className="shrink-0" />
            <span>{L_UI.filterWa}</span>
          </button>
          <button
            type="button"
            onClick={() => { setFilterType('email'); setCurrentPage(1); }}
            className={`h-8 px-3 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 transition-all ${
              filterType === 'email'
                ? 'ui-accent-solid shadow-xs'
                : 'ui-accent-badge'
            }`}
          >
            <Mail size={11} className="shrink-0" />
            <span>{L_UI.filterEmail}</span>
          </button>
        </div>
      </div>

      {/* 1. RADAR MAP */}
      {showMap && (
        <div className="w-full bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden flex flex-col transition-all">
          <div className="p-3 sm:px-4 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <MapPin size={15} className="ui-accent-text shrink-0" />
              <span className="text-xs font-bold text-slate-800 dark:text-white">
                {L_UI.radarTitlePrefix} {city === '__ALL__' ? L_UI.allRegionText(activeCountryLabel, filteredLeads.length) : `${city}, ${country}`}
              </span>
              <span className="ui-accent-badge px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 tabular-nums">
                {L_UI.locationsOnMap(filteredLeads.length)}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowMap(false)}
                className="h-7 px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                title={L_UI.hideMapTitle}
              >
                <ChevronUp size={12} className="shrink-0" />
                <span>{L_UI.hideMapBtn}</span>
              </button>
            </div>
          </div>

          <div className="relative w-full h-[360px] sm:h-[420px] bg-slate-100 dark:bg-slate-900">
            <div ref={mapContainerRef} className="w-full h-full z-0" />

            <button
              type="button"
              onClick={() => {
                const cityKey = (city === '__ALL__' ? 'bruxelles' : city || 'bruxelles').toLowerCase();
                const coords = userLocation || CITY_COORDS[cityKey] || COUNTRY_COORDS[country];
                if (coords && mapInstanceRef.current) {
                  mapInstanceRef.current.flyTo([coords.lat, coords.lon], 13, { duration: 0.8 });
                }
              }}
              className="absolute bottom-4 left-4 z-10 px-3.5 h-8 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold shadow-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 transition-all whitespace-nowrap shrink-0"
              title={L_UI.recenterTitle}
            >
              <Navigation size={12} className="ui-accent-text shrink-0" />
              <span>{L_UI.recenterBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => detectCurrentLocation(false)}
              disabled={detectingLocation}
              className="ui-btn-primary absolute bottom-4 left-36 z-10 px-3.5 h-8 text-xs font-bold shadow-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 active:scale-95"
              title={L_UI.gpsBtnTitle}
            >
              <Crosshair size={13} className={detectingLocation ? 'animate-spin shrink-0' : 'shrink-0'} />
              <span>{L_UI.myPosBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. RESULTS TABLE */}
      <div className="w-full bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden flex flex-col">
        <div className="p-3.5 sm:px-4 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-3 flex-wrap bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              {L_UI.tableTitle}
            </span>
            <span className="ui-accent-badge px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 tabular-nums">
              {L_UI.companiesCount(filteredLeads.length)}
            </span>

            {selectedLeadIds.size > 0 && (
              <div className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-slate-700 animate-fade-in flex-wrap">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-white whitespace-nowrap shrink-0 shadow-xs tabular-nums">
                  {L_UI.selectedCount(selectedLeadIds.size)}
                </span>

                <button
                  type="button"
                  onClick={handleBulkSendEmails}
                  disabled={bulkActionLoading}
                  className="ui-btn-primary h-8 px-3.5 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer disabled:opacity-60 tabular-nums"
                  title={L_UI.sendEmailBulkTitle}
                >
                  <Send size={12} className={bulkActionLoading ? 'animate-spin shrink-0' : 'shrink-0'} />
                  <span>{L_UI.sendEmailBulkBtn(selectedLeadIds.size)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteConfirmState({ type: 'bulk', ids: Array.from(selectedLeadIds) })}
                  disabled={bulkActionLoading}
                  className="h-8 px-3.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60 tabular-nums"
                  title={L_UI.deleteBulkTitle}
                >
                  <Trash2 size={12} className="shrink-0" />
                  <span>{L_UI.deleteBulkBtn(selectedLeadIds.size)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => exportToExcel(true)}
                  className="h-8 px-3 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer"
                  title={L_UI.exportSelectedTitle}
                >
                  <Download size={12} className="shrink-0" />
                  <span>{L_UI.exportSelectedBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={clearSelection}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold cursor-pointer underline whitespace-nowrap shrink-0"
                >
                  {L_UI.deselectBtn}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!showMap && (
              <button
                type="button"
                onClick={() => setShowMap(true)}
                className="h-8 px-3 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer"
                title={L_UI.seeMapTitle}
              >
                <MapPin size={12} className="shrink-0 ui-accent-text" />
                <span>{L_UI.seeMapBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => exportToExcel(false)}
              className="h-8 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums"
              title={L_UI.exportAllTitle}
            >
              <Download size={13} className="shrink-0 text-slate-500" />
              <span>{L_UI.exportAllBtn(filteredLeads.length)}</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
            <RefreshCw size={26} className="animate-spin ui-accent-text" />
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {L_UI.loadingTable}
            </span>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
            <Building2 size={40} className="text-slate-400" />
            <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {L_UI.emptyTitle}
            </div>
            <p className="text-xs text-slate-500 max-w-sm">
              {L_UI.emptyDesc(cityDisplay)}
            </p>
            <button
              type="button"
              onClick={handleScanRadar}
              disabled={scanningMap}
              className="ui-btn-primary mt-2 h-9 px-5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <Crosshair size={13} className="shrink-0" />
              <span>{L_UI.scanNowBtn(cityDisplay)}</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50/75 dark:bg-slate-800/80">
                  <th className="py-2.5 px-2.5 w-8 text-center whitespace-nowrap shrink-0">
                    <input
                      type="checkbox"
                      checked={isAllCurrentPageSelected}
                      onChange={toggleSelectAllCurrentPage}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-[var(--tenant-accent)] focus:ring-[var(--tenant-accent-border)] cursor-pointer"
                      title={isAllCurrentPageSelected ? L_UI.deselectPageTitle : L_UI.selectPageTitle}
                      aria-label={isAllCurrentPageSelected ? L_UI.deselectPageTitle : L_UI.selectPageTitle}
                    />
                  </th>

                  <th
                    onClick={() => handleSort('industry')}
                    className="py-2.5 px-2.5 whitespace-nowrap shrink-0 cursor-pointer hover:text-[var(--tenant-accent-text)] transition-colors select-none"
                    title={L_UI.sortNicheTitle}
                  >
                    <div className="flex items-center gap-1">
                      <span>{L_UI.colNiche}</span>
                      {renderSortIndicator('industry')}
                    </div>
                  </th>

                  <th
                    onClick={() => handleSort('company_name')}
                    className="py-2.5 px-2.5 whitespace-nowrap shrink-0 cursor-pointer hover:text-[var(--tenant-accent-text)] transition-colors select-none"
                    title={L_UI.sortCompanyTitle}
                  >
                    <div className="flex items-center gap-1">
                      <span>{L_UI.colCompanyRating}</span>
                      {renderSortIndicator('company_name')}
                    </div>
                  </th>

                  <th
                    onClick={() => handleSort('phone')}
                    className="py-2.5 px-2 whitespace-nowrap shrink-0 cursor-pointer hover:text-[var(--tenant-accent-text)] transition-colors select-none"
                    title={L_UI.sortPhoneTitle}
                  >
                    <div className="flex items-center gap-1">
                      <span>{L_UI.colPhone}</span>
                      {renderSortIndicator('phone')}
                    </div>
                  </th>

                  <th
                    onClick={() => handleSort('email')}
                    className="py-2.5 px-2 whitespace-nowrap shrink-0 cursor-pointer hover:text-[var(--tenant-accent-text)] transition-colors select-none"
                    title={L_UI.sortEmailTitle}
                  >
                    <div className="flex items-center gap-1">
                      <span>{L_UI.colEmail}</span>
                      {renderSortIndicator('email')}
                    </div>
                  </th>

                  <th className="py-2.5 px-2.5 text-right whitespace-nowrap shrink-0 w-56">
                    {L_UI.colActions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs">
                {paginatedLeads.map((lead) => {
                  const isSelected = selectedLead?.id === lead.id;
                  const isChecked = selectedLeadIds.has(lead.id);
                  const isMobile = isMobileNumber(lead.phone);
                  const waUrl = getWhatsAppUrl(lead);

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => {
                        setSelectedLead(lead);
                        if (lead.lat && lead.lon && mapInstanceRef.current && showMap) {
                          mapInstanceRef.current.flyTo([parseFloat(lead.lat), parseFloat(lead.lon)], 15, { duration: 0.8 });
                        }
                      }}
                      className={`cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-amber-50/60 dark:bg-amber-950/20'
                          : isSelected
                          ? 'bg-[var(--tenant-accent-soft)] font-medium'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-700/40'
                      }`}
                    >
                      <td className="py-2.5 px-2.5 w-8 text-center whitespace-nowrap shrink-0" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => toggleSelectRow(lead.id, e)}
                          aria-label={lead.company_name}
                          className="w-3.5 h-3.5 rounded border-slate-300 text-[var(--tenant-accent)] focus:ring-[var(--tenant-accent-border)] cursor-pointer"
                        />
                      </td>

                      <td className="py-2.5 px-2.5 whitespace-nowrap shrink-0">
                        <div className="flex items-center gap-1 whitespace-nowrap shrink-0">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
                            {lead.industry || 'General'}
                          </span>
                          {lead.cui && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-50 dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800 whitespace-nowrap shrink-0 tabular-nums">
                              {lead.cui}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-2.5 max-w-[270px]">
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-slate-900 dark:text-white truncate max-w-[170px]" title={lead.company_name}>
                              {lead.company_name}
                            </span>

                            {lead.rating ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800 whitespace-nowrap shrink-0 tabular-nums">
                                <Star size={9} className="fill-amber-500 text-amber-500 shrink-0" />
                                <span>{lead.rating}</span>
                                {lead.user_ratings_total ? (
                                  <span className="text-[9px] text-amber-600 dark:text-amber-400 font-medium">
                                    ({lead.user_ratings_total >= 1000 ? `${(lead.user_ratings_total / 1000).toFixed(1)}k` : lead.user_ratings_total})
                                  </span>
                                ) : null}
                              </span>
                            ) : null}

                            {lead.website && (
                              <a
                                href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-slate-400 hover:text-[var(--tenant-accent-text)] transition-colors shrink-0"
                                title={L_UI.officialSiteTitle}
                                aria-label={L_UI.officialSiteTitle}
                              >
                                <ExternalLink size={11} />
                              </a>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[260px]">
                            {lead.address || `${lead.city || ''}, ${lead.country || 'BE'}`}
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-2 whitespace-nowrap shrink-0">
                        {lead.phone ? (
                          <a
                            href={`tel:${lead.phone.replace(/\s+/g, '')}`}
                            onClick={(e) => e.stopPropagation()}
                            className="font-bold text-slate-800 dark:text-slate-200 hover:text-[var(--tenant-accent-text)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-xs tabular-nums"
                          >
                            <Phone size={10} className="text-slate-400 shrink-0" />
                            <span>{lead.phone}</span>
                            {isMobile && (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title={L_UI.mobileBadgeTitle}></span>
                            )}
                          </a>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic whitespace-nowrap shrink-0">-</span>
                        )}
                      </td>

                      <td className="py-2.5 px-2 whitespace-nowrap shrink-0 max-w-[170px]">
                        {lead.email ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleInitiateSend(lead, false);
                            }}
                            className="ui-accent-text font-medium hover:underline inline-flex items-center gap-1.5 truncate text-xs cursor-pointer text-left group"
                            title={L_UI.openConfirmEmailTitle}
                          >
                            <Mail size={11} className="shrink-0 ui-accent-text group-hover:scale-110 transition-transform" />
                            <span className="truncate max-w-[145px]">{lead.email}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic whitespace-nowrap shrink-0">-</span>
                        )}
                      </td>

                      <td className="py-2.5 px-2.5 text-right whitespace-nowrap shrink-0 w-56">
                        <div className="flex items-center justify-end gap-1 whitespace-nowrap shrink-0">
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="w-7 h-7 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs shrink-0 active:scale-95"
                              title={L_UI.waOneClickTitle}
                              aria-label={L_UI.waOneClickTitle}
                            >
                              <MessageCircle size={13} className="shrink-0" />
                            </a>
                          )}

                          {lead.email && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleInitiateSend(lead, true);
                              }}
                              className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                              title={L_UI.previewEmailTitle}
                              aria-label={L_UI.previewEmailTitle}
                            >
                              <Eye size={13} className="shrink-0" />
                            </button>
                          )}

                          {lead.email && (
                            lead.status === 'sent' ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleInitiateSend(lead);
                                }}
                                className="ui-accent-badge w-7 h-7 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                                title={L_UI.resendEmailTitle}
                                aria-label={L_UI.resendEmailTitle}
                              >
                                <RotateCcw size={12} className="shrink-0" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleInitiateSend(lead);
                                }}
                                className="w-7 h-7 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                                title={L_UI.sendNowTitle}
                                aria-label={L_UI.sendNowTitle}
                              >
                                <Send size={12} className="shrink-0" />
                              </button>
                            )
                          )}

                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.company_name + ' ' + (lead.address || lead.city))}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors shrink-0"
                            title={L_UI.openGmapsTitle}
                            aria-label={L_UI.openGmapsTitle}
                          >
                            <MapPin size={13} className="shrink-0" />
                          </a>

                          {onConvertToTenant && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onConvertToTenant(lead);
                              }}
                              className="w-7 h-7 rounded-full bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center transition-all cursor-pointer shadow-xs shrink-0 active:scale-95"
                              title={L_UI.convertTenantTitle}
                              aria-label={L_UI.convertTenantTitle}
                            >
                              <UserPlus size={13} className="shrink-0" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => openEditModal(lead, e)}
                            className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            title={L_UI.editCompanyTitle}
                            aria-label={L_UI.editCompanyTitle}
                          >
                            <Pencil size={12} className="shrink-0" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmState({ type: 'single', id: lead.id, name: lead.company_name });
                            }}
                            className="w-7 h-7 rounded-full border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            title={L_UI.deleteRowTitle}
                            aria-label={L_UI.deleteRowTitle}
                          >
                            <Trash2 size={12} className="shrink-0" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filteredLeads.length > 0 && (
          <div className="p-3 sm:px-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-3 flex-wrap bg-slate-50/50 dark:bg-slate-800/40 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
              <span>{L_UI.showLabel}</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-7 px-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
              >
                {[10, 15, 25, 50, 100].map(val => (
                  <option key={val} value={val}>{L_UI.perPage(val)}</option>
                ))}
              </select>
              <span>
                &bull; {L_UI.pageSummary(currentPage, totalPages, totalItems)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="h-7 px-2.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
              >
                <ChevronLeft size={13} className="shrink-0" />
                <span>{L_UI.prev}</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="h-7 px-2.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
              >
                <span>{L_UI.next}</span>
                <ChevronRight size={13} className="shrink-0" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Lead Modal */}
      {editingLead && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-fade-in overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setEditingLead(null); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-lg p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto overscroll-contain">
            <button
              type="button"
              onClick={() => setEditingLead(null)}
              aria-label={L_UI.close}
              className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <Pencil size={18} className="ui-accent-text shrink-0" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {L_UI.editModalTitle}
              </h2>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {L_UI.editCompanyName}
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.companyName}
                  onChange={(e) => setEditFormData({ ...editFormData, companyName: e.target.value })}
                  className="w-full h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-800 dark:text-white outline-none focus:border-[var(--tenant-accent)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {L_UI.editPhone}
                  </label>
                  <input
                    type="text"
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    placeholder="+32..."
                    className="w-full h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-800 dark:text-white outline-none focus:border-[var(--tenant-accent)]"
                  />
                </div>
                <div className="min-w-0">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {L_UI.editEmail}
                  </label>
                  <input
                    type="email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    placeholder="contact@..."
                    className="w-full h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-800 dark:text-white outline-none focus:border-[var(--tenant-accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {L_UI.editCity}
                  </label>
                  <input
                    type="text"
                    value={editFormData.city}
                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                    className="w-full h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-800 dark:text-white outline-none focus:border-[var(--tenant-accent)]"
                  />
                </div>
                <div className="min-w-0">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {L_UI.editVat}
                  </label>
                  <input
                    type="text"
                    value={editFormData.cui}
                    onChange={(e) => setEditFormData({ ...editFormData, cui: e.target.value })}
                    placeholder="BE..."
                    className="w-full h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-800 dark:text-white outline-none focus:border-[var(--tenant-accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {L_UI.editAddress}
                </label>
                <input
                  type="text"
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  className="w-full h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-800 dark:text-white outline-none focus:border-[var(--tenant-accent)]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {L_UI.editNotes}
                </label>
                <textarea
                  rows={2}
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-xs text-slate-800 dark:text-white outline-none focus:border-[var(--tenant-accent)]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="h-9 px-4 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {L_UI.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="ui-btn-primary h-9 px-5 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {savingEdit ? <RefreshCw size={13} className="animate-spin shrink-0" /> : <Check size={13} className="shrink-0" />}
                  <span>{savingEdit ? L_UI.saving : L_UI.saveChanges}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmState && (
        <div className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="ui-sheet rounded-2xl w-full max-w-md p-5 sm:p-6 relative text-center overscroll-contain">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
              <Trash2 size={24} />
            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5 tabular-nums">
              {deleteConfirmState.type === 'single'
                ? L_UI.delSingleQ(deleteConfirmState.name)
                : L_UI.delBulkQ(deleteConfirmState.ids?.length)}
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 max-w-sm mx-auto leading-relaxed">
              {L_UI.delWarning}
            </p>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmState(null)}
                className="h-9 px-4 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {L_UI.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={bulkActionLoading}
                className="h-9 px-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
              >
                {bulkActionLoading ? <RefreshCw size={13} className="animate-spin shrink-0" /> : <Trash2 size={13} className="shrink-0" />}
                <span>{bulkActionLoading ? L_UI.deleting : L_UI.delConfirmBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Send Confirm Modal */}
      {leadToSendConfirm && (() => {
        const recipientList = getLeadEmails(leadToSendConfirm.email);
        const isMultiple = recipientList.length > 1;
        const isResend = leadToSendConfirm.status === 'sent' || !!leadToSendConfirm.email_sent_at;

        return (
          <div className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="ui-sheet relative w-full max-w-md rounded-2xl p-6 space-y-5 overscroll-contain">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                    isResend
                      ? 'ui-accent-badge'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/40'
                  }`}>
                    {isResend ? <RotateCcw size={18} /> : <Send size={18} />}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {isResend ? L_UI.confirmResendTitle : L_UI.confirmSendTitle}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isResend ? L_UI.confirmResendSub : L_UI.confirmSendSub}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => !isSendingConfirm && setLeadToSendConfirm(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                  disabled={isSendingConfirm}
                  aria-label={L_UI.close}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/80 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{L_UI.lblCompany}</span>
                  <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[210px]">
                    {leadToSendConfirm.company_name}
                  </span>
                </div>
                {leadToSendConfirm.email_sent_at && (
                  <div className="flex items-center justify-between gap-2 tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400">{L_UI.lblPrevSent}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {new Date(leadToSendConfirm.email_sent_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                )}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                    {isMultiple ? L_UI.lblRecipients(recipientList.length) : L_UI.lblRecipient}
                  </span>
                  <div className="flex flex-col items-end gap-1 max-w-[230px]">
                    {recipientList.length > 0 ? (
                      recipientList.map((em, i) => (
                        <span key={i} className="font-semibold text-emerald-600 dark:text-emerald-400 truncate max-w-full">
                          {em}
                        </span>
                      ))
                    ) : (
                      <span className="font-semibold text-slate-400">
                        {leadToSendConfirm.email}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{L_UI.lblSubject}</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[210px]">
                    {leadToSendConfirm.draft_subject || L_UI.defaultSubject}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                  <button
                    type="button"
                    onClick={() => setShowEmailPreviewInConfirm(!showEmailPreviewInConfirm)}
                    className="w-full flex items-center justify-between text-xs font-bold ui-accent-text hover:opacity-80 py-0.5 transition-colors cursor-pointer select-none"
                  >
                    <span className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
                      <Eye size={13} className="shrink-0" />
                      <span>{showEmailPreviewInConfirm ? L_UI.hidePreview : L_UI.previewContent}</span>
                    </span>
                    <ChevronDown size={14} className={`transform transition-transform shrink-0 ${showEmailPreviewInConfirm ? 'rotate-180' : ''}`} />
                  </button>

                  {showEmailPreviewInConfirm && (
                    <div className="mt-2.5 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-h-48 overflow-y-auto text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed shadow-inner">
                      {leadToSendConfirm.draft_body ? (
                        leadToSendConfirm.draft_body
                      ) : (
                        <span className="italic text-slate-400">
                          {L_UI.autoGenNote}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isResend
                  ? (isMultiple
                    ? L_UI.confirmResendMulti(leadToSendConfirm.company_name, recipientList.length, recipientList.join(', '))
                    : L_UI.confirmResendSingle(leadToSendConfirm.company_name))
                  : (isMultiple
                    ? L_UI.confirmSendMulti(leadToSendConfirm.company_name, recipientList.length, recipientList.join(', '))
                    : L_UI.confirmSendSingle(leadToSendConfirm.company_name))}
              </p>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLeadToSendConfirm(null)}
                  disabled={isSendingConfirm}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {L_UI.cancel}
                </button>

                <button
                  type="button"
                  onClick={() => setShowEmailPreviewInConfirm(!showEmailPreviewInConfirm)}
                  disabled={isSendingConfirm}
                  className="ui-btn-secondary px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Eye size={13} className="ui-accent-text shrink-0" />
                  <span>{showEmailPreviewInConfirm ? L_UI.hideBtnShort : L_UI.showBtnShort}</span>
                </button>

                <button
                  type="button"
                  onClick={handleConfirmSendDirect}
                  disabled={isSendingConfirm}
                  className={isResend
                    ? 'ui-btn-primary px-4.5 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50'
                    : 'px-4.5 py-2 text-xs font-semibold text-white rounded-full shadow-sm transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 bg-emerald-600 hover:bg-emerald-700'
                  }
                >
                  {isSendingConfirm ? (
                    <>
                      <RefreshCw size={13} className="animate-spin shrink-0" />
                      <span>{L_UI.sendingMail}</span>
                    </>
                  ) : (
                    <>
                      {isResend ? <RotateCcw size={13} className="shrink-0" /> : <Send size={13} className="shrink-0" />}
                      <span>{isResend ? L_UI.resendNowBtn : L_UI.sendNowBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {selectedLeadForEmailReview && (
        <HarveyReviewEmailModal
          isOpen={!!selectedLeadForEmailReview}
          onClose={() => setSelectedLeadForEmailReview(null)}
          lead={selectedLeadForEmailReview}
          onUpdated={(updated) => {
            setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
            setSelectedLeadForEmailReview(updated);
          }}
          onSent={(sentLead) => {
            setLeads((prev) => prev.map((l) => (l.id === sentLead.id ? sentLead : l)));
            setSelectedLeadForEmailReview(null);
            showToast(L_UI.sendOk(sentLead.company_name));
            loadExistingLeads();
          }}
        />
      )}
    </div>
  );
}

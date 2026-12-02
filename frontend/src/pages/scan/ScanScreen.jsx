import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldAlert, Loader2, LogIn, LogOut, CheckCircle2, X, ShieldCheck, MapPin, Clock, Calendar, FileText, Coffee, Play, Lock } from 'lucide-react';
import { useTranslation } from '../../utils/i18n.jsx';
import { applyTenantTheme } from '../../utils/theme';
import LanguageToggle from '../../components/LanguageToggle';

const SCAN_COPY = {
  fr: {
    locale: 'fr-BE',
    timingWarn: 'Ce QR code a déjà été utilisé. En cas d’erreur, scannez le code affiché à l’instant sur la tablette.',
    invalidLinkErr: 'Lien invalide ou entreprise introuvable. Veuillez scanner le QR code affiché sur la tablette.',
    fillCredsErr: 'Veuillez saisir votre code employé et votre code PIN.',
    scanErr: 'Erreur lors du pointage',
    assignedSiteFallback: 'Site de travail assigné',
    lblIn: 'ENTRÉE',
    lblOut: 'SORTIE',
    lblBreakStart: 'DÉBUT DE PAUSE',
    lblBreakEnd: 'REPRISE DU TRAVAIL',
    scanErrorHeading: 'Erreur de scan',
    retryBtn: 'Réessayer',
    gdprTitle: 'Notice d’information — Traitement des données',
    gdprSub: 'Règlement (UE) 2016/679 • CJUE C-55/18 & Droit Social',
    gdprLegalBadge: 'Base légale obligatoire',
    gdprLegalText: 'Conformément à la directive européenne et à la jurisprudence CJUE C-55/18 (SPF Emploi), l’employeur est légalement tenu d’assurer un suivi objectif et fiable des heures travaillées chaque jour.',
    gdprSec1Title: '1. Responsable du traitement',
    gdprSec1Pre: 'Vos données sont traitées par votre employeur :',
    gdprEmployerFallback: 'Entreprise employeuse',
    gdprSec1Post: ', en qualité de responsable via la plateforme QR Time.',
    gdprSec2Title: '2. Finalité et base juridique',
    gdprSec2P1Label: 'Obligation légale (Art. 6 par. 1 pt c du RGPD) :',
    gdprSec2P1Text: 'Suivi du temps de travail et conformité lors des inspections sociales SPF Emploi / FOD WASO.',
    gdprSec2P2Label: 'Intérêt légitime (Art. 6 par. 1 pt f du RGPD) :',
    gdprSec2P2Text: 'Fiabilité du pointage électronique et sécurité du lieu de travail.',
    gdprSec3Title: '3. Catégories de données collectées',
    gdprSec3Text: 'Lors du scan sont enregistrés : le nom, le code employé, le type de pointage (entrée/sortie), la date et l’heure exactes, le lieu de travail, l’adresse IP et l’identifiant du kiosk.',
    gdprSec4Title: '4. Durée de conservation',
    gdprSec4Text: 'Les relevés de pointage sont conservés pendant la durée légale imposée par le droit social belge pour les documents sociaux.',
    gdprSec5Title: '5. Vos droits conformément au RGPD',
    gdprSec5Text: 'Vous bénéficiez d’un droit d’accès (Art. 15), de rectification via les RH (Art. 16), de limitation et de réclamation auprès de l’APD / GBA (www.autoriteprotectiondonnees.be).',
    gdprFooterNote: 'Conformité droit social UE & Belgique',
    understoodBtn: 'J’ai compris',
    punchRecordedTitle: 'Pointage enregistré !',
    badgeIn: 'ENTRÉE EN SERVICE',
    badgeOut: 'FIN DE SERVICE',
    badgeBreakStart: 'PAUSE EN COURS',
    badgeBreakEnd: 'REPRISE DU TRAVAIL',
    exactTime: 'Heure exacte :',
    dateLbl: 'Date :',
    workSiteLbl: 'Lieu de travail :',
    certLbl: 'Certification électronique :',
    greetingIn: 'Bonjour / bon courage pour votre service !',
    greetingOut: 'Au revoir et bonne journée !',
    gdprCardTitle: 'Notice d’information RGPD',
    gdprCardDesc: 'Les données de pointage sont sécurisées et traitées conformément à CJUE C-55/18 et au RGPD (UE) 2016/679.',
    gdprCardBtn: 'Notice d’information & droits RGPD',
    portalSub: 'Portail de pointage',
    empCodeLbl: 'Code Employé',
    empCodePh: 'Ex : EMP001',
    pinLbl: 'PIN (4 chiffres)',
    forgotPinBtn: 'Code PIN oublié',
    rememberLbl: 'Mémoriser mon code',
    btnShiftIn: 'Début de service',
    btnBreak: 'Pause',
    btnShiftOut: 'Fin de service',
    btnResume: 'Reprendre',
    btnIn: 'Entrée',
    btnOut: 'Sortie',
    statusIn: 'Vous êtes pointé en ENTRÉE.',
    statusBreak: 'Vous êtes en PAUSE.',
    statusOut: 'Vous êtes pointé en SORTIE.',
    gdprTrigger: 'Notice RGPD & Droit Social UE',
    footerBrand: 'Système sécurisé QR Time',
    footerRegion: 'Conformité UE & Belgique',
    forgotModalTitle: 'Récupération du PIN',
    forgotModalDesc: 'Saisissez votre code employé pour avertir l’administrateur. Veuillez ensuite lui demander votre nouveau PIN.',
    forgotMissingErr: 'Veuillez saisir votre code employé.',
    forgotSendErr: 'Erreur lors de l’envoi de la demande.',
    forgotSubmitBtn: 'Envoyer la demande'
  },
  nl: {
    locale: 'nl-BE',
    timingWarn: 'Deze QR-code werd eerder gebruikt. Als u fouten ervaart, scan dan de actuele code op het tabletscherm.',
    invalidLinkErr: 'Ongeldige link of bedrijf niet gevonden. Scan de QR-code rechtstreeks vanaf de kiosk-tablet.',
    fillCredsErr: 'Vul uw werknemerscode en pincode in.',
    scanErr: 'Fout bij het inklokken',
    assignedSiteFallback: 'Toegewezen werkplek',
    lblIn: 'INKLOKKEN',
    lblOut: 'UITKLOKKEN',
    lblBreakStart: 'BEGIN PAUZE',
    lblBreakEnd: 'HERVATTEN',
    scanErrorHeading: 'Scanfout',
    retryBtn: 'Opnieuw proberen',
    gdprTitle: 'Informatiebericht — Gegevensverwerking',
    gdprSub: 'Verordening (EU) 2016/679 • HvJ EU C-55/18 & Sociaal Recht',
    gdprLegalBadge: 'Verplichte rechtsgrondslag',
    gdprLegalText: 'Volgens de Europese richtlijn en het arrest HvJ EU C-55/18 (FOD WASO) is elke werkgever wettelijk verplicht een objectieve registratie bij te houden van de dagelijks gewerkte uren.',
    gdprSec1Title: '1. Verwerkingsverantwoordelijke',
    gdprSec1Pre: 'Uw gegevens worden verwerkt door uw werkgever:',
    gdprEmployerFallback: 'Werkgever',
    gdprSec1Post: ', als verantwoordelijke via het QR Time-platform.',
    gdprSec2Title: '2. Doel en rechtsgrond',
    gdprSec2P1Label: 'Wettelijke verplichting (Art. 6 lid 1 sub c AVG) :',
    gdprSec2P1Text: 'Tijdregistratie en naleving van inspecties door FOD WASO / SPF Emploi.',
    gdprSec2P2Label: 'Gerechtvaardigd belang (Art. 6 lid 1 sub f AVG) :',
    gdprSec2P2Text: 'Nauwkeurigheid van elektronische tijdsregistratie en veiligheid op de werkvloer.',
    gdprSec3Title: '3. Verzamelde gegevenscategorieën',
    gdprSec3Text: 'Bij een scan worden geregistreerd: naam, werknemerscode, registratietype (in/uit), exact tijdstip, werkplek, IP-adres en kiosk-identificatie.',
    gdprSec4Title: '4. Bewaartermijn',
    gdprSec4Text: 'Prikklokgegevens worden bewaard volgens de wettelijke termijnen van het Belgisch arbeidsrecht voor sociale documenten.',
    gdprSec5Title: '5. Uw rechten onder de AVG',
    gdprSec5Text: 'U heeft recht op inzage (Art. 15), correctie via HR (Art. 16), beperking en klacht bij de GBA (www.gegevensbeschermingsautoriteit.be).',
    gdprFooterNote: 'Conform EU & Belgisch arbeidsrecht',
    understoodBtn: 'Begrepen',
    punchRecordedTitle: 'Registratie voltooid!',
    badgeIn: 'DIENST GESTART',
    badgeOut: 'DIENST BEËINDIGD',
    badgeBreakStart: 'PAUZE GESTART',
    badgeBreakEnd: 'WERK HERVAT',
    exactTime: 'Exact tijdstip:',
    dateLbl: 'Datum:',
    workSiteLbl: 'Werkplek:',
    certLbl: 'Elektronische certificering:',
    greetingIn: 'Goedemorgen / werk ze!',
    greetingOut: 'Tot ziens, nog een fijne dag!',
    gdprCardTitle: 'AVG-informatiebericht',
    gdprCardDesc: 'Uw gegevens worden beveiligd en verwerkt conform HvJ EU C-55/18 en AVG (EU) 2016/679.',
    gdprCardBtn: 'Informatie & AVG-rechten',
    portalSub: 'Tijdregistratieportaal',
    empCodeLbl: 'Werknemerscode',
    empCodePh: 'Bv: EMP001',
    pinLbl: 'Pincode (4 cijfers)',
    forgotPinBtn: 'Pincode vergeten',
    rememberLbl: 'Code onthouden',
    btnShiftIn: 'Dienst starten',
    btnBreak: 'Pauze',
    btnShiftOut: 'Dienst eindigen',
    btnResume: 'Hervatten',
    btnIn: 'Inklokken',
    btnOut: 'Uitklokken',
    statusIn: 'U bent ingeklokt (IN).',
    statusBreak: 'U heeft PAUZE.',
    statusOut: 'U bent uitgeklokt (UIT).',
    gdprTrigger: 'AVG / GDPR & EU Sociaal Recht',
    footerBrand: 'Beveiligd systeem QR Time',
    footerRegion: 'EU & België conform',
    forgotModalTitle: 'Pincode herstellen',
    forgotModalDesc: 'Vul uw werknemerscode in om de beheerder te waarschuwen. Vraag vervolgens persoonlijk uw nieuwe pincode op.',
    forgotMissingErr: 'Vul uw werknemerscode in.',
    forgotSendErr: 'Fout bij verzenden van het verzoek.',
    forgotSubmitBtn: 'Verzoek verzenden'
  },
  en: {
    locale: 'en-GB',
    timingWarn: 'This QR code was already used. If you get an error, scan the live QR code on the tablet screen.',
    invalidLinkErr: 'Invalid link or company not found. Please scan the QR code shown on the kiosk tablet.',
    fillCredsErr: 'Please enter both your Employee Code and PIN.',
    scanErr: 'Error recording punch',
    assignedSiteFallback: 'Assigned workplace',
    lblIn: 'CHECK-IN',
    lblOut: 'CHECK-OUT',
    lblBreakStart: 'BREAK STARTED',
    lblBreakEnd: 'WORK RESUMED',
    scanErrorHeading: 'Scan Error',
    retryBtn: 'Try Again',
    gdprTitle: 'Privacy Notice — Data Processing',
    gdprSub: 'Regulation (EU) 2016/679 • CJEU C-55/18 & Labor Law',
    gdprLegalBadge: 'Mandatory Legal Basis',
    gdprLegalText: 'Under EU Directive and CJEU C-55/18 (Belgian FPS Employment), the employer is legally required to keep an objective record of daily hours worked by each employee.',
    gdprSec1Title: '1. Data Controller',
    gdprSec1Pre: 'Your data is processed by your employer:',
    gdprEmployerFallback: 'Employing Company',
    gdprSec1Post: ', acting as Data Controller via QR Time.',
    gdprSec2Title: '2. Purpose and Legal Basis',
    gdprSec2P1Label: 'Legal obligation (Art. 6(1)(c) GDPR):',
    gdprSec2P1Text: 'Working-time tracking and compliance with social inspection (SPF Emploi / FOD WASO).',
    gdprSec2P2Label: 'Legitimate interest (Art. 6(1)(f) GDPR):',
    gdprSec2P2Text: 'Ensuring accurate timekeeping and workplace security.',
    gdprSec3Title: '3. Data Categories Collected',
    gdprSec3Text: 'Upon scanning: employee name, code, punch type (in/out), exact date & time, location, IP address, and kiosk device ID.',
    gdprSec4Title: '4. Data Retention',
    gdprSec4Text: 'Attendance logs are retained for the statutory period mandated by Belgian social law.',
    gdprSec5Title: '5. Your GDPR Rights',
    gdprSec5Text: 'You have the right to access (Art. 15), rectify via HR (Art. 16), restrict processing, and complain to the Belgian APD / GBA.',
    gdprFooterNote: 'EU & Belgium labor law compliant',
    understoodBtn: 'Got it',
    punchRecordedTitle: 'Punch Recorded!',
    badgeIn: 'SHIFT CHECK-IN',
    badgeOut: 'SHIFT CHECK-OUT',
    badgeBreakStart: 'ON BREAK',
    badgeBreakEnd: 'WORK RESUMED',
    exactTime: 'Exact time:',
    dateLbl: 'Date:',
    workSiteLbl: 'Work site:',
    certLbl: 'Electronic certification:',
    greetingIn: 'Good morning / have a great shift!',
    greetingOut: 'Goodbye, have a nice day!',
    gdprCardTitle: 'GDPR Privacy Notice',
    gdprCardDesc: 'Attendance data is encrypted and processed under CJEU C-55/18 and GDPR (EU) 2016/679.',
    gdprCardBtn: 'Privacy Notice & GDPR Rights',
    portalSub: 'Timekeeping Portal',
    empCodeLbl: 'Employee Code',
    empCodePh: 'e.g. EMP001',
    pinLbl: 'PIN (4 digits)',
    forgotPinBtn: 'Forgot PIN',
    rememberLbl: 'Remember my code',
    btnShiftIn: 'Start Shift',
    btnBreak: 'Break',
    btnShiftOut: 'End Shift',
    btnResume: 'Resume',
    btnIn: 'Clock In',
    btnOut: 'Clock Out',
    statusIn: 'You are clocked IN.',
    statusBreak: 'You are currently ON BREAK.',
    statusOut: 'You are clocked OUT.',
    gdprTrigger: 'GDPR & EU Labor Notice',
    footerBrand: 'Protected by QR Time',
    footerRegion: 'EU & Belgium Compliance',
    forgotModalTitle: 'PIN Recovery',
    forgotModalDesc: 'Enter your employee code to notify your administrator. Please request your new PIN directly from them.',
    forgotMissingErr: 'Please enter your employee code.',
    forgotSendErr: 'Failed to submit request.',
    forgotSubmitBtn: 'Send Request'
  }
};

export default function ScanScreen() {
  const { language, t } = useTranslation();
  const c = SCAN_COPY[language] || SCAN_COPY.fr;

  const [searchParams] = useSearchParams();
  const [tenantId, setTenantId] = useState(() => searchParams.get('t') || searchParams.get('tenantId') || null);
  const [kioskId, setKioskId] = useState(() => searchParams.get('k') || searchParams.get('kioskId') || null);
  const tsParam = searchParams.get('ts');
  const ts = tsParam ? parseInt(tsParam, 10) : Math.floor(Date.now() / 1000);
  const otpParam = searchParams.get('otp') || searchParams.get('nonce') || '';

  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timingNotice, setTimingNotice] = useState(null);

  const getInitialCredentials = () => {
    try {
      const savedCreds = localStorage.getItem('emp_saved_credentials');
      if (savedCreds) {
        const parsed = JSON.parse(savedCreds);
        if (parsed.code) {
          return { code: parsed.code, pin: parsed.pin || '', remember: true };
        }
      }
    } catch (e) {}
    const legacyCode = localStorage.getItem('saved_employee_code') || '';
    const legacyPin = localStorage.getItem('saved_employee_pin') || '';
    return { code: legacyCode, pin: legacyPin, remember: !!legacyCode || true };
  };

  const initialCreds = React.useMemo(() => getInitialCredentials(), []);
  const [employeeCode, setEmployeeCode] = useState(initialCreds.code);
  const [pinCode, setPinCode] = useState(initialCreds.pin);
  const [rememberMe, setRememberMe] = useState(initialCreds.remember ?? true);
  const [showPin] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [scanDetails, setScanDetails] = useState(null);
  const [employeeInfo, setEmployeeInfo] = useState(null);

  const [employeeStatus, setEmployeeStatus] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  const [showGdprModal, setShowGdprModal] = useState(false);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotCode, setForgotCode] = useState('');
  const [forgotStatus, setForgotStatus] = useState(null);
  const [forgotMsg, setForgotMsg] = useState('');

  useEffect(() => {
    let isMounted = true;

    const initScanScreen = async () => {
      setLoading(true);
      setError(null);
      setTimingNotice(null);

      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      let resolvedTenantId = searchParams.get('t') || searchParams.get('tenantId') || tenantId;
      let resolvedKioskId = searchParams.get('k') || searchParams.get('kioskId') || kioskId;

      if (!resolvedTenantId) {
        const hostname = window.location.hostname;
        const parts = hostname.split('.');
        if (parts[0] !== 'localhost' && !/^[0-9]+$/.test(parts[0]) && parts[0] !== 'qr' && parts[0] !== 'scan') {
          try {
            const brandingRes = await fetch(`${apiUrl}/api/tenants/public-branding?subdomain=${encodeURIComponent(parts[0])}`);
            if (brandingRes.ok) {
              const bData = await brandingRes.json();
              if (bData && bData.found) {
                resolvedTenantId = bData.id;
                if (isMounted) {
                  setTenantId(bData.id);
                  setTenant(bData);
                }
              }
            }
          } catch (e) {
            console.warn('Subdomain detection warning:', e);
          }
        }
      }

      if (resolvedTenantId) {
        try {
          const res = await fetch(`${apiUrl}/api/tenants/${resolvedTenantId}`);
          if (res.ok) {
            const data = await res.json();
            if (isMounted) {
              setTenant(data);
              setTenantId(resolvedTenantId);
              applyTenantTheme(data?.theme_color || '#18181B');

              try {
                const tenantSpecific = localStorage.getItem(`emp_saved_credentials_${resolvedTenantId}`);
                if (tenantSpecific) {
                  const p = JSON.parse(tenantSpecific);
                  if (p.code) {
                    setEmployeeCode(p.code);
                    setPinCode(p.pin || '');
                    setRememberMe(true);
                  }
                } else if (employeeCode) {
                  const expectedPrefix = (data.name || '').substring(0, 3).toUpperCase();
                  if (expectedPrefix && !employeeCode.toUpperCase().startsWith(expectedPrefix)) {
                    setEmployeeCode('');
                    setPinCode('');
                  }
                }
              } catch (e) {}
            }
          }
        } catch (err) {
          console.warn('Tenant fetch error:', err);
        }

        if (!resolvedKioskId) {
          try {
            const kiosksRes = await fetch(`${apiUrl}/api/tenants/${resolvedTenantId}/kiosks`);
            if (kiosksRes.ok) {
              const kiosks = await kiosksRes.json();
              if (kiosks && kiosks.length > 0 && isMounted) {
                resolvedKioskId = kiosks[0].id;
                setKioskId(kiosks[0].id);
              }
            }
          } catch (kErr) {
            console.warn('Kiosk fetch error:', kErr);
          }
        }
      }

      if (tsParam) {
        const now = Math.floor(Date.now() / 1000);
        const parsedTs = parseInt(tsParam, 10);
        if (!isNaN(parsedTs) && (now - parsedTs > 900 || parsedTs - now > 300)) {
          if (isMounted) {
            setTimingNotice(c.timingWarn);
          }
        }
      }

      if (!resolvedTenantId && isMounted) {
        setError(c.invalidLinkErr);
      }

      if (isMounted) {
        setLoading(false);
      }
    };

    initScanScreen();

    return () => {
      isMounted = false;
    };
  }, [searchParams]);

  const handleScan = async (actionType) => {
    if (!employeeCode || !pinCode) {
      setError(c.fillCredsErr);
      return;
    }

    if (rememberMe) {
      if (tenantId) {
        try {
          localStorage.setItem(`emp_saved_credentials_${tenantId}`, JSON.stringify({ code: employeeCode, pin: pinCode }));
        } catch (e) {}
      }
      localStorage.setItem('saved_employee_code', employeeCode);
      localStorage.setItem('saved_employee_pin', pinCode);
      try {
        localStorage.setItem('emp_saved_credentials', JSON.stringify({ code: employeeCode, pin: pinCode }));
      } catch (e) {}
    } else {
      if (tenantId) {
        localStorage.removeItem(`emp_saved_credentials_${tenantId}`);
      }
      localStorage.removeItem('saved_employee_code');
      localStorage.removeItem('saved_employee_pin');
      localStorage.removeItem('emp_saved_credentials');
    }

    setSubmitting(true);
    setError(null);

    try {
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      const res = await fetch(`${apiUrl}/api/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: tenantId,
          kiosk_id: kioskId,
          employee_code: employeeCode,
          pin_code: pinCode,
          type: actionType,
          ts,
          otp: otpParam
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || c.scanErr);
      }

      setEmployeeInfo(data.employee);
      setScanDetails({
        actionType,
        timestamp: data.timestamp || new Date().toISOString(),
        timesheetId: data.timesheet_id,
        locationName: data.location_name || employeeStatus?.locationName || tenant?.name || c.assignedSiteFallback
      });

      let msgLabel = c.lblIn;
      if (actionType === 'OUT') msgLabel = c.lblOut;
      if (actionType === 'BREAK_START') msgLabel = c.lblBreakStart;
      if (actionType === 'BREAK_END') msgLabel = c.lblBreakEnd;
      setSuccessMsg(msgLabel);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (employeeCode && pinCode.length === 4) {
      const checkStatus = async () => {
        setCheckingStatus(true);
        setError(null);
        try {
          const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
          const res = await fetch(`${apiUrl}/api/scan/status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tenant_id: tenantId,
              kiosk_id: kioskId,
              employee_code: employeeCode,
              pin_code: pinCode,
              ts,
              otp: otpParam
            })
          });
          const data = await res.json();
          if (res.ok) {
            setEmployeeStatus({
              lastAction: data.lastAction,
              showPhoto: data.showPhoto,
              locationName: data.location_name,
              allowBreaks: !!data.allowBreaks
            });
            setError(null);
          } else if (data.error) {
            setError(data.error);
          }
        } catch (e) {
        } finally {
          setCheckingStatus(false);
        }
      };
      checkStatus();
    } else {
      setEmployeeStatus(null);
    }
  }, [pinCode, employeeCode, tenantId, kioskId]);

  useEffect(() => {
    if (!showGdprModal && !showForgotModal) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (showGdprModal) setShowGdprModal(false);
        if (showForgotModal) setShowForgotModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGdprModal, showForgotModal]);

  const handleForgotPin = async () => {
    if (!forgotCode) {
      setForgotMsg(c.forgotMissingErr);
      setForgotStatus('error');
      return;
    }

    setForgotStatus('loading');
    try {
      const apiUrl = `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}`;
      const res = await fetch(`${apiUrl}/api/scan/reset-pin-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: tenantId,
          employee_code: forgotCode
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || c.forgotSendErr);

      setForgotStatus('success');
      setForgotMsg(data.message);
    } catch (err) {
      setForgotStatus('error');
      setForgotMsg(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error && !tenant) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-red-100 dark:border-red-900 max-w-md w-full text-center">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{c.scanErrorHeading}</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="ui-btn-primary px-6 py-2.5 font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            {c.retryBtn}
          </button>
        </div>
      </div>
    );
  }

  const themeColor = tenant?.theme_color || '#18181B';

  const renderGdprModal = () => {
    if (!showGdprModal) return null;
    return (
      <div
        className="ui-sheet-backdrop z-50 flex items-center justify-center p-3 sm:p-4 select-none animate-in fade-in duration-200 text-left overscroll-contain"
        onClick={() => setShowGdprModal(false)}
      >
        <div
          className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200"
          onClick={e => e.stopPropagation()}
        >
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/60 dark:bg-slate-800/40 gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                <ShieldCheck size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                  {c.gdprTitle}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {c.gdprSub}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label={t('close')}
              onClick={() => setShowGdprModal(false)}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X size={15} />
            </button>
          </div>

          <div className="p-5 overflow-y-auto text-xs text-slate-600 dark:text-slate-300 space-y-3.5 leading-relaxed">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl text-slate-800 dark:text-slate-200 text-xs">
              <div className="font-bold flex items-center gap-1.5 mb-1 text-slate-900 dark:text-white text-[11px] uppercase tracking-wider">
                <Lock size={12} className="text-emerald-500" />
                <span>{c.gdprLegalBadge}</span>
              </div>
              {c.gdprLegalText}
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                {c.gdprSec1Title}
              </h4>
              <p>
                {c.gdprSec1Pre} <strong>{tenant?.name || c.gdprEmployerFallback}</strong>{c.gdprSec1Post}
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                {c.gdprSec2Title}
              </h4>
              <p className="mb-1.5">
                • <strong>{c.gdprSec2P1Label}</strong> {c.gdprSec2P1Text}
              </p>
              <p>
                • <strong>{c.gdprSec2P2Label}</strong> {c.gdprSec2P2Text}
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                {c.gdprSec3Title}
              </h4>
              <p>{c.gdprSec3Text}</p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                {c.gdprSec4Title}
              </h4>
              <p>{c.gdprSec4Text}</p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-[11px] uppercase tracking-wider mb-1">
                {c.gdprSec5Title}
              </h4>
              <p>{c.gdprSec5Text}</p>
            </div>
          </div>

          <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-3">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              {c.gdprFooterNote}
            </span>
            <button
              type="button"
              onClick={() => setShowGdprModal(false)}
              className="px-5 h-9 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              {c.understoodBtn}
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (successMsg && scanDetails) {
    const isEntry = scanDetails.actionType === 'IN';
    const scanDate = new Date(scanDetails.timestamp);
    const dateFormatted = scanDate.toLocaleDateString(c.locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const timeFormatted = scanDate.toLocaleTimeString(c.locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4 sm:p-6" style={{ backgroundColor: `${themeColor}10` }}>
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 max-w-sm w-full text-center animate-in fade-in zoom-in-95 duration-300">
          <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <CheckCircle2 size={36} />
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-1">
            {c.punchRecordedTitle}
          </h1>

          <div
            className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider my-3 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: scanDetails.actionType === 'IN' ? '#dcfce7' :
                               scanDetails.actionType === 'BREAK_START' ? '#fef3c7' :
                               scanDetails.actionType === 'BREAK_END' ? '#e0f2fe' : '#f4f4f5',
              color: scanDetails.actionType === 'IN' ? '#166534' :
                     scanDetails.actionType === 'BREAK_START' ? '#b45309' :
                     scanDetails.actionType === 'BREAK_END' ? '#0369a1' : '#27272a'
            }}
          >
            {scanDetails.actionType === 'IN' && <LogIn size={14} />}
            {scanDetails.actionType === 'OUT' && <LogOut size={14} />}
            {scanDetails.actionType === 'BREAK_START' && <Coffee size={14} />}
            {scanDetails.actionType === 'BREAK_END' && <Play size={14} />}
            <span>
              {scanDetails.actionType === 'IN' && c.badgeIn}
              {scanDetails.actionType === 'OUT' && c.badgeOut}
              {scanDetails.actionType === 'BREAK_START' && c.badgeBreakStart}
              {scanDetails.actionType === 'BREAK_END' && c.badgeBreakEnd}
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 text-left space-y-2.5 my-4 border border-slate-100 dark:border-slate-700/50">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock size={14} className="text-slate-400 shrink-0" /> {c.exactTime}
              </span>
              <strong className="text-slate-900 dark:text-white text-sm font-bold tabular-nums tracking-tight">{timeFormatted}</strong>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <Calendar size={14} className="text-slate-400 shrink-0" /> {c.dateLbl}
              </span>
              <strong className="text-slate-800 dark:text-slate-200 capitalize text-right text-xs font-bold">{dateFormatted}</strong>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <MapPin size={14} className="text-slate-400 shrink-0" /> {c.workSiteLbl}
              </span>
              <strong className="text-slate-800 dark:text-slate-200 truncate max-w-[150px] text-right text-xs font-bold" title={scanDetails.locationName}>
                {scanDetails.locationName}
              </strong>
            </div>

            {scanDetails.timesheetId && (
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
                <span>{c.certLbl}</span>
                <span className="font-bold text-slate-600 dark:text-slate-300 tabular-nums">#PNT-{scanDetails.timesheetId}</span>
              </div>
            )}
          </div>

          {employeeInfo && employeeInfo.showPhoto !== false && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-3.5 flex items-center gap-3 text-left border border-slate-100 dark:border-slate-800 mb-5">
              {employeeInfo.avatar_path && !employeeInfo.avatar_path.includes('default-avatar') ? (
                <img
                  src={(employeeInfo.avatar_path?.startsWith('http') ? employeeInfo.avatar_path : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${employeeInfo.avatar_path}`)}
                  alt=""
                  className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700 text-sm shrink-0"
                style={employeeInfo.avatar_path && !employeeInfo.avatar_path.includes('default-avatar') ? { display: 'none' } : {}}
              >
                {employeeInfo.first_name?.[0] || '?'}{employeeInfo.last_name?.[0] || ''}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                  {employeeInfo.first_name} {employeeInfo.last_name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {isEntry ? c.greetingIn : c.greetingOut}
                </p>
              </div>
            </div>
          )}

          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-200/70 dark:border-slate-700/60 mb-2 text-left">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-800 dark:text-white">
                    {c.gdprCardTitle}
                  </span>
                  <span className="text-[9px] uppercase px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-extrabold border border-emerald-200/60 dark:border-emerald-800/50 whitespace-nowrap shrink-0">
                    UE / BE
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                  {c.gdprCardDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowGdprModal(true)}
              className="mt-2.5 w-full h-9 rounded-full bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95 whitespace-nowrap shrink-0"
            >
              <FileText size={13} />
              <span>{c.gdprCardBtn}</span>
            </button>
          </div>
        </div>

        {renderGdprModal()}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col p-6" style={{ background: 'var(--ui-canvas-mesh)' }}>
      <div className="flex justify-end mb-2">
        <LanguageToggle />
      </div>
      <div className="max-w-md w-full mx-auto flex-1 flex flex-col justify-center">
        <div className="ui-card rounded-2xl overflow-hidden">
          <div className="p-6 text-center border-b border-white/10 bg-[#0C0C0E]">
            {tenant?.logo_url ? (
              <img src={tenant.logo_url.startsWith('http') ? tenant.logo_url : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}${tenant.logo_url}`} alt="Logo" className="h-14 object-contain mx-auto mb-3 filter drop-shadow-md" />
            ) : (
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-black shadow-sm mx-auto mb-3"
                style={{ backgroundColor: 'var(--tenant-accent)', color: 'var(--tenant-accent-fg)' }}
              >
                {tenant?.name ? tenant.name.substring(0, 2).toUpperCase() : 'QR'}
              </div>
            )}
            <h1 className="text-lg font-bold text-white">{tenant?.name || 'QR Time'}</h1>
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mt-1">{c.portalSub}</p>
          </div>

          <div className="p-6">
            {timingNotice && (
              <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-2xl text-amber-800 dark:text-amber-300 text-xs font-medium text-center">
                {timingNotice}
              </div>
            )}
            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl flex items-start gap-3 text-sm">
                <ShieldAlert size={18} className="shrink-0 mt-0.5" />
                <p className="font-medium">{error}</p>
              </div>
            )}

            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {c.empCodeLbl}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={employeeCode}
                  onChange={e => setEmployeeCode(e.target.value.toUpperCase())}
                  placeholder={c.empCodePh}
                  className="w-full px-4 h-11 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all shadow-sm font-bold"
                />
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {c.pinLbl}
              </label>
              <div className="relative">
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  value={pinCode}
                  onChange={e => setPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  style={{ WebkitTextSecurity: showPin ? 'none' : 'disc' }}
                  className="w-full px-4 h-11 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all shadow-sm font-bold tracking-[0.5em]"
                />
              </div>
              <div className="mt-2 flex justify-end px-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs text-primary-500 hover:text-primary-600 font-bold px-3 py-1 rounded-full hover:bg-primary-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.forgotPinBtn}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-6 ml-2">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="rounded text-primary-500 focus:ring-primary-500"
              />
              <label htmlFor="remember" className="text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                {c.rememberLbl}
              </label>
            </div>

            {employeeStatus?.allowBreaks ? (
              <div className="space-y-3 relative">
                {checkingStatus && (
                  <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center z-10 rounded-full">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
                  </div>
                )}

                {(!employeeStatus?.lastAction || employeeStatus?.lastAction === 'OUT') && (
                  <button
                    onClick={() => handleScan('IN')}
                    disabled={submitting}
                    className="w-full relative overflow-hidden group h-14 rounded-full font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm bg-white border-2 border-green-500 text-green-600 hover:bg-green-50 focus:ring-4 focus:ring-green-100 dark:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogIn size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>{c.btnShiftIn}</span>
                  </button>
                )}

                {(employeeStatus?.lastAction === 'IN' || employeeStatus?.lastAction === 'BREAK_END') && (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleScan('BREAK_START')}
                      disabled={submitting}
                      className="h-14 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm bg-amber-500 hover:bg-amber-600 text-white focus:ring-4 focus:ring-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Coffee size={18} />
                      <span>{c.btnBreak}</span>
                    </button>
                    <button
                      onClick={() => handleScan('OUT')}
                      disabled={submitting}
                      className="h-14 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm bg-slate-900 text-white hover:bg-slate-800 focus:ring-4 focus:ring-slate-200 dark:border-2 dark:border-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <LogOut size={18} />
                      <span>{c.btnShiftOut}</span>
                    </button>
                  </div>
                )}

                {employeeStatus?.lastAction === 'BREAK_START' && (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleScan('BREAK_END')}
                      disabled={submitting}
                      className="h-14 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-4 focus:ring-emerald-200 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play size={18} />
                      <span>{c.btnResume}</span>
                    </button>
                    <button
                      onClick={() => handleScan('OUT')}
                      disabled={submitting}
                      className="h-14 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm bg-slate-900 text-white hover:bg-slate-800 focus:ring-4 focus:ring-slate-200 dark:border-2 dark:border-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <LogOut size={18} />
                      <span>{c.btnShiftOut}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 relative">
                {checkingStatus && (
                  <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center z-10 rounded-full">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
                  </div>
                )}

                <button
                  onClick={() => handleScan('IN')}
                  disabled={submitting || (employeeStatus?.lastAction === 'IN')}
                  className={`relative overflow-hidden group h-14 rounded-full font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap shrink-0 ${
                    employeeStatus?.lastAction === 'IN'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                      : 'bg-white border-2 border-green-500 text-green-600 hover:bg-green-50 focus:ring-4 focus:ring-green-100 dark:bg-slate-800 cursor-pointer'
                  }`}
                >
                  <LogIn size={20} className={employeeStatus?.lastAction !== 'IN' ? 'group-hover:-translate-x-1 transition-transform' : ''} />
                  <span>{c.btnIn}</span>
                </button>

                <button
                  onClick={() => handleScan('OUT')}
                  disabled={submitting || (employeeStatus?.lastAction === 'OUT' || employeeStatus?.lastAction === null)}
                  className={`relative overflow-hidden group h-14 rounded-full font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap shrink-0 ${
                    (employeeStatus?.lastAction === 'OUT' || employeeStatus?.lastAction === null)
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                      : 'bg-slate-900 text-white hover:bg-slate-800 focus:ring-4 focus:ring-slate-200 dark:border-2 dark:border-slate-700 cursor-pointer'
                  }`}
                >
                  <span>{c.btnOut}</span>
                  <LogOut size={20} className={(employeeStatus?.lastAction !== 'OUT' && employeeStatus?.lastAction !== null) ? 'group-hover:translate-x-1 transition-transform' : ''} />
                </button>
              </div>
            )}

            {employeeStatus?.lastAction === 'IN' && (
              <p className="text-center text-xs font-bold text-green-600 mt-4 bg-green-50 py-2 rounded-full border border-green-100">
                {c.statusIn}
              </p>
            )}

            {employeeStatus?.lastAction === 'BREAK_START' && (
              <p className="text-center text-xs font-bold text-amber-700 mt-4 bg-amber-50 py-2 rounded-full border border-amber-200">
                {c.statusBreak}
              </p>
            )}

            {employeeStatus?.lastAction === 'OUT' && (
              <p className="text-center text-xs font-bold text-slate-500 dark:text-slate-400 mt-4 bg-slate-50 dark:bg-slate-800/50 py-2 rounded-full border border-slate-100 dark:border-slate-700/50">
                {c.statusOut}
              </p>
            )}

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
              <button
                type="button"
                onClick={() => setShowGdprModal(true)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors py-1 px-3 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldCheck size={13} className="text-emerald-500" />
                <span>{c.gdprTrigger}</span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs font-medium text-slate-400 mt-8">
          {c.footerBrand} &copy; {new Date().getFullYear()} &bull; {c.footerRegion}
        </p>
      </div>

      {showForgotModal && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setShowForgotModal(false); }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 overscroll-contain">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700/50 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-slate-800 dark:text-white">{c.forgotModalTitle}</h3>
              <button
                type="button"
                aria-label={t('close')}
                onClick={() => setShowForgotModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300 transition-colors rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                {c.forgotModalDesc}
              </p>

              <div className="mb-4">
                <input
                  type="text"
                  value={forgotCode}
                  onChange={e => setForgotCode(e.target.value.toUpperCase())}
                  placeholder={c.empCodePh}
                  className="w-full px-4 h-11 text-base sm:text-sm rounded-full border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500 font-bold bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {forgotMsg && (
                <div className={`p-3 rounded-2xl text-sm font-bold mb-4 ${forgotStatus === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {forgotMsg}
                </div>
              )}

              <button
                onClick={handleForgotPin}
                disabled={forgotStatus === 'loading' || forgotStatus === 'success'}
                className="w-full h-11 rounded-full bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 disabled:opacity-50 flex items-center justify-center transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {forgotStatus === 'loading' ? <Loader2 size={16} className="animate-spin" /> : c.forgotSubmitBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {renderGdprModal()}
    </div>
  );
}

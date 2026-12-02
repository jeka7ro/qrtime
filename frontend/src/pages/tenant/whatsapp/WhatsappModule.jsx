import React, { useState, useEffect } from 'react';
import { MessageCircle, Save, ShieldAlert, CheckCircle2, Loader2, LogOut, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import ConfirmModal from '../../../components/ConfirmModal';
import { useTranslation } from '../../../utils/i18n.jsx';

const WA_COPY = {
  fr: {
    savedOk: 'Paramètres de notification enregistrés avec succès !',
    saveErr: 'Erreur lors de l’enregistrement des paramètres.',
    connErr: 'Erreur de connexion lors de l’enregistrement.',
    logoutOk: 'Appareil WhatsApp déconnecté.',
    logoutErr: 'Erreur lors de la déconnexion de l’appareil.',
    title: 'Alertes WhatsApp',
    subtitle: 'Recevez des notifications instantanées sur votre téléphone en cas d’anomalie de pointage.',
    cfgTitle: 'Configuration des notifications',
    phoneLbl: 'Numéro de téléphone (Responsable)',
    enableAlerts: 'Activer les alertes WhatsApp',
    notifyLate: 'Me prévenir lorsqu’un salarié arrive en retard',
    notifyOvertime: 'Me prévenir en cas d’heures supplémentaires non approuvées',
    saving: 'Enregistrement...',
    saveBtn: 'Enregistrer la configuration',
    gdprBold: 'Note RGPD :',
    gdprText: 'Les notifications automatiques envoient uniquement des alertes opérationnelles de pointage aux responsables autorisés, conformément à l’Art. 6 par. 1 pt f) du RGPD.',
    deviceTitle: 'Connexion appareil',
    deviceDesc: 'Le système nécessite une session WhatsApp Web active pour envoyer des messages gratuits.',
    connectedTitle: 'Connecté avec succès',
    connectedSub: 'Les alertes sont prêtes à être envoyées.',
    disconnectBtn: 'Déconnecter',
    scanInstruction: 'Scannez le code dans l’application WhatsApp (Appareils connectés)',
    connErrTitle: 'Erreur de connexion',
    connErrSub: 'Impossible d’initialiser le client WhatsApp.',
    initTitle: 'Initialisation en cours...',
    initSub: 'Ce processus peut prendre jusqu’à 15 secondes.',
    logoutModalTitle: 'Déconnexion WhatsApp',
    logoutModalMsg: 'Voulez-vous vraiment déconnecter cette session WhatsApp Web ? Les alertes automatiques ne seront plus envoyées jusqu’à un nouveau scan QR.',
    cancelBtn: 'Annuler'
  },
  nl: {
    savedOk: 'Meldingsinstellingen succesvol opgeslagen!',
    saveErr: 'Fout bij het opslaan van de instellingen.',
    connErr: 'Verbindingsfout bij het opslaan.',
    logoutOk: 'WhatsApp-apparaat losgekoppeld.',
    logoutErr: 'Fout bij het loskoppelen van het apparaat.',
    title: 'WhatsApp-meldingen',
    subtitle: 'Ontvang direct meldingen op uw telefoon bij onregelmatigheden tijdens het inklokken.',
    cfgTitle: 'Meldingsconfiguratie',
    phoneLbl: 'Telefoonnummer (Manager)',
    enableAlerts: 'WhatsApp-meldingen inschakelen',
    notifyLate: 'Melding sturen wanneer iemand te laat komt',
    notifyOvertime: 'Melding sturen bij niet-goedgekeurde overuren',
    saving: 'Opslaan...',
    saveBtn: 'Configuratie opslaan',
    gdprBold: 'AVG-opmerking:',
    gdprText: 'Automatische meldingen sturen uitsluitend operationele tijdregistratie-waarschuwingen naar bevoegde managers conform Art. 6 lid 1 sub f) AVG.',
    deviceTitle: 'Apparaatverbinding',
    deviceDesc: 'Het systeem vereist een actieve WhatsApp Web-sessie om gratis berichten te verzenden.',
    connectedTitle: 'Succesvol verbonden',
    connectedSub: 'Meldingen zijn gereed om verzonden te worden.',
    disconnectBtn: 'Loskoppelen',
    scanInstruction: 'Scan de code in WhatsApp (Gekoppelde apparaten)',
    connErrTitle: 'Verbindingsfout',
    connErrSub: 'Kan WhatsApp-client niet initialiseren.',
    initTitle: 'Initialiseren...',
    initSub: 'Dit proces kan tot 15 seconden duren.',
    logoutModalTitle: 'WhatsApp loskoppelen',
    logoutModalMsg: 'Weet u zeker dat u deze WhatsApp Web-sessie wilt beëindigen? Automatische meldingen worden gepauzeerd tot een nieuwe QR-scan.',
    cancelBtn: 'Annuleren'
  },
  en: {
    savedOk: 'Notification settings saved successfully!',
    saveErr: 'Error saving settings.',
    connErr: 'Connection error while saving.',
    logoutOk: 'WhatsApp device disconnected.',
    logoutErr: 'Error disconnecting device.',
    title: 'WhatsApp Alerts',
    subtitle: 'Receive instant notifications on your phone when timekeeping anomalies occur.',
    cfgTitle: 'Notification Setup',
    phoneLbl: 'Manager Phone Number',
    enableAlerts: 'Enable WhatsApp Alerts',
    notifyLate: 'Notify me when an employee clocks in late',
    notifyOvertime: 'Notify me on unapproved overtime',
    saving: 'Saving...',
    saveBtn: 'Save Configuration',
    gdprBold: 'GDPR Notice:',
    gdprText: 'Automated notifications only transmit operational attendance alerts to authorized managers in accordance with Art. 6(1)(f) GDPR.',
    deviceTitle: 'Device Connection',
    deviceDesc: 'An active WhatsApp Web session is required to dispatch free instant alerts.',
    connectedTitle: 'Connected Successfully',
    connectedSub: 'Alerts are ready to be dispatched.',
    disconnectBtn: 'Disconnect',
    scanInstruction: 'Scan the code inside WhatsApp (Linked Devices)',
    connErrTitle: 'Connection Error',
    connErrSub: 'Could not initialize the WhatsApp client.',
    initTitle: 'Initializing...',
    initSub: 'This process may take up to 15 seconds.',
    logoutModalTitle: 'Disconnect WhatsApp',
    logoutModalMsg: 'Are you sure you want to disconnect this WhatsApp Web session? Automated alerts will stop until a new QR code is scanned.',
    cancelBtn: 'Cancel'
  }
};

export default function WhatsappModule({ tenant, themeColor }) {
  const { language, t } = useTranslation();
  const c = WA_COPY[language] || WA_COPY.fr;

  const [settings, setSettings] = useState({
    phone_number: '',
    alerts_enabled: false,
    notify_late: true,
    notify_overtime: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);

  const [wsStatus, setWsStatus] = useState('INITIALIZING');
  const [qrCode, setQrCode] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/tenants/${tenant.id}/whatsapp`);
        if (res.ok) setSettings(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [tenant.id]);

  useEffect(() => {
    const pollStatus = async () => {
      try {
        const res = await fetch(`/api/tenants/${tenant.id}/whatsapp/status`);
        if (res.ok) {
          const data = await res.json();
          setWsStatus(data.status);
          setQrCode(data.qr);
        }
      } catch (err) {
        console.error('Error polling whatsapp status:', err);
      }
    };

    pollStatus();
    const interval = setInterval(pollStatus, 5000);
    return () => clearInterval(interval);
  }, [tenant.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/whatsapp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setToast({ type: 'success', message: c.savedOk });
        setTimeout(() => setToast(null), 3500);
      } else {
        setToast({ type: 'error', message: c.saveErr });
        setTimeout(() => setToast(null), 3500);
      }
    } catch (err) {
      console.error(err);
      setToast({ type: 'error', message: c.connErr });
      setTimeout(() => setToast(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  const executeLogout = async () => {
    setWsStatus('INITIALIZING');
    try {
      await fetch(`/api/tenants/${tenant.id}/whatsapp/logout`, { method: 'POST' });
      setToast({ type: 'success', message: c.logoutOk });
      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      console.error('Logout error', err);
      setToast({ type: 'error', message: c.logoutErr });
      setTimeout(() => setToast(null), 3500);
    }
  };

  return (
    <div className="space-y-6 w-full relative">
      {toast && (
        <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border animate-in slide-in-from-top-2 duration-200 ${
          toast.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-200'
            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/80 dark:border-red-800 dark:text-red-200'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" /> : <ShieldAlert size={18} className="text-red-600 dark:text-red-400 shrink-0" />}
          <span className="text-sm font-bold">{toast.message}</span>
          <button onClick={() => setToast(null)} aria-label={t('close')} className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6">
          <h3 className="font-bold text-slate-800 dark:text-white mb-6">{c.cfgTitle}</h3>

          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
              <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{c.phoneLbl}</label>
                <input
                  type="text"
                  value={settings.phone_number || ''}
                  onChange={e => setSettings({ ...settings, phone_number: e.target.value })}
                  placeholder="+32 470 00 00 00"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none dark:text-white"
                />
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${settings.alerts_enabled ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                    <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.alerts_enabled ? 'translate-x-6' : ''}`}></div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.alerts_enabled || false}
                    onChange={e => setSettings({ ...settings, alerts_enabled: e.target.checked })}
                    className="hidden"
                  />
                  <span className="text-sm font-bold text-slate-800 dark:text-white">{c.enableAlerts}</span>
                </label>

                <div className={`space-y-3 pl-4 border-l-2 border-slate-100 dark:border-slate-800 ${settings.alerts_enabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={settings.notify_late || false} onChange={e => setSettings({ ...settings, notify_late: e.target.checked })} className="rounded text-green-500 focus:ring-green-500" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">{c.notifyLate}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={settings.notify_overtime || false} onChange={e => setSettings({ ...settings, notify_overtime: e.target.checked })} className="rounded text-green-500 focus:ring-green-500" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">{c.notifyOvertime}</span>
                  </label>
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="ui-btn-primary w-full flex items-center justify-center gap-2 h-11 px-5 text-sm font-bold disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Save size={18} /> <span>{saving ? c.saving : c.saveBtn}</span>
              </button>

              <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5 leading-tight">
                <ShieldCheck size={14} className="text-primary-500 shrink-0 mt-0.5" />
                <span>
                  <strong>{c.gdprBold}</strong> {c.gdprText}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-8 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-[#25D366]/10 rounded-full flex items-center justify-center mb-6">
            <MessageCircle size={32} color="#25D366" />
          </div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2">{c.deviceTitle}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            {c.deviceDesc}
          </p>

          {wsStatus === 'CONNECTED' ? (
            <div className="flex flex-col items-center p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl w-full">
              <CheckCircle2 size={48} className="text-green-500 mb-3" />
              <p className="font-bold text-green-700 dark:text-green-400">{c.connectedTitle}</p>
              <p className="text-xs text-green-600/80 dark:text-green-400/80 mt-1 mb-4">{c.connectedSub}</p>

              <button
                onClick={() => setShowConfirmLogout(true)}
                className="flex items-center justify-center gap-2 px-5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut size={14} /> <span>{c.disconnectBtn}</span>
              </button>
            </div>
          ) : wsStatus === 'QR_READY' && qrCode ? (
            <>
              <div className="p-4 bg-white border border-slate-200 dark:border-slate-700 rounded-2xl">
                <QRCodeSVG value={qrCode} size={180} />
              </div>
              <p className="text-xs text-slate-500 mt-4 font-semibold uppercase tracking-wider">
                {c.scanInstruction}
              </p>
            </>
          ) : wsStatus === 'ERROR' ? (
            <div className="flex flex-col items-center p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl w-full">
              <ShieldAlert size={40} className="text-red-500 mb-2" />
              <p className="font-bold text-red-700 dark:text-red-400">{c.connErrTitle}</p>
              <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-1">{c.connErrSub}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl w-full">
              <Loader2 size={32} className="text-slate-300 dark:text-slate-600 animate-spin mb-4" />
              <p className="font-bold text-slate-600 dark:text-slate-300">{c.initTitle}</p>
              <p className="text-xs text-slate-400 mt-1">{c.initSub}</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirmLogout}
        onClose={() => setShowConfirmLogout(false)}
        onConfirm={executeLogout}
        title={c.logoutModalTitle}
        message={c.logoutModalMsg}
        confirmText={c.disconnectBtn}
        cancelText={c.cancelBtn}
        isDanger={true}
      />
    </div>
  );
}

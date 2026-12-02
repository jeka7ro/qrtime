import React, { useState } from 'react';
import { ScanFace, ShieldCheck, ShieldAlert, Fingerprint } from 'lucide-react';
import { useTranslation } from '../../../utils/i18n.jsx';

const FACE_COPY = {
  fr: {
    title: 'Reconnaissance faciale (Anti-fraude)',
    subtitle: 'Le système utilise l’IA pour empêcher le pointage frauduleux en comparant le visage au Kiosk avec la photo du salarié.',
    settingsTitle: 'Paramètres de rigueur IA',
    lowTitle: 'Tolérant',
    lowDesc: 'Accepte de légères variations (lunettes, barbe, masque). Seuls les visages nettement différents sont rejetés.',
    medTitle: 'Équilibré (Recommandé)',
    medDesc: 'Haute précision. Rejette les pointages si la structure du visage ne correspond pas à la photo RH.',
    highTitle: 'Maximum (Strict)',
    highDesc: 'Exige des conditions d’éclairage optimales. Rejette immédiatement toute imperfection ou obstruction.',
    saving: 'Enregistrement...',
    saveBtn: 'Enregistrer les paramètres IA',
    incidentsTitle: 'Incidents de fraude bloqués (24 h)',
    noIncidentTitle: 'Aucun incident détecté',
    noIncidentDesc: 'Aucune tentative de fraude au pointage (scan pour un collègue) n’a été enregistrée récemment.'
  },
  nl: {
    title: 'Gezichtsherkenning (Anti-fraude)',
    subtitle: 'Het systeem gebruikt AI om fraude te blokkeren door het gezicht aan de kiosk te vergelijken met de HR-foto van de medewerker.',
    settingsTitle: 'AI-striktheidsinstellingen',
    lowTitle: 'Ontspannen',
    lowDesc: 'Accepteert grote variaties (bril, masker). Alleen duidelijk andere gezichten worden geweigerd.',
    medTitle: 'Gebalanceerd (Aanbevolen)',
    medDesc: 'Hoge nauwkeurigheid. Weigert registraties als het gezicht niet overeenkomt met de HR-profielfoto.',
    highTitle: 'Maximaal (Strikt)',
    highDesc: 'Vereist optimale verlichting. Weigert direct elke afwijking of gezichtsbedekking.',
    saving: 'Opslaan...',
    saveBtn: 'AI-instellingen opslaan',
    incidentsTitle: 'Geblokkeerde fraude-incidenten (24 uur)',
    noIncidentTitle: 'Geen incident gedetecteerd',
    noIncidentDesc: 'Er zijn recent geen pogingen tot frauduleus inklokken (buddypunching) gedetecteerd.'
  },
  en: {
    title: 'Facial Recognition (Anti-Fraud)',
    subtitle: 'AI compares the live kiosk face capture with the employee HR photo to block proxy clock-ins.',
    settingsTitle: 'AI Strictness Settings',
    lowTitle: 'Relaxed',
    lowDesc: 'Tolerates wider variations (glasses, masks). Only clearly different faces are rejected.',
    medTitle: 'Balanced (Recommended)',
    medDesc: 'High precision. Rejects clock-ins if facial structure does not match the employee profile photo.',
    highTitle: 'Maximum (Strict)',
    highDesc: 'Requires optimal lighting conditions. Immediately rejects any partial obstruction or mismatch.',
    saving: 'Saving...',
    saveBtn: 'Save AI Settings',
    incidentsTitle: 'Blocked Fraud Incidents (Last 24h)',
    noIncidentTitle: 'No incidents detected',
    noIncidentDesc: 'No attendance fraud attempts (buddy punching) have been recorded recently.'
  }
};

export default function FaceRecognitionModule({ tenant, themeColor }) {
  const { language } = useTranslation();
  const c = FACE_COPY[language] || FACE_COPY.fr;
  const [strictness, setStrictness] = useState('medium');
  const [saving, setSaving] = useState(false);

  const saveSettings = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 800);
  };

  return (
    <div className="space-y-6 w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6">
          <h3 className="font-bold text-slate-800 dark:text-white mb-6">{c.settingsTitle}</h3>

          <div className="space-y-4">
            <div
              onClick={() => setStrictness('low')}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition-colors flex gap-4 ${strictness === 'low' ? 'border-[var(--tenant-accent)] bg-[var(--tenant-accent-soft)]' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'}`}
            >
              <ShieldCheck size={24} className={strictness === 'low' ? 'ui-accent-text' : 'text-slate-400'} />
              <div className="min-w-0">
                <div className="font-bold text-slate-800 dark:text-white">{c.lowTitle}</div>
                <div className="text-sm text-slate-500 mt-1">{c.lowDesc}</div>
              </div>
            </div>

            <div
              onClick={() => setStrictness('medium')}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition-colors flex gap-4 ${strictness === 'medium' ? 'border-[var(--tenant-accent)] bg-[var(--tenant-accent-soft)]' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'}`}
            >
              <Fingerprint size={24} className={strictness === 'medium' ? 'ui-accent-text' : 'text-slate-400'} />
              <div className="min-w-0">
                <div className="font-bold text-slate-800 dark:text-white">{c.medTitle}</div>
                <div className="text-sm text-slate-500 mt-1">{c.medDesc}</div>
              </div>
            </div>

            <div
              onClick={() => setStrictness('high')}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition-colors flex gap-4 ${strictness === 'high' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'}`}
            >
              <ShieldAlert size={24} className={strictness === 'high' ? 'text-red-500' : 'text-slate-400'} />
              <div className="min-w-0">
                <div className="font-bold text-slate-800 dark:text-white">{c.highTitle}</div>
                <div className="text-sm text-slate-500 mt-1">{c.highDesc}</div>
              </div>
            </div>
          </div>

          <button
            onClick={saveSettings}
            disabled={saving}
            className="ui-btn-primary w-full mt-6 h-10 px-5 text-sm flex items-center justify-center font-bold disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {saving ? c.saving : c.saveBtn}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <h3 className="font-bold text-slate-800 dark:text-white">{c.incidentsTitle}</h3>
          </div>
          <div className="p-8 text-center flex flex-col items-center justify-center h-[350px]">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck size={32} className="text-green-600 dark:text-green-400" />
            </div>
            <h4 className="font-bold text-lg text-slate-800 dark:text-white">{c.noIncidentTitle}</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-[260px]">
              {c.noIncidentDesc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Drill, Plus, Trash2, KeyRound } from 'lucide-react';
import ConfirmModal from '../../../components/ConfirmModal';
import { useTranslation } from '../../../utils/i18n.jsx';

const ASSETS_COPY = {
  fr: {
    title: 'Gestion des équipements',
    subtitle: 'Inventoriez vos outils, machines ou téléphones professionnels et attribuez-les à vos employés.',
    addBtn: 'Ajouter un équipement',
    loading: 'Chargement des équipements...',
    empty: 'L’inventaire est vide.',
    thName: 'Désignation / N° série',
    thStatus: 'Statut',
    thAssigned: 'Attribution actuelle',
    thActions: 'Actions',
    statusAvailable: 'DISPONIBLE',
    statusAssigned: 'ATTRIBUÉ',
    unassignedOpt: '-- Non attribué --',
    deleteBtnTitle: 'Supprimer l’équipement',
    modalTitle: 'Ajouter un équipement',
    nameLbl: 'Désignation (ex : Perceuse Bosch)',
    serialLbl: 'Numéro de série / Code inventaire',
    assignOptLbl: 'Attribuer directement à (Optionnel)',
    noAssignOpt: '- Ne pas attribuer -',
    cancel: 'Annuler',
    save: 'Enregistrer',
    deleteConfirmTitle: 'Supprimer l’équipement',
    deleteConfirmMsg: 'Êtes-vous sûr de vouloir supprimer cet équipement ?'
  },
  nl: {
    title: 'Uitrustingsbeheer',
    subtitle: 'Inventariseer gereedschap, machines of bedrijfstelefoons en wijs ze toe aan medewerkers.',
    addBtn: 'Uitrusting toevoegen',
    loading: 'Uitrusting laden...',
    empty: 'De inventaris is leeg.',
    thName: 'Benaming / Serienummer',
    thStatus: 'Status',
    thAssigned: 'Huidige toewijzing',
    thActions: 'Acties',
    statusAvailable: 'BESCHIKBAAR',
    statusAssigned: 'IN GEBRUIK',
    unassignedOpt: '-- Niet toegewezen --',
    deleteBtnTitle: 'Uitrusting verwijderen',
    modalTitle: 'Uitrusting toevoegen',
    nameLbl: 'Benaming (bv. Bosch Boormachine)',
    serialLbl: 'Serienummer / Inventariscode',
    assignOptLbl: 'Direct toewijzen aan (Optioneel)',
    noAssignOpt: '- Niet toewijzen -',
    cancel: 'Annuleren',
    save: 'Opslaan',
    deleteConfirmTitle: 'Uitrusting verwijderen',
    deleteConfirmMsg: 'Weet u zeker dat u dit item wilt verwijderen?'
  },
  en: {
    title: 'Equipment & Keys Management',
    subtitle: 'Inventory tools, vehicles, machinery, or work phones and assign them to employees.',
    addBtn: 'Add Equipment',
    loading: 'Loading equipment...',
    empty: 'Inventory is empty.',
    thName: 'Name / Serial Number',
    thStatus: 'Status',
    thAssigned: 'Current Assignment',
    thActions: 'Actions',
    statusAvailable: 'AVAILABLE',
    statusAssigned: 'IN USE',
    unassignedOpt: '-- Unassigned --',
    deleteBtnTitle: 'Delete equipment',
    modalTitle: 'Add Equipment',
    nameLbl: 'Item Name (e.g. Bosch Drill)',
    serialLbl: 'Serial Number / Inventory Code',
    assignOptLbl: 'Assign directly to (Optional)',
    noAssignOpt: '- Do not assign -',
    cancel: 'Cancel',
    save: 'Save',
    deleteConfirmTitle: 'Delete Equipment',
    deleteConfirmMsg: 'Are you sure you want to delete this item?'
  }
};

export default function AssetsModule({ tenant, themeColor }) {
  const { language } = useTranslation();
  const c = ASSETS_COPY[language] || ASSETS_COPY.fr;

  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState(null);

  const [formData, setFormData] = useState({ name: '', serial_number: '', assigned_to: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, astRes] = await Promise.all([
        fetch(`/api/tenants/${tenant.id}/employees`),
        fetch(`/api/tenants/${tenant.id}/assets`)
      ]);
      if (empRes.ok) setEmployees(await empRes.json());
      if (astRes.ok) setAssets(await astRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenant.id]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/assets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchData();
        setFormData({ name: '', serial_number: '', assigned_to: '' });
      } else {
        console.error('Error saving asset');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssign = async (assetId, employeeId) => {
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/assets/${assetId}/assign`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assigned_to: employeeId })
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!assetToDelete) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/assets/${assetToDelete}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="ui-btn-primary flex items-center gap-2 px-5 h-10 text-sm justify-center font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus size={18} className="shrink-0" /> <span>{c.addBtn}</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">{c.loading}</div>
        ) : assets.length === 0 ? (
          <div className="p-12 text-center text-slate-500">{c.empty}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-sm">
                  <th className="p-4 font-bold border-b border-slate-200 dark:border-slate-700">{c.thName}</th>
                  <th className="p-4 font-bold border-b border-slate-200 dark:border-slate-700">{c.thStatus}</th>
                  <th className="p-4 font-bold border-b border-slate-200 dark:border-slate-700">{c.thAssigned}</th>
                  <th className="p-4 font-bold border-b border-slate-200 dark:border-slate-700 text-right">{c.thActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {assets.map(asset => (
                  <tr key={asset.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                    <td className="p-4">
                      <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <KeyRound size={16} className="text-slate-400" /> {asset.name}
                      </div>
                      <div className="text-xs text-slate-500 font-medium mt-1">SN: {asset.serial_number || 'N/A'}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap shrink-0 inline-flex items-center ${
                        asset.status === 'AVAILABLE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        asset.status === 'ASSIGNED' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {asset.status === 'AVAILABLE' ? c.statusAvailable : c.statusAssigned}
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        className="text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3 py-1.5 focus:outline-none dark:text-white"
                        value={asset.assigned_to || ''}
                        onChange={(e) => handleAssign(asset.id, e.target.value)}
                      >
                        <option value="">{c.unassignedOpt}</option>
                        {employees.map(e => <option key={e.id} value={e.id}>{e.full_name}</option>)}
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setAssetToDelete(asset.id)}
                        aria-label={c.deleteBtnTitle}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors cursor-pointer"
                        title={c.deleteBtnTitle}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div className="ui-sheet rounded-2xl p-6 w-full max-w-md overscroll-contain">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">{c.modalTitle}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-slate-300">{c.nameLbl}</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2.5 text-base sm:text-sm border rounded-full dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-slate-300">{c.serialLbl}</label>
                <input type="text" value={formData.serial_number} onChange={e => setFormData({ ...formData, serial_number: e.target.value })} className="w-full px-4 py-2.5 text-base sm:text-sm border rounded-full dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-slate-300">{c.assignOptLbl}</label>
                <select
                  value={formData.assigned_to}
                  onChange={e => setFormData({ ...formData, assigned_to: e.target.value })}
                  className="w-full px-4 py-2.5 text-base sm:text-sm border rounded-full dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                >
                  <option value="">{c.noAssignOpt}</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.full_name}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 h-10 px-5 text-sm flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full font-bold whitespace-nowrap shrink-0 cursor-pointer">{c.cancel}</button>
                <button type="submit" className="ui-btn-primary flex-1 h-10 px-5 text-sm flex items-center justify-center font-bold whitespace-nowrap shrink-0 cursor-pointer">{c.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!assetToDelete}
        onClose={() => setAssetToDelete(null)}
        onConfirm={confirmDelete}
        title={c.deleteConfirmTitle}
        message={c.deleteConfirmMsg}
      />
    </div>
  );
}

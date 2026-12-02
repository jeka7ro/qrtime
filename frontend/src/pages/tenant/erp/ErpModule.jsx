import React, { useState, useEffect } from 'react';
import { Briefcase, Plus, FolderOpen, Trash2, Search, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import ConfirmModal from '../../../components/ConfirmModal';
import { useTranslation } from '../../../utils/i18n.jsx';

const ERP_COPY = {
  fr: {
    locale: 'fr-BE',
    loadErr: 'Une erreur est survenue lors du chargement des données.',
    saveErr: 'Erreur lors de l’enregistrement du projet.',
    netErr: 'Erreur réseau lors de l’enregistrement.',
    title: 'ERP : Projets & Contrats',
    subtitle: 'Gérez vos centres de coûts et imputez les pointages directement sur vos projets.',
    newBtn: 'Nouveau projet',
    activeTitle: 'Projets actifs',
    searchPh: 'Rechercher des projets...',
    resultsBadge: (n) => `${n} rés.`,
    thNum: 'N°',
    thName: 'Nom du projet',
    thBudget: 'Budget alloué',
    thStart: 'Début',
    thEnd: 'Fin',
    thPunches: 'Pointages',
    thActions: 'Actions',
    loading: 'Chargement des projets...',
    empty: 'Aucun projet actif. Créez votre premier projet pour démarrer le suivi.',
    entriesSuffix: 'entrées',
    delTitle: 'Supprimer le projet',
    showLbl: 'Afficher',
    allOpt: 'Tous',
    totalLbl: 'Total :',
    pageOf: (p, t) => `Page ${p} sur ${t}`,
    modalTitle: 'Nouveau projet / contrat',
    nameLbl: 'Nom du projet',
    namePh: 'ex : Chantier Résidence Louise',
    budgetLbl: 'Budget EUR (Optionnel)',
    budgetPh: 'ex : 50000',
    startLbl: 'Date de début',
    endLbl: 'Date de fin',
    cancelBtn: 'Annuler',
    saveBtn: 'Enregistrer',
    delConfirmTitle: 'Supprimer le projet',
    delConfirmMsg: 'Voulez-vous vraiment supprimer ce projet ? Tous les pointages associés perdront leur affectation.'
  },
  nl: {
    locale: 'nl-BE',
    loadErr: 'Fout bij het laden van de gegevens.',
    saveErr: 'Fout bij het opslaan van het project.',
    netErr: 'Netwerkfout tijdens het opslaan.',
    title: 'ERP: Projecten & Contracten',
    subtitle: 'Beheer kostenplaatsen en wijs werktijdregistraties rechtstreeks toe aan projecten.',
    newBtn: 'Nieuw project',
    activeTitle: 'Actieve projecten',
    searchPh: 'Zoek projecten...',
    resultsBadge: (n) => `${n} res.`,
    thNum: 'Nr.',
    thName: 'Projectnaam',
    thBudget: 'Budget',
    thStart: 'Startdatum',
    thEnd: 'Einddatum',
    thPunches: 'Registraties',
    thActions: 'Acties',
    loading: 'Projecten laden...',
    empty: 'Geen actieve projecten. Maak uw eerste project aan om uren toe te wijzen.',
    entriesSuffix: 'registraties',
    delTitle: 'Project verwijderen',
    showLbl: 'Toon',
    allOpt: 'Alle',
    totalLbl: 'Totaal:',
    pageOf: (p, t) => `Pagina ${p} van ${t}`,
    modalTitle: 'Nieuw project / contract',
    nameLbl: 'Projectnaam',
    namePh: 'bv. Renovatie Brussel Centrum',
    budgetLbl: 'Budget EUR (Optioneel)',
    budgetPh: 'bv. 50000',
    startLbl: 'Startdatum',
    endLbl: 'Einddatum',
    cancelBtn: 'Annuleren',
    saveBtn: 'Project opslaan',
    delConfirmTitle: 'Project verwijderen',
    delConfirmMsg: 'Weet u zeker dat u dit project wilt verwijderen? Alle gekoppelde uren verliezen hun projecttoewijzing.'
  },
  en: {
    locale: 'en-GB',
    loadErr: 'An error occurred while loading project data.',
    saveErr: 'Error saving project.',
    netErr: 'Network error while saving.',
    title: 'ERP: Projects & Contracts',
    subtitle: 'Manage cost centers and allocate employee attendance directly to projects.',
    newBtn: 'New Project',
    activeTitle: 'Active Projects',
    searchPh: 'Search projects...',
    resultsBadge: (n) => `${n} res.`,
    thNum: 'No.',
    thName: 'Project Name',
    thBudget: 'Allocated Budget',
    thStart: 'Start',
    thEnd: 'End',
    thPunches: 'Clock-ins',
    thActions: 'Actions',
    loading: 'Loading projects...',
    empty: 'No active projects. Create your first project to start allocating resources.',
    entriesSuffix: 'entries',
    delTitle: 'Delete Project',
    showLbl: 'Show',
    allOpt: 'All',
    totalLbl: 'Total:',
    pageOf: (p, t) => `Page ${p} of ${t}`,
    modalTitle: 'New Project / Contract',
    nameLbl: 'Project Name',
    namePh: 'e.g. Brussels Residential Site',
    budgetLbl: 'Budget EUR (Optional)',
    budgetPh: 'e.g. 50000',
    startLbl: 'Start Date',
    endLbl: 'End Date',
    cancelBtn: 'Cancel',
    saveBtn: 'Save Project',
    delConfirmTitle: 'Delete Project',
    delConfirmMsg: 'Are you sure you want to delete this project? All allocated clock-ins will remain unassigned.'
  }
};

export default function ErpModule({ tenant, themeColor }) {
  const { language } = useTranslation();
  const c = ERP_COPY[language] || ERP_COPY.fr;

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [formData, setFormData] = useState({ name: '', budget: '', start_date: '', end_date: '' });

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/erp/projects`);
      if (res.ok) setProjects(await res.json());
    } catch (err) {
      console.error(err);
      setErrorMsg(c.loadErr);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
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
      const res = await fetch(`/api/tenants/${tenant.id}/erp/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchProjects();
        setFormData({ name: '', budget: '', start_date: '', end_date: '' });
      } else {
        setErrorMsg(c.saveErr);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(c.netErr);
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/erp/projects/${deleteConfirmId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchProjects();
        setDeleteConfirmId(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProjects = projects.filter(p => {
    if (!search) return true;
    const s = search.toLowerCase();
    return p.name?.toLowerCase().includes(s) || p.budget?.toString().includes(s);
  });

  const total = filteredProjects.length;
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [total, rowsPerPage, page, safePage]);

  const currentRows = filteredProjects.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  return (
    <div className="space-y-6 w-full">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="ui-btn-primary flex items-center gap-2 px-5 h-10 text-sm justify-center font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus size={18} className="shrink-0" /> <span>{c.newBtn}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-2xl flex items-start gap-3">
          <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
          <p className="text-sm font-bold text-red-800">{errorMsg}</p>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          <h3 className="font-bold text-slate-800 dark:text-white mr-4 whitespace-nowrap">{c.activeTitle}</h3>
          <div style={{ position: 'relative', width: '260px' }}>
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }} />
            <input
              type="text"
              className="w-full h-10 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] transition-all rounded-full"
              style={{ paddingLeft: 36, paddingRight: search ? 80 : 16 }}
              placeholder={c.searchPh}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <div className="ui-accent-solid" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', borderRadius: 9999, padding: '2px 10px', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>
                {c.resultsBadge(total)}
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-16 text-center">{c.thNum}</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thName}</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thBudget}</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thStart}</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{c.thEnd}</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">{c.thPunches}</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right w-24">{c.thActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="7" className="py-8 text-center text-slate-400 font-medium">{c.loading}</td></tr>
              ) : currentRows.length === 0 ? (
                <tr><td colSpan="7" className="py-12 text-center text-slate-400 font-medium bg-slate-50/50 dark:bg-slate-900/50">{c.empty}</td></tr>
              ) : (
                currentRows.map((project, index) => (
                  <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="py-3 px-4 text-center text-slate-500 dark:text-slate-400 font-medium text-sm tabular-nums">
                      {(safePage - 1) * rowsPerPage + index + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="ui-accent-badge w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                          <FolderOpen size={16} />
                        </div>
                        <div className="font-bold text-slate-800 dark:text-white text-sm">{project.name}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm font-black text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {project.budget ? `${project.budget} €` : '-'}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {project.start_date ? new Date(project.start_date).toLocaleDateString(c.locale) : '-'}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {project.end_date ? new Date(project.end_date).toLocaleDateString(c.locale) : '-'}
                    </td>
                    <td className="py-3 px-4 text-sm font-bold text-slate-700 dark:text-slate-300 text-center">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 tabular-nums">{project.timesheet_count} {c.entriesSuffix}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setDeleteConfirmId(project.id)}
                        aria-label={c.delTitle}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors inline-flex opacity-100 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
                        title={c.delTitle}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900 rounded-b-2xl">
          <div className="flex flex-wrap items-center justify-between sm:justify-start w-full sm:w-auto gap-3 sm:gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2 whitespace-nowrap">
              {c.showLbl}
              <select
                value={rowsPerPage}
                onChange={e => setRowsPerPage(Number(e.target.value))}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 outline-none focus:ring-1 focus:ring-[var(--tenant-accent-border)] transition-shadow rounded-full px-2.5 py-1 text-base sm:text-sm"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={9999}>{c.allOpt}</option>
              </select>
            </span>
            <span className="whitespace-nowrap">{c.totalLbl} <strong className="text-slate-700 dark:text-white tabular-nums">{total}</strong></span>
          </div>
          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            <span className="whitespace-nowrap tabular-nums">{c.pageOf(page, totalPages || 1)}</span>
            <button
              aria-label="Previous page"
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              onClick={() => setPage(p => p - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              aria-label="Next page"
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              onClick={() => setPage(p => p + 1)}
              disabled={page === totalPages}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div className="ui-sheet rounded-2xl p-6 w-full max-w-md animate-in zoom-in-95 duration-200 overscroll-contain">
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-6">{c.modalTitle}</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">{c.nameLbl}</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white" placeholder={c.namePh} />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">{c.budgetLbl}</label>
                <input type="number" value={formData.budget} onChange={e => setFormData({ ...formData, budget: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white tabular-nums" placeholder={c.budgetPh} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">{c.startLbl}</label>
                  <input type="date" value={formData.start_date} onChange={e => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1.5 text-slate-700 dark:text-slate-300">{c.endLbl}</label>
                  <input type="date" value={formData.end_date} onChange={e => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-full text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] dark:text-white" />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 h-10 px-5 text-sm flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer">{c.cancelBtn}</button>
                <button type="submit" className="ui-btn-primary flex-1 h-10 px-5 text-sm flex items-center justify-center font-bold whitespace-nowrap shrink-0 cursor-pointer">{c.saveBtn}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={confirmDelete}
        title={c.delConfirmTitle}
        message={c.delConfirmMsg}
      />
    </div>
  );
}

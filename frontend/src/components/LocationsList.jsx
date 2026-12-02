import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { Plus, Edit2, Trash2, MapPin, Search, ChevronLeft, ChevronRight, X, AlertCircle } from 'lucide-react';
import Autocomplete from 'react-google-autocomplete';
import { useTranslation } from '../utils/i18n.jsx';

export default function LocationsList({ tenant, themeColor }) {
  const { t, language } = useTranslation();
  const L_LOC = {
    fr: {
      errFetch: 'Erreur lors du chargement des sites.',
      errNameReq: 'Le nom du site est obligatoire.',
      errGeneric: 'Une erreur est survenue.',
      errDelete: 'Impossible de supprimer ce site.',
      errorTitle: 'Erreur'
    },
    nl: {
      errFetch: 'Fout bij het ophalen van locaties.',
      errNameReq: 'De locatienaam is verplicht.',
      errGeneric: 'Er is een fout opgetreden.',
      errDelete: 'De locatie kon niet worden verwijderd.',
      errorTitle: 'Fout'
    },
    en: {
      errFetch: 'Error loading locations.',
      errNameReq: 'Location name is required.',
      errGeneric: 'An error occurred.',
      errDelete: 'Could not delete the location.',
      errorTitle: 'Error'
    }
  }[language] || {
    errFetch: 'Erreur lors du chargement des sites.',
    errNameReq: 'Le nom du site est obligatoire.',
    errGeneric: 'Une erreur est survenue.',
    errDelete: 'Impossible de supprimer ce site.',
    errorTitle: 'Erreur'
  };
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // UI State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  
  // Table State
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Form State
  const [formData, setFormData] = useState({ name: '', address: '', qr_mode: 'DYNAMIC' });
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    fetchLocations();
  }, [tenant.id]);

  useEffect(() => {
    if (!showAddForm) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowAddForm(false);
        setEditingId(null);
        setFormError(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddForm]);

  useEffect(() => {
    if (searchParams.get('action') === 'new' || searchParams.get('new') === 'true') {
      setShowAddForm(true);
      setEditingId(null);
      setFormData({ name: '', address: '', qr_mode: 'DYNAMIC' });
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('action');
      newParams.delete('new');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, location.search]);

  const fetchLocations = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/locations`);
      if (!res.ok) throw new Error(L_LOC.errFetch);
      const data = await res.json();
      setLocations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredLocations = useMemo(() => {
    return locations.filter(loc => 
      loc.name.toLowerCase().includes(search.toLowerCase()) || 
      (loc.address && loc.address.toLowerCase().includes(search.toLowerCase()))
    );
  }, [locations, search]);

  const total = filteredLocations.length;
  const totalPages = rowsPerPage === 9999 ? 1 : Math.ceil(total / rowsPerPage);
  const currentData = rowsPerPage === 9999 ? filteredLocations : filteredLocations.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  // Reset page if search changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError(null);
    
    if (!formData.name) {
      setFormError(L_LOC.errNameReq);
      return;
    }

    try {
      const url = editingId 
        ? `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/locations/${editingId}`
        : `${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/locations`;
        
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || L_LOC.errGeneric);
      }

      await fetchLocations();
      setShowAddForm(false);
      setEditingId(null);
      setFormData({ name: '', address: '', qr_mode: 'DYNAMIC' });
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || (window.location.protocol + '//' + window.location.hostname + ':5001')}/api/tenants/${tenant.id}/locations/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error(L_LOC.errDelete);
      await fetchLocations();
      setDeleteConfirmId(null);
    } catch (err) {
      setError(err.message);
      setDeleteConfirmId(null);
    }
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="w-full space-y-6">
      
      {!showAddForm && (
        <div className="flex justify-end">
          <button 
            type="button"
            onClick={() => { setShowAddForm(true); setFormData({ name: '', address: '', qr_mode: 'DYNAMIC' }); }}
            className="ui-btn-primary px-4 h-10 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus size={18} className="shrink-0" />
            {t('addLocationBtn')}
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
          <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="text-sm font-bold text-red-800">{L_LOC.errorTitle}</h3>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Formular Adăugare/Editare (Modal) */}
      {showAddForm && (
        <div
          className="ui-sheet-backdrop z-50 flex items-center justify-center p-4 overflow-y-auto overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) { setShowAddForm(false); setEditingId(null); setFormError(null); } }}
        >
          <div className="ui-sheet rounded-2xl w-full max-w-2xl my-auto animate-in fade-in zoom-in-95 duration-200 overscroll-contain overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800/80 px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">{editingId ? t('editLocationModalTitle') : t('newLocationModalTitle')}</h2>
              <button 
                type="button"
                aria-label={t('close')}
                onClick={() => { setShowAddForm(false); setEditingId(null); setFormError(null); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                title={t('close')}
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              {formError && <div className="mb-4 text-sm text-red-600 font-bold bg-red-50 p-3 rounded-2xl border border-red-100">{formError}</div>}
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('locationNameLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder={t('locationNamePlaceholder')}
                    className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none transition-all font-medium text-base sm:text-sm text-slate-700 dark:text-slate-200"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('addressOptionalLabel')}</label>
                  <Autocomplete
                    apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}
                    onPlaceSelected={(place) => {
                      if (place && place.formatted_address) {
                        setFormData({...formData, address: place.formatted_address});
                      } else if (place && place.name) {
                        setFormData({...formData, address: place.name});
                      }
                    }}
                    options={{
                      types: ['address'],
                      componentRestrictions: { country: "be" },
                    }}
                    value={formData.address || ''}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder={t('addressPlaceholder')}
                    className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none transition-all font-medium text-base sm:text-sm text-slate-700 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{t('qrModeLabel')}</label>
                  <select
                    className="w-full px-4 py-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus:ring-2 focus:ring-[var(--tenant-accent-border)] outline-none transition-all font-medium text-base sm:text-sm text-slate-700 dark:text-slate-300 appearance-none"
                    value={formData.qr_mode || 'DYNAMIC'}
                    onChange={e => setFormData({ ...formData, qr_mode: e.target.value })}
                  >
                    <option value="DYNAMIC">{t('qrModeDynamic')}</option>
                    <option value="STATIC">{t('qrModeStatic')}</option>
                    <option value="HARDWARE">{t('qrModeHardware')}</option>
                    <option value="HYBRID">{t('qrModeHybrid')}</option>
                  </select>
                </div>

                <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700 mt-6">
                  <button
                    type="button"
                    onClick={() => { setShowAddForm(false); setEditingId(null); setFormError(null); }}
                    className="px-5 h-10 text-sm flex items-center justify-center rounded-full font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="ui-btn-primary px-5 h-10 text-sm flex items-center justify-center font-bold"
                  >
                    {editingId ? t('saveLocationChanges') : t('addLocationBtn')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH BAR */}
      <div className="mb-4">
        <div style={{ position: 'relative' }} className="w-full max-w-sm">
          <Search className="w-4 h-4 text-slate-400" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }} />
          <input
            className="w-full h-10 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white shadow-sm outline-none focus:ring-2 focus:ring-[var(--tenant-accent-border)] transition-colors text-base sm:text-sm font-medium"
            style={{ paddingLeft: 36, paddingRight: search ? 80 : 16, borderRadius: 9999 }}
            placeholder={t('search')}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
          {search && (
            <div className="ui-accent-solid rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}>
              {filteredLocations.length} / {total}
            </div>
          )}
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        
        {/* Header Informațional */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/50 rounded-t-lg">
          <div className="font-bold text-slate-700 dark:text-slate-300">{t('totalRecords')} {total}</div>
        </div>

        {/* Tabelul */}
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse min-w-[550px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-700">
                <th style={{ width: 50, textAlign: 'center' }} className="py-3 font-bold text-xs tracking-wider text-slate-500 dark:text-slate-400">{t('rowNumber')}</th>
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('colLocationName')}</th>
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('colAddress')}</th>
                <th className="py-3 px-4 font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">{t('colActionsHeader')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {currentData.length > 0 ? (
                currentData.map((loc, index) => (
                  <tr key={loc.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                    <td style={{ textAlign: 'center' }} className="text-slate-500 dark:text-slate-400 text-[13px]">
                      {(page - 1) * rowsPerPage + index + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <MapPin size={16} className="ui-accent-text shrink-0" />
                        {loc.name}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-300">
                      {loc.address || <span className="text-slate-400 italic">{t('noAddress')}</span>}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {deleteConfirmId === loc.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <span className="text-xs font-bold text-red-600">{t('deleteConfirmQuestion')}</span>
                          <button onClick={() => handleDelete(loc.id)} className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full hover:bg-red-700 transition-colors">{t('yes')}</button>
                          <button onClick={() => setDeleteConfirmId(null)} className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-full hover:bg-slate-300 transition-colors">{t('no')}</button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => { 
                              setEditingId(loc.id); 
                              setFormData({ 
                                name: loc.name, 
                                address: loc.address || '', 
                                qr_mode: loc.qr_mode || 'DYNAMIC'
                              }); 
                              setShowAddForm(true); 
                            }}
                            aria-label={t('editTooltip')}
                            className="p-2 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:text-[var(--tenant-accent-text)] hover:bg-[var(--tenant-accent-soft)] hover:border-[var(--tenant-accent-border)] rounded-full transition-all cursor-pointer"
                            title={t('editTooltip')}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => setDeleteConfirmId(loc.id)}
                            className="p-2 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded-full transition-all"
                            title={t('deleteTooltip')}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/20">
                    <MapPin className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
                    <p className="font-medium">{t('noLocationsFound')}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER PAGINARE */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-b-xl">
          <div className="flex flex-wrap items-center justify-between sm:justify-start w-full sm:w-auto gap-3 sm:gap-4">
            <span className="whitespace-nowrap text-[13px] text-slate-500 dark:text-slate-400 font-bold">
              {t('showRows')}&nbsp;
              <select value={rowsPerPage} onChange={e => { setRowsPerPage(Number(e.target.value)); setPage(1); }} className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-full px-2 py-0.5 text-base sm:text-[13px] outline-none dark:text-white">
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={9999}>{t('allOption')}</option>
              </select>
            </span>
            <span className="whitespace-nowrap text-[13px] text-slate-500 dark:text-slate-400">{t('totalRecords')} <strong className="text-slate-800 dark:text-white">{total}</strong></span>
          </div>
          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2">
            <span className="whitespace-nowrap text-[13px] text-slate-500 dark:text-slate-400 font-bold mr-2">{t('page')} {page} {t('of')} {totalPages || 1}</span>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors shadow-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} title={t('prevPage')}><ChevronLeft size={16} /></button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors shadow-sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} title={t('nextPage')}><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

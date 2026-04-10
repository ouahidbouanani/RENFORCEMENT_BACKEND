import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, getStoredToken, setAuthToken } from '../api/client';
import { motion } from 'framer-motion';

type Submission = {
  id: number;
  requesterName: string;
  department: string;
  projectName: string;
  urgency: 'NORMAL' | 'URGENT';
  createdAt: string;
  ehsDecision?: 'APPROVED' | 'APPROVED_WITH_CONDITIONS' | 'PENDING' | 'REJECTED' | null;
  status?:
    | 'NOT_EVALUATED'
    | 'PENDING'
    | 'APPROVED'
    | 'APPROVED_WITH_CONDITIONS'
    | 'REJECTED';
};

type ListResponse = {
  page: number;
  pageSize: number;
  total: number;
  items: Submission[];
};

function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

// util: format REQ-001
function formatSubId(id: number) {
  return `REQ-${String(id).padStart(3, '0')}`;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<ListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyPdfId, setBusyPdfId] = useState<number | null>(null);

  // Filtres — initialise depuis les query params si présents
  const [department, setDepartment] = useState<string>(() => searchParams.get('department') || 'all');
  const [status, setStatus] = useState<string>(() => searchParams.get('status') || 'all');
  const [urgency, setUrgency] = useState<string>(() => searchParams.get('urgency') || 'all');
  const [after, setAfter] = useState<string>(() => searchParams.get('after') || '');
  const [decisionAfter, setDecisionAfter] = useState<string>(() => searchParams.get('decisionAfter') || '');
  const [urgentOpen, setUrgentOpen] = useState<string>(() => searchParams.get('urgentOpen') || '');

  // Debounced search
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const token = useMemo(() => getStoredToken(), []);

  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
      return;
    }
    setAuthToken(token);
  }, [token, navigate]);

  async function load(p: number = page) {
    setError(null);
    try {
      const res = await api.get('/admin/submissions', {
        params: {
          page: p,
          pageSize,
          search: searchQuery.trim() || undefined,
          // if your backend supports it, it will filter server-side
          department: department !== 'all' ? department : undefined,
          status: status !== 'all' ? status : undefined,
          urgency: urgency !== 'all' ? urgency : undefined,
          after: after.trim() || undefined,
          decisionAfter: decisionAfter.trim() || undefined,
          urgentOpen: urgentOpen.trim() || undefined,
        },
      });
      setData(res.data);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erreur de chargement');
      if (e?.response?.status === 401) navigate('/admin/login');
    }
  }

  useEffect(() => {
    void load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, department, status, urgency, searchQuery, after, decisionAfter, urgentOpen]);

  useEffect(() => {
    function onRefresh() {
      void load(page);
    }

    window.addEventListener('admin:submissions:refresh', onRefresh);
    return () => window.removeEventListener('admin:submissions:refresh', onRefresh);
    // load() dépend de search/department, donc on ré-attache si ça change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchQuery, department, status, urgency, after, decisionAfter, urgentOpen]);

  function doSearch() {
    setSearchQuery(search.trim());
    setPage(1);
  }

  // Debounced auto-search (300ms)
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // NEW: apply department filter
  function changeDepartment(value: string) {
    setDepartment(value);
    setPage(1);
  }

  function changeStatus(value: string) {
    setStatus(value);
    setPage(1);
  }

  function changeUrgency(value: string) {
    setUrgency(value);
    if (urgentOpen) setUrgentOpen('');
    if (after) setAfter('');
    if (decisionAfter) setDecisionAfter('');
    setPage(1);
  }

  function computeEhsStatus(s: Submission): NonNullable<Submission['status']> {
    // Source de vérité: ehsDecision (comme SubmissionDetailPage)
    switch (s.ehsDecision) {
      case 'APPROVED':
        return 'APPROVED';
      case 'APPROVED_WITH_CONDITIONS':
        return 'APPROVED_WITH_CONDITIONS';
      case 'PENDING':
        return 'PENDING';
      case 'REJECTED':
        return 'REJECTED';
      default:
        break;
    }

    // Fallback: si l'API renvoie déjà `status`
    if (s.status) return s.status;
    return 'NOT_EVALUATED';
  }

  function renderStatusBadge(s: Submission) {
    const base = 'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold';
    switch (computeEhsStatus(s)) {
      case 'APPROVED':
        return <span className={`${base} bg-emerald-100 text-emerald-700 border-emerald-200`}>Validé</span>;
      case 'APPROVED_WITH_CONDITIONS':
        return <span className={`${base} bg-amber-100 text-amber-700 border-amber-200`}>Validé avec conditions</span>;
      case 'PENDING':
        return <span className={`${base} bg-sky-100 text-sky-700 border-sky-200`}>En attente</span>;
      case 'REJECTED':
        return <span className={`${base} bg-rose-100 text-rose-700 border-rose-200`}>Refusé</span>;
      case 'NOT_EVALUATED':
      default:
        return <span className={`${base} bg-chem-surface-container text-chem-on-surface-variant border-chem-outline/20`}>Non évalué</span>;
    }
  }

  async function downloadPdf(id: number) {
    setBusyPdfId(id);
    try {
      const res = await api.get(`/admin/submissions/${id}/pdf`, { responseType: 'blob' });
      downloadBlob(res.data, `submission-${id}.pdf`);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erreur PDF');
      if (e?.response?.status === 401) navigate('/admin/login');
    } finally {
      setBusyPdfId(null);
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  // Build department options from current page (works even if backend doesn't support filter)
  const deptOptions = useMemo(() => {
    const set = new Set<string>();
    (data?.items || []).forEach((s) => set.add(s.department));
    return ['all', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [data]);

  // If backend doesn't filter, we still filter client-side for visual match
  const visibleItems = useMemo(() => {
    const items = data?.items || [];
    return items.filter((s) => {
      const deptOk = department === 'all' ? true : s.department === department;
      const computedStatus = computeEhsStatus(s);
      const statusOk =
        status === 'all'
          ? true
          : status === 'APPROVED_ALL'
            ? computedStatus === 'APPROVED' || computedStatus === 'APPROVED_WITH_CONDITIONS'
            : computedStatus === status;
      const urgOk = urgency === 'all' ? true : s.urgency === urgency;
      const urgentOpenOk = urgentOpen
        ? s.urgency === 'URGENT' && (computedStatus === 'NOT_EVALUATED' || computedStatus === 'PENDING')
        : true;
      return deptOk && statusOk && urgOk && urgentOpenOk;
    });
  }, [data, department, status, urgency, urgentOpen]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="w-full"
    >
      <div className="w-full">
        {/* Title block like screenshot */}
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="font-headline text-3xl font-extrabold tracking-tight text-chem-on-surface">
              Tableau des demandes
            </h1>
            <p className="mt-2 text-sm text-chem-on-surface-variant">
              Gérez et consultez les demandes de référencement.
            </p>
          </div>

          {/* no Export button */}
        </div>

        {/* CSV Export */}
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => {
              const rows = visibleItems.map((s) => ({
                ID: formatSubId(s.id),
                Demandeur: s.requesterName,
                Projet: s.projectName,
                Département: s.department,
                Urgence: s.urgency === 'URGENT' ? 'Urgente' : 'Normale',
                Statut: computeEhsStatus(s),
                Date: new Date(s.createdAt).toLocaleDateString('fr-FR'),
              }));
              if (!rows.length) return;
              const headers = Object.keys(rows[0]);
              const csv = [headers.join(';'), ...rows.map((r) => headers.map((h) => `"${String((r as Record<string, string>)[h]).replace(/"/g, '""')}"`).join(';'))].join('\n');
              downloadBlob(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' }), `demandes-${new Date().toISOString().slice(0, 10)}.csv`);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-4 py-2.5 text-sm font-semibold text-chem-on-surface hover:bg-chem-surface-container-low transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M12 3v10m0 0 4-4m-4 4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Exporter CSV
          </button>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 rounded-2xl border border-chem-error/20 bg-chem-error-container p-4 text-sm text-chem-error"
          >
            {error}
          </motion.div>
        )}

        {/* Big white panel like screenshot */}
        <div className="mt-8 rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest shadow-sm">
          {/* Search row */}
          <div className="p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {/* search input with icon */}
              <div className="relative w-full md:w-[360px]">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {/* magnifier */}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M21 21l-4.3-4.3m1.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <input
                  placeholder="Rechercher par demandeur, projet, produit..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && doSearch()}
                  className="h-11 w-full rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest pl-10 pr-4 text-sm text-chem-on-surface outline-none placeholder-chem-outline focus:ring-2 focus:ring-chem-primary-container focus:border-transparent"
                />
              </div>

              {/* filter dropdown like screenshot */}
              <div className="flex items-center gap-2">
                <span className="text-gray-400">
                  {/* sliders icon */}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M4 6h10M4 18h10M14 6h6M14 18h6M10 6v0M10 18v0"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M8 12h12M4 12h2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx="6" cy="12" r="2" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </span>

                <select
                  value={department}
                  onChange={(e) => changeDepartment(e.target.value)}
                  className="h-11 w-full md:w-[220px] rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-3 text-sm font-medium text-chem-on-surface outline-none focus:ring-2 focus:ring-chem-primary-container focus:border-transparent"
                >
                  <option value="all">Tous les départements</option>
                  {deptOptions
                    .filter((d) => d !== 'all')
                    .map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                </select>

                <select
                  value={status}
                  onChange={(e) => changeStatus(e.target.value)}
                  className="h-11 w-full md:w-[220px] rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-3 text-sm font-medium text-chem-on-surface outline-none focus:ring-2 focus:ring-chem-primary-container focus:border-transparent"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="NOT_EVALUATED">Non évalué</option>
                  <option value="PENDING">En attente</option>
                  <option value="APPROVED">Validé</option>
                  <option value="APPROVED_WITH_CONDITIONS">Validé avec conditions</option>
                  <option value="REJECTED">Refusé</option>
                </select>

                <select
                  value={urgency}
                  onChange={(e) => changeUrgency(e.target.value)}
                  className="h-11 w-full md:w-[180px] rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-3 text-sm font-medium text-chem-on-surface outline-none focus:ring-2 focus:ring-chem-primary-container focus:border-transparent"
                >
                  <option value="all">Toutes urgences</option>
                  <option value="NORMAL">Normale</option>
                  <option value="URGENT">Urgente</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="px-6 pb-6">
            <div className="overflow-x-auto rounded-xl border border-chem-surface-container-high">
              <table className="w-full">
                <thead className="bg-chem-surface-container-low border-b border-chem-surface-container-high">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-chem-on-surface-variant">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-chem-on-surface-variant">Demandeur</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-chem-on-surface-variant">Projet</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-chem-on-surface-variant">Département</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-chem-on-surface-variant">Urgence</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-chem-on-surface-variant">Statut</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-chem-on-surface-variant">Date</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-chem-on-surface-variant">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-chem-surface-container-high">
                  {visibleItems.length ? (
                    visibleItems.map((s, idx) => (
                      <motion.tr
                        key={s.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className="hover:bg-chem-surface-container-low/60"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-chem-on-surface">
                          <Link to={`/admin/submissions/${s.id}`} className="text-chem-primary hover:underline">
                            {formatSubId(s.id)}
                          </Link>
                        </td>

                        <td className="px-6 py-4 text-sm text-chem-on-surface">{s.requesterName}</td>

                        <td className="px-6 py-4 text-sm text-chem-on-surface-variant">{s.projectName}</td>

                        <td className="px-6 py-4 text-sm">
                          <span className="inline-flex items-center rounded-md border border-chem-primary-container/20 bg-chem-surface-container-low px-3 py-1 text-xs font-semibold text-chem-primary">
                            {s.department}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`inline-flex items-center rounded-md border px-3 py-1 text-xs font-semibold ${
                              s.urgency === 'URGENT'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-chem-outline/20 bg-chem-surface-container-low text-chem-on-surface-variant'
                            }`}
                          >
                            {s.urgency === 'URGENT' ? 'URGENTE' : 'NORMALE'}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm">
                          {renderStatusBadge(s)}
                        </td>

                        <td className="px-6 py-4 text-sm text-chem-on-surface-variant">
                          {new Date(s.createdAt).toLocaleDateString('fr-FR')}
                        </td>

                        <td className="px-6 py-4 text-sm">
                          <div className="flex justify-end gap-2">
                            {/* view */}
                            <Link to={`/admin/submissions/${s.id}`}>
                              <button
                                className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-transparent hover:border-chem-outline/20 hover:bg-chem-surface-container-low transition"
                                title="Voir"
                              >
                                {/* eye icon */}
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                                  <path
                                    d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                  />
                                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                                </svg>
                              </button>
                            </Link>

                            {/* download */}
                            <button
                              className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-transparent hover:border-chem-outline/20 hover:bg-chem-surface-container-low transition disabled:opacity-60"
                              title="Télécharger le PDF"
                              onClick={() => downloadPdf(s.id)}
                              disabled={busyPdfId === s.id}
                            >
                              {busyPdfId === s.id ? (
                                <span className="text-xs font-semibold text-chem-on-surface-variant">…</span>
                              ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                                  <path
                                    d="M12 3v10m0 0 4-4m-4 4-4-4"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                  <path
                                    d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              )}
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-chem-on-surface-variant text-sm">
                        Aucune demande trouvée
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* footer like screenshot (instead of big pagination summary) */}
            <div className="mt-6 text-center text-xs text-chem-on-surface-variant">
              Affichage de {visibleItems.length} sur {data?.items?.length ?? 0} demandes (page {data?.page ?? 1})
            </div>

            {/* Pagination (keep yours, but match style) */}
            {data && (
              <div className="mt-6 flex items-center justify-between">
                <button
                  className="h-10 px-4 rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest text-sm font-semibold text-chem-on-surface hover:bg-chem-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Précédent
                </button>

                <span className="text-sm text-chem-on-surface-variant">
                  Page {data.page} / {totalPages}
                </span>

                <button
                  className="h-10 px-4 rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest text-sm font-semibold text-chem-on-surface hover:bg-chem-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Suivant →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getStoredToken, setAuthToken } from '../api/client';
import { motion } from 'framer-motion';

type Submission = {
  id: number;
  fullName: string;
  email: string;
  department: string;
  createdAt: string;
  acceptedConfidentiality: boolean;
  acceptedTerms: boolean;
  wantsNewsletter: boolean;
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

// util: format SUB-001 like the screenshot
function formatSubId(id: number) {
  return `SUB-${String(id).padStart(3, '0')}`;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<ListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [busyPdfId, setBusyPdfId] = useState<number | null>(null);

  // NEW: department filter (no extra install)
  const [department, setDepartment] = useState<string>('all');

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
          search: search.trim() || undefined,
          // if your backend supports it, it will filter server-side
          department: department !== 'all' ? department : undefined,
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
  }, [page]);

  function doSearch() {
    setPage(1);
    void load(1);
  }

  // NEW: apply department filter
  function changeDepartment(value: string) {
    setDepartment(value);
    setPage(1);
    // run with new filter
    setTimeout(() => void load(1), 0);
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
    if (department === 'all') return items;
    return items.filter((s) => s.department === department);
  }, [data, department]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen bg-gray-50"
    >
      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Title block like screenshot */}
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-blue-900">
              Tableau des soumissions
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Gérez et consultez les soumissions du formulaire interne.
            </p>
          </div>

          {/* no Export button */}
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </motion.div>
        )}

        {/* Big white panel like screenshot */}
        <div className="mt-8 rounded-2xl border border-gray-200 bg-white shadow-sm">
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
                  placeholder="Rechercher par nom, e-mail, ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && doSearch()}
                  className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  className="h-11 w-full md:w-[220px] rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="px-6 pb-6">
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nom</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Département</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Date</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {visibleItems.length ? (
                    visibleItems.map((s, idx) => (
                      <motion.tr
                        key={s.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                          <Link to={`/admin/submissions/${s.id}`} className="hover:underline">
                            {formatSubId(s.id)}
                          </Link>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-900">{s.fullName}</td>

                        <td className="px-6 py-4 text-sm text-gray-600">{s.email}</td>

                        <td className="px-6 py-4 text-sm">
                          <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                            {s.department}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(s.createdAt).toLocaleDateString('fr-FR')}
                        </td>

                        <td className="px-6 py-4 text-sm">
                          <div className="flex justify-end gap-2">
                            {/* view */}
                            <Link to={`/admin/submissions/${s.id}`}>
                              <button
                                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-transparent hover:border-gray-200 hover:bg-gray-50 transition"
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
                              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-transparent hover:border-gray-200 hover:bg-gray-50 transition disabled:opacity-60"
                              title="Télécharger le PDF"
                              onClick={() => downloadPdf(s.id)}
                              disabled={busyPdfId === s.id}
                            >
                              {busyPdfId === s.id ? (
                                <span className="text-xs font-semibold text-gray-500">…</span>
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
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-500 text-sm">
                        Aucune réponse trouvée
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* footer like screenshot (instead of big pagination summary) */}
            <div className="mt-6 text-center text-xs text-gray-500">
              Affichage de {visibleItems.length} sur {data?.items?.length ?? 0} soumissions (page {data?.page ?? 1})
            </div>

            {/* Pagination (keep yours, but match style) */}
            {data && (
              <div className="mt-6 flex items-center justify-between">
                <button
                  className="h-10 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Précédent
                </button>

                <span className="text-sm text-gray-600">
                  Page {data.page} / {totalPages}
                </span>

                <button
                  className="h-10 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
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

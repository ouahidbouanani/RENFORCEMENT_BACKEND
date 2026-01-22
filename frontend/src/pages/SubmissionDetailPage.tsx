import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, getStoredToken, setAuthToken } from '../api/client';
import { motion } from 'framer-motion';

type Submission = {
  id: number;
  fullName: string;
  email: string;
  department: string;
  message: string | null;
  acceptedConfidentiality: boolean;
  acceptedTerms: boolean;
  wantsNewsletter: boolean;
  createdAt: string;
};

function downloadBlob(data: Blob, filename: string) {
  const url = window.URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

function Badge({
  text,
  tone = 'neutral',
}: {
  text: string;
  tone?: 'success' | 'info' | 'neutral' | 'danger';
}) {
  const cls =
    tone === 'success'
      ? 'bg-green-50 text-green-700 border-green-200'
      : tone === 'info'
        ? 'bg-blue-50 text-blue-700 border-blue-200'
        : tone === 'danger'
          ? 'bg-red-50 text-red-700 border-red-200'
          : 'bg-gray-50 text-gray-700 border-gray-200';

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${cls}`}>
      {text}
    </span>
  );
}

function ConsentRow({
  label,
  accepted,
  acceptedLabel = 'Accepté',
  refusedLabel = 'Non accepté',
  acceptedTone = 'success',
}: {
  label: string;
  accepted: boolean;
  acceptedLabel?: string;
  refusedLabel?: string;
  acceptedTone?: 'success' | 'info';
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
      <div className="text-sm font-semibold text-gray-900">{label}</div>
      <Badge
        text={accepted ? acceptedLabel : refusedLabel}
        tone={accepted ? acceptedTone : 'danger'}
      />
    </div>
  );
}

export default function SubmissionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<Submission | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      navigate('/admin/login');
      return;
    }
    setAuthToken(token);

    async function load() {
      setError(null);
      try {
        const res = await api.get(`/admin/submissions/${id}`);
        setItem(res.data);
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Erreur');
        if (e?.response?.status === 401) navigate('/admin/login');
      }
    }

    void load();
  }, [id, navigate]);

  async function downloadPdf() {
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.get(`/admin/submissions/${id}/pdf`, { responseType: 'blob' });
      downloadBlob(res.data, `soumission-${id}.pdf`);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erreur PDF');
      if (e?.response?.status === 401) navigate('/admin/login');
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-6xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
        </div>
      </motion.div>
    );
  }

  if (!item) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gray-50 p-6 flex items-center justify-center"
      >
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <div className="inline-block animate-spin">
            <div className="h-8 w-8 rounded-full border-4 border-blue-700 border-t-transparent" />
          </div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </motion.div>
    );
  }

  const createdLabel = new Date(item.createdAt).toLocaleString('fr-FR');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen bg-gray-50 p-6"
    >
      <div className="mx-auto max-w-6xl">
        {/* bouton retour */}
        <button
          onClick={() => navigate('/admin/submissions')}
          className="mb-5 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
        >
          <span aria-hidden className="text-lg leading-none">←</span>
          Retour au tableau de bord
        </button>

        {/* en-tête */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-blue-900">Détails de la soumission</h1>
            <p className="mt-2 text-sm font-semibold text-gray-700">
              SUB-{String(item.id).padStart(3, '0')}
            </p>
          </div>

          <button
            onClick={downloadPdf}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-70"
          >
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
            {busy ? 'Génération…' : 'Télécharger le PDF'}
          </button>
        </div>

        {/* grille principale */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* gauche : infos */}
          <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-gray-900">Informations de la demande</h2>

            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-gray-500">Nom complet</div>
                <div className="mt-2 text-sm font-semibold text-gray-900">{item.fullName}</div>
              </div>

              <div>
                <div className="text-xs font-semibold text-gray-500">Adresse e-mail</div>
                <div className="mt-2 text-sm font-semibold text-gray-900">{item.email}</div>
              </div>

              <div>
                <div className="text-xs font-semibold text-gray-500">Département</div>
                <div className="mt-2 text-sm font-semibold text-gray-900">{item.department}</div>
              </div>

              <div>
                <div className="text-xs font-semibold text-gray-500">Date de soumission</div>
                <div className="mt-2 text-sm font-semibold text-gray-900">{createdLabel}</div>
              </div>
            </div>

            <div className="my-6 h-px bg-gray-200" />

            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Contenu du message</div>
              <div className="mt-3 rounded-xl border border-gray-200 bg-white p-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                  {item.message?.trim() ? item.message : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* droite : consentements */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-gray-900">Consentements &amp; statut</h2>
            <p className="mt-1 text-xs text-gray-500">Accords et préférences de l’utilisateur</p>

            <div className="mt-5 space-y-4">
              <ConsentRow
                label="Politique de confidentialité"
                accepted={item.acceptedConfidentiality}
              />
              <ConsentRow
                label="Conditions générales"
                accepted={item.acceptedTerms}
              />
              <ConsentRow
                label="Newsletter"
                accepted={item.wantsNewsletter}
                acceptedLabel="Inscrit"
                refusedLabel="Non inscrit"
                acceptedTone="info"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

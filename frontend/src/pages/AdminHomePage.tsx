import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getStoredToken, setAuthToken } from '../api/client';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Sparkles,
  XCircle,
  TrendingUp,
} from 'lucide-react';

type StatsResponse = {
  total: number;
  notEvaluated: number;
  pending: number;
  urgentOpen: number;
  recent7d: number;
  approvedMonth: number;
  rejectedMonth: number;
  recentItems: {
    id: number;
    requesterName: string;
    department: string;
    projectName: string;
    commercialName: string;
    urgency: 'NORMAL' | 'URGENT';
    createdAt: string;
    ehsDecision: string | null;
    status: string;
  }[];
};

function formatSubId(id: number) {
  return `REQ-${String(id).padStart(3, '0')}`;
}

function statusLabel(status: string) {
  switch (status) {
    case 'APPROVED':
      return { label: 'Validé', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
    case 'APPROVED_WITH_CONDITIONS':
      return { label: 'Validé avec conditions', cls: 'bg-amber-100 text-amber-700 border-amber-200' };
    case 'PENDING':
      return { label: 'En attente', cls: 'bg-sky-100 text-sky-700 border-sky-200' };
    case 'REJECTED':
      return { label: 'Refusé', cls: 'bg-rose-100 text-rose-700 border-rose-200' };
    default:
      return { label: 'Non évalué', cls: 'bg-chem-surface-container text-chem-on-surface-variant border-chem-outline/20' };
  }
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Il y a ${days}j`;
}

export default function AdminHomePage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const token = useMemo(() => getStoredToken(), []);

  const startOfMonthIso = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return start.toISOString();
  }, []);

  const sevenDaysAgoIso = useMemo(() => {
    const d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return d.toISOString();
  }, []);

  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
      return;
    }
    setAuthToken(token);
  }, [token, navigate]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    async function fetchStats() {
      try {
        const res = await api.get('/admin/submissions/stats');
        if (!cancelled) setStats(res.data);
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.response?.data?.message || 'Erreur de chargement');
          if (e?.response?.status === 401) navigate('/admin/login');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void fetchStats();
    return () => { cancelled = true; };
  }, [token, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-chem-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-chem-error/20 bg-chem-error-container p-6 text-sm text-chem-error">
        {error}
      </div>
    );
  }

  if (!stats) return null;

  const recentItems = Array.isArray(stats.recentItems) ? stats.recentItems : [];

  const kpis = [
    {
      label: 'Non évaluées',
      value: stats.notEvaluated,
      icon: Inbox,
      color: 'from-indigo-500 to-indigo-600',
      textColor: 'text-indigo-600',
      bgLight: 'bg-indigo-50',
      description: 'Demandes en attente de première évaluation',
      to: '/admin/submissions?status=NOT_EVALUATED',
    },
    {
      label: 'En attente',
      value: stats.pending,
      icon: Clock,
      color: 'from-sky-500 to-sky-600',
      textColor: 'text-sky-600',
      bgLight: 'bg-sky-50',
      description: 'Demandes évaluées mais pas encore décidées',
      to: '/admin/submissions?status=PENDING',
    },
    {
      label: 'Urgentes ouvertes',
      value: stats.urgentOpen,
      icon: AlertTriangle,
      color: 'from-red-500 to-red-600',
      textColor: 'text-red-600',
      bgLight: 'bg-red-50',
      description: 'Demandes urgentes non encore validées/refusées',
      to: '/admin/submissions?urgentOpen=1',
    },
    {
      label: 'Nouvelles (7j)',
      value: stats.recent7d,
      icon: Sparkles,
      color: 'from-violet-500 to-violet-600',
      textColor: 'text-violet-600',
      bgLight: 'bg-violet-50',
      description: 'Soumissions reçues cette semaine',
      to: `/admin/submissions?after=${encodeURIComponent(sevenDaysAgoIso)}`,
    },
    {
      label: 'Validées ce mois',
      value: stats.approvedMonth,
      icon: CheckCircle2,
      color: 'from-emerald-500 to-emerald-600',
      textColor: 'text-emerald-600',
      bgLight: 'bg-emerald-50',
      description: 'Demandes approuvées (avec ou sans conditions)',
      to: `/admin/submissions?status=APPROVED_ALL&decisionAfter=${encodeURIComponent(startOfMonthIso)}`,
    },
    {
      label: 'Refusées ce mois',
      value: stats.rejectedMonth,
      icon: XCircle,
      color: 'from-rose-500 to-rose-600',
      textColor: 'text-rose-600',
      bgLight: 'bg-rose-50',
      description: 'Demandes refusées ce mois-ci',
      to: `/admin/submissions?status=REJECTED&decisionAfter=${encodeURIComponent(startOfMonthIso)}`,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="w-full space-y-8"
    >
      {/* Header */}
      <div>
        <h1 className="font-headline text-3xl font-extrabold tracking-tight text-chem-on-surface">
          Vue d'ensemble
        </h1>
        <p className="mt-2 text-sm text-chem-on-surface-variant">
          Synthèse des demandes de référencement — {stats.total} demande{stats.total !== 1 ? 's' : ''} au total.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="group relative overflow-hidden"
            >
              <Link
                to={kpi.to}
                className="block rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest p-6 shadow-sm hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-chem-primary-container"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-chem-on-surface-variant">
                      {kpi.label}
                    </p>
                    <p className={`mt-2 text-4xl font-extrabold ${kpi.textColor}`}>{kpi.value}</p>
                    <p className="mt-1 text-xs text-chem-on-surface-variant">{kpi.description}</p>
                  </div>
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${kpi.color} text-white shadow-lg`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Quick summary bar */}
      <div className="rounded-2xl border border-chem-surface-container-high bg-gradient-to-r from-chem-primary/5 to-chem-primary-container/20 p-5">
        <div className="flex items-center gap-3">
          <TrendingUp className="h-5 w-5 text-chem-primary shrink-0" />
          <p className="text-sm text-chem-on-surface">
            <span className="font-bold">{stats.notEvaluated + stats.pending}</span> demande{(stats.notEvaluated + stats.pending) !== 1 ? 's' : ''} nécessitent votre attention
            {stats.urgentOpen > 0 && (
              <span className="ml-1 text-red-600 font-semibold">
                dont {stats.urgentOpen} urgente{stats.urgentOpen !== 1 ? 's' : ''}
              </span>
            )}.{' '}
            <Link to="/admin/submissions" className="text-chem-primary font-semibold hover:underline">
              Voir les demandes →
            </Link>
          </p>
        </div>
      </div>

      {/* Two columns: Recent submissions + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent submissions */}
        <div className="lg:col-span-2 rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest shadow-sm">
          <div className="flex items-center justify-between border-b border-chem-surface-container-high px-6 py-4">
            <h2 className="font-headline text-lg font-bold text-chem-on-surface">Dernières demandes</h2>
            <Link to="/admin/submissions" className="text-xs font-semibold text-chem-primary hover:underline flex items-center gap-1">
              Tout voir <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-chem-surface-container-high">
            {recentItems.map((item, idx) => {
              const st = statusLabel(item.status);
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + idx * 0.05 }}
                >
                  <Link
                    to={`/admin/submissions/${item.id}`}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-chem-surface-container-low/50 transition-colors"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-chem-surface-container-low">
                      <FileText className="h-4 w-4 text-chem-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-chem-primary">{formatSubId(item.id)}</span>
                        {item.urgency === 'URGENT' && (
                          <span className="inline-flex items-center rounded-md border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                            URGENT
                          </span>
                        )}
                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${st.cls}`}>
                          {st.label}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-chem-on-surface-variant">
                        {item.commercialName} — {item.requesterName} · {item.department}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs text-chem-on-surface-variant">{timeAgo(item.createdAt)}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
            {recentItems.length === 0 && (
              <div className="px-6 py-12 text-center text-sm text-chem-on-surface-variant">
                Aucune demande récente
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest shadow-sm">
          <div className="border-b border-chem-surface-container-high px-6 py-4">
            <h2 className="font-headline text-lg font-bold text-chem-on-surface">Actions rapides</h2>
          </div>
          <div className="p-6 space-y-3">
            <Link
              to="/admin/submissions?status=NOT_EVALUATED"
              className="flex items-center gap-3 rounded-xl border border-chem-surface-container-high bg-chem-surface-container-low/50 px-4 py-3 hover:bg-chem-surface-container-low transition-colors"
            >
              <Inbox className="h-5 w-5 text-indigo-500" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-chem-on-surface">À évaluer</p>
                <p className="text-xs text-chem-on-surface-variant">{stats.notEvaluated} demande{stats.notEvaluated !== 1 ? 's' : ''}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-chem-outline" />
            </Link>

            <Link
              to="/admin/submissions?urgentOpen=1"
              className="flex items-center gap-3 rounded-xl border border-chem-surface-container-high bg-chem-surface-container-low/50 px-4 py-3 hover:bg-chem-surface-container-low transition-colors"
            >
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-chem-on-surface">Urgentes</p>
                <p className="text-xs text-chem-on-surface-variant">{stats.urgentOpen} en cours</p>
              </div>
              <ArrowRight className="h-4 w-4 text-chem-outline" />
            </Link>

            <Link
              to="/admin/submissions?status=PENDING"
              className="flex items-center gap-3 rounded-xl border border-chem-surface-container-high bg-chem-surface-container-low/50 px-4 py-3 hover:bg-chem-surface-container-low transition-colors"
            >
              <Clock className="h-5 w-5 text-sky-500" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-chem-on-surface">En attente</p>
                <p className="text-xs text-chem-on-surface-variant">{stats.pending} demande{stats.pending !== 1 ? 's' : ''}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-chem-outline" />
            </Link>

            <Link
              to="/admin/submissions"
              className="flex items-center gap-3 rounded-xl border border-chem-surface-container-high bg-chem-surface-container-low/50 px-4 py-3 hover:bg-chem-surface-container-low transition-colors"
            >
              <FileText className="h-5 w-5 text-chem-primary" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-chem-on-surface">Toutes les demandes</p>
                <p className="text-xs text-chem-on-surface-variant">{stats.total} au total</p>
              </div>
              <ArrowRight className="h-4 w-4 text-chem-outline" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

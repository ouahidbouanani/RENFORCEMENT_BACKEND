import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { toast } from 'sonner';
import { API_URL, api, clearToken, getStoredToken, setAuthToken } from '../api/client';
import { motion } from 'framer-motion';
import { FlaskConical } from 'lucide-react';

type SubmissionCreatedEvent = {
  id: number;
  createdAt?: string;
  requesterName?: string;
  department?: string;
  projectName?: string;
  urgency?: 'NORMAL' | 'URGENT';
};

type AdminNotification = {
  key: string;
  submissionId: number;
  title: string;
  description?: string;
  createdAt: number;
  read: boolean;
};

const NOTIFS_STORAGE_KEY = 'admin_notifications_v1';
const NOTIFS_LAST_SEEN_AT_KEY = 'admin_notifications_last_seen_at_v1';
const NOTIFS_DISMISSED_KEY = 'admin_notifications_dismissed_v1';

function getDismissedKeys(): string[] {
  try {
    const raw = localStorage.getItem(NOTIFS_DISMISSED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((k: any) => typeof k === 'string').slice(0, 500);
  } catch {
    return [];
  }
}

function getLastSeenAtMs(): number {
  try {
    const raw = localStorage.getItem(NOTIFS_LAST_SEEN_AT_KEY);
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

function setLastSeenAtMs(ms: number) {
  try {
    localStorage.setItem(NOTIFS_LAST_SEEN_AT_KEY, String(ms));
  } catch {
    // ignore
  }
}

function formatSubId(id: number) {
  return `REQ-${String(id).padStart(3, '0')}`;
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const pathnameRef = useRef(location.pathname);

  const [notifsOpen, setNotifsOpen] = useState(false);
  const notifsWrapRef = useRef<HTMLDivElement | null>(null);
  const [dismissedKeys, setDismissedKeys] = useState<string[]>(() => getDismissedKeys());
  const dismissedKeysRef = useRef<Set<string>>(new Set(dismissedKeys));
  const [unreadTotal, setUnreadTotal] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<AdminNotification[]>(() => {
    try {
      const raw = localStorage.getItem(NOTIFS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((n: any) => n && typeof n.key === 'string' && Number.isFinite(Number(n.submissionId)))
        .map((n: any) => ({
          key: String(n.key),
          submissionId: Number(n.submissionId),
          title: typeof n.title === 'string' ? n.title : 'Notification',
          description: typeof n.description === 'string' ? n.description : undefined,
          createdAt: Number.isFinite(Number(n.createdAt)) ? Number(n.createdAt) : Date.now(),
          read: typeof n.read === 'boolean' ? n.read : false,
        }))
        .slice(0, 50);
    } catch {
      return [];
    }
  });

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);
  const badgeCount = unreadTotal ?? unreadCount;

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFS_STORAGE_KEY, JSON.stringify(notifications.slice(0, 50)));
    } catch {
      // ignore (storage disabled)
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFS_DISMISSED_KEY, JSON.stringify(dismissedKeys.slice(0, 500)));
    } catch {
      // ignore
    }
  }, [dismissedKeys]);

  useEffect(() => {
    dismissedKeysRef.current = new Set(dismissedKeys);
  }, [dismissedKeys]);

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (!notifsOpen) return;
      const target = e.target as Node | null;
      if (!target) return;
      if (notifsWrapRef.current && !notifsWrapRef.current.contains(target)) {
        setNotifsOpen(false);
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setNotifsOpen(false);
    }

    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [notifsOpen]);

  function markAllRead() {
    setLastSeenAtMs(Date.now());
    setUnreadTotal(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function markRead(key: string) {
    setNotifications((prev) => {
      const target = prev.find((n) => n.key === key);
      const wasUnread = !!target && !target.read;
      if (wasUnread) {
        setUnreadTotal((c) => (c === null ? null : Math.max(0, c - 1)));
      }
      return prev.map((n) => (n.key === key ? { ...n, read: true } : n));
    });
  }

  function deleteNotif(key: string) {
    setNotifications((prev) => {
      const target = prev.find((n) => n.key === key);
      const wasUnread = !!target && !target.read;
      if (wasUnread) {
        setUnreadTotal((c) => (c === null ? null : Math.max(0, c - 1)));
      }
      return prev.filter((n) => n.key !== key);
    });
    setDismissedKeys((prev) => (prev.includes(key) ? prev : [key, ...prev].slice(0, 500)));
  }

  function clearAllNotifs() {
    setLastSeenAtMs(Date.now());
    setUnreadTotal(0);
    setNotifications([]);
  }

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function hydrateMissedNotifs() {
      try {
        const afterMs = getLastSeenAtMs();
        const afterIso = afterMs > 0 ? new Date(afterMs).toISOString() : undefined;

        const dismissed = dismissedKeysRef.current;

        const res = await api.get('/admin/submissions', {
          params: {
            page: 1,
            pageSize: 100,
            after: afterIso,
          },
        });

        const totalFromServer = Number(res?.data?.total);
        if (!cancelled && Number.isFinite(totalFromServer)) {
          setUnreadTotal(totalFromServer);
        }

        const items = (res?.data?.items as any[]) || [];
        if (cancelled || !Array.isArray(items) || items.length === 0) return;

        setNotifications((prev) => {
          const existingKeys = new Set(prev.map((n) => n.key));

          const fresh: AdminNotification[] = [];
          for (const s of items) {
            const id = Number(s?.id);
            if (!Number.isFinite(id)) continue;

            const key = `submission:${id}`;
            if (dismissed.has(key)) continue;
            if (existingKeys.has(key)) continue;

            const title = `Nouvelle demande ${formatSubId(id)}`;
            const parts = [s?.requesterName, s?.department].filter(Boolean);
            const description = parts.join(' — ') || undefined;

            const createdAtMs = s?.createdAt ? new Date(String(s.createdAt)).getTime() : Date.now();
            fresh.push({
              key,
              submissionId: id,
              title,
              description,
              createdAt: Number.isFinite(createdAtMs) ? createdAtMs : Date.now(),
              read: false,
            });
          }

          if (fresh.length === 0) return prev;
          return [...fresh, ...prev].slice(0, 50);
        });
      } catch {
        // Ignore: si l'API n'est pas accessible ici, le temps réel reste OK
      }
    }

    void hydrateMissedNotifs();
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === 'auth_token') {
        setToken(getStoredToken());
      }
    }

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  useEffect(() => {
    if (!token) return;

    const socket = io(`${API_URL}/admin-notifs`, {
      auth: { token },
    });

    socket.on('connect_error', (err: any) => {
      toast.error('Connexion notifications échouée', {
        description: typeof err?.message === 'string' ? err.message : undefined,
      });
    });

    socket.on('auth_error', (data: any) => {
      toast.error('Notifications non autorisées', {
        description: typeof data?.message === 'string' ? data.message : undefined,
      });
    });

    socket.on('submission.created', (payload: SubmissionCreatedEvent) => {
      const id = Number(payload?.id);
      if (!Number.isFinite(id)) return;

      const title = `Nouvelle demande ${formatSubId(id)}`;
      const parts = [payload.requesterName, payload.department].filter(Boolean);
      const description = parts.join(' — ') || undefined;

      const notifKey = `submission:${id}`;

      if (dismissedKeysRef.current.has(notifKey)) return;

      setNotifications((prev) => {
        if (prev.some((n) => n.key === notifKey)) return prev;
        const next: AdminNotification = {
          key: notifKey,
          submissionId: id,
          title,
          description,
          createdAt: Date.now(),
          read: false,
        };
        setUnreadTotal((c) => (c === null ? null : c + 1));
        return [next, ...prev].slice(0, 50);
      });

      toast(title, {
        description,
        action: {
          label: 'Voir',
          onClick: () => navigate(`/admin/submissions/${id}`),
        },
      });

      if (pathnameRef.current === '/admin/submissions') {
        window.dispatchEvent(new Event('admin:submissions:refresh'));
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [token, navigate]);

  function logout() {
    try {
      clearToken();
    } catch {
      // Some browser/privacy modes can block localStorage.
    }
    setToken(null);
    navigate('/admin/login', { replace: true });
    // Fallback to a hard redirect to ensure logout works everywhere (Edge, privacy extensions, etc.)
    window.location.replace('/admin/login');
  }

  return (
    <div className="min-h-screen bg-chem-surface font-body text-chem-on-surface">
      {/* Navigation */}
      <nav className="bg-chem-surface sticky top-0 z-50 border-b border-chem-surface-container-high">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-chem-primary to-chem-primary-container rounded-lg flex items-center justify-center shadow-lg">
              <FlaskConical className="h-5 w-5 text-white" />
            </div>
            <span className="font-headline text-lg font-extrabold tracking-tight text-chem-on-surface">
              HSE TREEFROG
            </span>
          </Link>

          {/* Nav tabs */}
          <div className="hidden md:flex items-center gap-1 ml-8">
            <Link
              to="/admin"
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                location.pathname === '/admin'
                  ? 'bg-chem-primary-container/30 text-chem-primary'
                  : 'text-chem-on-surface-variant hover:bg-chem-surface-container-low'
              }`}
            >
              Accueil
            </Link>
            <Link
              to="/admin/submissions"
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                location.pathname.startsWith('/admin/submissions')
                  ? 'bg-chem-primary-container/30 text-chem-primary'
                  : 'text-chem-on-surface-variant hover:bg-chem-surface-container-low'
              }`}
            >
              Demandes
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div ref={notifsWrapRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifsOpen((v) => {
                    const next = !v;
                    if (next) markAllRead();
                    return next;
                  });
                }}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest hover:bg-chem-surface-container-low transition"
                aria-label="Notifications"
              >
                {/* bell icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M15 17H9m6 0a3 3 0 0 1-6 0m6 0H9m11-2H4c1.3-1 2-2.4 2-4V9a6 6 0 1 1 12 0v2c0 1.6.7 3 2 4Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                {badgeCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
              </button>

              {notifsOpen && (
                <div className="absolute right-0 mt-2 w-[360px] rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest shadow-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-chem-surface-container-high">
                    <div className="text-sm font-bold text-chem-on-surface">Notifications</div>
                    <button
                      type="button"
                      className="text-xs font-semibold text-chem-on-surface-variant hover:text-chem-on-surface"
                      onClick={() => clearAllNotifs()}
                      disabled={notifications.length === 0}
                    >
                      Tout supprimer
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-chem-on-surface-variant">Aucune notification</div>
                  ) : (
                    <div className="max-h-[420px] overflow-auto">
                      {notifications.map((n) => (
                        <div key={n.key} className="px-4 py-3 border-b border-chem-surface-container-high hover:bg-chem-surface-container-low/60">
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                markRead(n.key);
                                setNotifsOpen(false);
                                navigate(`/admin/submissions/${n.submissionId}`);
                              }}
                              className="text-left flex-1"
                            >
                              <div className="flex items-center gap-2">
                                {!n.read && <span className="inline-block h-2 w-2 rounded-full bg-chem-primary-container" />}
                                <div className="text-sm font-semibold text-chem-on-surface">{n.title}</div>
                              </div>
                              {n.description ? (
                                <div className="mt-1 text-xs text-chem-on-surface-variant">{n.description}</div>
                              ) : null}
                              <div className="mt-1 text-[11px] text-chem-on-surface-variant">
                                {new Date(n.createdAt).toLocaleString('fr-FR')}
                              </div>
                            </button>

                            <button
                              type="button"
                              className="h-8 w-8 inline-flex items-center justify-center rounded-xl border border-transparent hover:border-chem-outline/20 hover:bg-chem-surface-container-lowest"
                              title="Supprimer"
                              onClick={() => deleteNotif(n.key)}
                            >
                              {/* x icon */}
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                                <path
                                  d="M18 6 6 18M6 6l12 12"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                logout();
              }}
              className="h-10 inline-flex items-center justify-center rounded-xl border border-chem-error/20 bg-chem-error-container px-4 text-sm font-semibold text-chem-error hover:brightness-95 transition disabled:opacity-60"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}

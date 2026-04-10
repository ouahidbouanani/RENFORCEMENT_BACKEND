import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, storeToken } from '../api/client';
import { motion } from 'framer-motion';
import { FlaskConical } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      storeToken(res.data.access_token);
      navigate('/admin');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Identifiants invalides');
    } finally {
      setIsLoading(false);
    }
  }

  const inputCls =
    'w-full rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-4 py-3 text-sm text-chem-on-surface placeholder-chem-outline transition-all focus:ring-2 focus:ring-chem-primary-container focus:border-transparent outline-none disabled:opacity-70';

  return (
    <div className="min-h-screen bg-chem-surface font-body text-chem-on-surface flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="bg-chem-surface-container-lowest rounded-2xl shadow-sm p-8 max-w-md w-full border border-chem-surface-container-high">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-chem-primary to-chem-primary-container rounded-lg flex items-center justify-center shadow-lg">
                <FlaskConical className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-headline text-2xl font-extrabold tracking-tight text-chem-on-surface">Connexion Admin</h1>
                <p className="text-chem-on-surface-variant text-sm">
                  Connectez-vous pour gérer les réponses du formulaire
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-chem-on-surface mb-2">Email</label>
              <input
                type="email"
                className={inputCls}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-chem-on-surface mb-2">Mot de passe</label>
              <input
                type="password"
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-chem-error-container border border-chem-error/20 p-3 rounded-xl text-chem-error text-sm"
              >
                {error}
              </motion.div>
            )}

            <button
              className="w-full bg-gradient-to-br from-chem-primary to-chem-primary-container hover:brightness-110 text-white font-semibold py-3 rounded-xl transition duration-200 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </button>

            <button
              type="button"
              className="w-full text-sm text-chem-on-surface-variant hover:text-chem-on-surface"
              onClick={() => navigate('/admin/register')}
              disabled={isLoading}
            >
              Créer le premier admin
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

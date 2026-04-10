import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, storeToken } from '../api/client';
import { motion } from 'framer-motion';
import { FlaskConical } from 'lucide-react';

export default function AdminRegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const minLenOk = password.length >= 6;
  const lowercaseOk = /[a-z]/.test(password);
  const confirmOk = passwordConfirm.length > 0 && passwordConfirm === password;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!firstName.trim() || !lastName.trim()) {
      setError('Veuillez renseigner le prénom et le nom');
      return;
    }
    if (!minLenOk || !lowercaseOk) {
      setError('Mot de passe invalide (6+ caractères et au moins 1 minuscule)');
      return;
    }
    if (passwordConfirm !== password) {
      setError('La confirmation du mot de passe ne correspond pas');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post('/auth/register', {
        firstName,
        lastName,
        email,
        password,
        passwordConfirm,
      });
      storeToken(res.data.access_token);
      navigate('/admin');
    } catch (err: any) {
      const message = err?.response?.data?.message;
      if (message === 'Admin already exists') {
        setError("Un admin existe déjà. Connectez-vous plutôt.");
      } else if (message === 'Email already used') {
        setError("Cet email est déjà utilisé.");
      } else {
        setError(message || 'Inscription impossible');
      }
    } finally {
      setIsLoading(false);
    }
  }

  const inputCls =
    'w-full rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-4 py-3 text-sm text-chem-on-surface placeholder-chem-outline transition-all focus:ring-2 focus:ring-chem-primary-container focus:border-transparent outline-none disabled:opacity-70';

  return (
    <div className="min-h-screen bg-chem-surface font-body text-chem-on-surface flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="bg-chem-surface-container-lowest rounded-2xl shadow-sm p-8 max-w-md w-full border border-chem-surface-container-high">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-chem-primary to-chem-primary-container rounded-lg flex items-center justify-center shadow-lg">
                <FlaskConical className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-headline text-2xl font-extrabold tracking-tight text-chem-on-surface">Inscription Admin</h1>
                <p className="text-chem-on-surface-variant text-sm">Créer le premier compte admin</p>
              </div>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-semibold text-chem-on-surface mb-2">Prénom</label>
                <input
                  type="text"
                  className={inputCls}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-chem-on-surface mb-2">Nom</label>
                <input
                  type="text"
                  className={inputCls}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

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
              <div className="text-xs mt-2 space-y-1">
                <div className={minLenOk ? 'text-chem-on-surface' : 'text-chem-on-surface-variant'}>Au moins 6 caractères</div>
                <div className={lowercaseOk ? 'text-chem-on-surface' : 'text-chem-on-surface-variant'}>Au moins 1 caractère minuscule</div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-chem-on-surface mb-2">Confirmer le mot de passe</label>
              <input
                type="password"
                className={inputCls}
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                disabled={isLoading}
              />
              {passwordConfirm.length > 0 && (
                <p className={confirmOk ? 'text-xs text-chem-on-surface mt-2' : 'text-xs text-chem-on-surface-variant mt-2'}>
                  {confirmOk ? 'Confirmation OK' : 'La confirmation ne correspond pas'}
                </p>
              )}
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
              {isLoading ? 'Création...' : 'Créer le compte'}
            </button>

            <button
              type="button"
              className="w-full text-sm text-chem-on-surface-variant hover:text-chem-on-surface"
              onClick={() => navigate('/admin/login')}
              disabled={isLoading}
            >
              Déjà un compte ? Se connecter
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle, FlaskConical } from 'lucide-react';

export default function SubmissionSuccessPage() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const name = params.get('name') || (location.state as any)?.name || '';
  const id = params.get('id') || (location.state as any)?.id || '';

  return (
    <div className="min-h-screen bg-chem-surface font-body text-chem-on-surface flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-chem-surface-container-high bg-chem-surface-container-lowest p-8 shadow-[0px_20px_50px_rgba(13,30,37,0.06)] text-center">
        <div className="mx-auto mb-5 flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-chem-primary to-chem-primary-container shadow-lg">
            <FlaskConical className="h-6 w-6 text-white" />
          </div>
        </div>

        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-chem-surface-container-low">
          <CheckCircle className="h-6 w-6 text-chem-primary" />
        </div>

        <h1 className="font-headline text-2xl font-extrabold tracking-tight text-chem-on-surface">Demande envoyée</h1>
        <p className="mt-2 text-sm text-chem-on-surface-variant">
          Merci {name || '—'}, vos informations sont bien envoyées.
        </p>
        {id ? (
          <p className="mt-4 inline-flex items-center rounded-full border border-chem-outline/20 bg-chem-surface-container-low px-4 py-1.5 text-sm font-semibold text-chem-on-surface">
            Référence : {id}
          </p>
        ) : null}

        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-5 py-2.5 text-sm font-semibold text-chem-on-surface hover:bg-chem-surface-container-low transition"
          >
            Retour au formulaire
          </Link>
        </div>
      </div>
    </div>
  );
}

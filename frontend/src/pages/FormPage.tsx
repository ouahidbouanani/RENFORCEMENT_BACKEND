import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { api } from '../api/client';
import { motion } from 'framer-motion';
import { Mail, User, Briefcase, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';

const schema = z.object({
  fullName: z.string().min(2, 'Nom trop court'),
  email: z.string().email('Email invalide'),
  department: z.enum(['IT', 'RH', 'Finance', 'Marketing', 'Autre'], { required_error: 'Choisis un département' }),
  message: z.string().optional(),
  acceptedConfidentiality: z.literal(true, { errorMap: () => ({ message: 'Tu dois accepter la confidentialité.' }) }),
  acceptedTerms: z.literal(true, { errorMap: () => ({ message: 'Tu dois accepter les conditions.' }) }),
  wantsNewsletter: z.boolean().optional().default(false),
});

type FormValues = z.infer<typeof schema>;

export default function FormPage() {
  const [successId, setSuccessId] = useState<number | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      department: 'IT',
      wantsNewsletter: false,
    },
  });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    setSuccessId(null);
    try {
      const res = await api.post('/public/submit', values);
      setSuccessId(res.data.id);
      reset();
    } catch (e: any) {
      setServerError(e?.response?.data?.message || 'Erreur serveur');
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex justify-center mb-4"
            >
              <div className="bg-blue-600 p-3 rounded-full shadow-md">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
            </motion.div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Formulaire Entreprise</h1>
            <p className="text-base text-gray-600">
              Veuillez remplir ce formulaire pour nous contacter. Nous traiterons votre demande rapidement.
            </p>
          </div>

          {/* Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-8 sm:p-10 border border-gray-200"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Nom et Email */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      Nom complet *
                    </div>
                  </label>
                  <input
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition duration-200 text-gray-800"
                    placeholder="Sara Dupont"
                    {...register('fullName')}
                  />
                  {errors.fullName && (
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-600 mt-1 block flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.fullName.message}
                    </motion.span>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-blue-600" />
                      Email *
                    </div>
                  </label>
                  <input
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition duration-200 text-gray-800"
                    type="email"
                    placeholder="prenom.nom@entreprise.com"
                    {...register('email')}
                  />
                  {errors.email && (
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-600 mt-1 block flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.email.message}
                    </motion.span>
                  )}
                </div>
              </div>

              {/* Département */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-blue-600" />
                    Département *
                  </div>
                </label>
                <select
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition duration-200 text-gray-800 bg-white"
                  {...register('department')}
                >
                  <option value="IT">IT</option>
                  <option value="RH">RH</option>
                  <option value="Finance">Finance</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Autre">Autre</option>
                </select>
                {errors.department && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-600 mt-1 block flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.department.message}
                  </motion.span>
                )}
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    Message (optionnel)
                  </div>
                </label>
                <textarea
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition duration-200 text-gray-800 resize-vertical"
                  rows={4}
                  placeholder="Expliquez votre demande en détail..."
                  {...register('message')}
                />
              </div>

              {/* Divider */}
              <div className="border-t border-gray-200 pt-6"></div>

              {/* Checkboxes */}
              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 mt-0.5"
                    {...register('acceptedConfidentiality')}
                  />
                  <span className="text-gray-700 text-sm">
                    J'accepte la confidentialité et je confirme avoir lu les politiques de protection des données (obligatoire)
                  </span>
                </label>
                {errors.acceptedConfidentiality && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-600 block flex items-center gap-1 ml-8">
                    <AlertCircle className="w-3 h-3" /> {errors.acceptedConfidentiality.message}
                  </motion.span>
                )}

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 mt-0.5"
                    {...register('acceptedTerms')}
                  />
                  <span className="text-gray-700 text-sm">
                    J'accepte les conditions d'utilisation et les termes du service (obligatoire)
                  </span>
                </label>
                {errors.acceptedTerms && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-600 block flex items-center gap-1 ml-8">
                    <AlertCircle className="w-3 h-3" /> {errors.acceptedTerms.message}
                  </motion.span>
                )}

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 mt-0.5"
                    {...register('wantsNewsletter')}
                  />
                  <span className="text-gray-700 text-sm">
                    Je souhaite recevoir la newsletter et les mises à jour (optionnel)
                  </span>
                </label>
              </div>

              {/* Messages */}
              {serverError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 bg-red-50 border-2 border-red-200 p-4 rounded-lg"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <p className="text-red-700 text-sm font-medium">{serverError}</p>
                </motion.div>
              )}

              {successId && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-3 bg-green-50 border-2 border-green-200 p-4 rounded-lg"
                >
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <p className="text-green-700 text-sm font-semibold">
                    Formulaire envoyé avec succès ! ID: {successId}
                  </p>
                </motion.div>
              )}

              {/* Submit Button */}
              <button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition duration-200 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Envoi en cours...
                  </div>
                ) : (
                  'Envoyer le formulaire'
                )}
              </button>
            </form>
          </motion.div>

          {/* Footer Note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center mt-8 text-gray-500 text-sm"
          >
            <p>Tous les champs marqués avec * sont obligatoires</p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
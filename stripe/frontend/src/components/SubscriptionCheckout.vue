<template>
  <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
    <div class="text-center mb-8 pb-6 border-b border-gray-200">
      <h2 class="text-2xl font-semibold text-gray-800 mb-2">Abonnement</h2>
      <p class="text-gray-600 text-sm">
        Paiement via Stripe Checkout (abonnement récurrent).
      </p>
    </div>

    <div v-if="view === 'success'" class="text-center py-6">
      <div class="text-6xl mb-6">✅</div>
      <h3 class="text-2xl font-bold text-green-600 mb-4">Abonnement activé</h3>
      <p class="text-gray-600 mb-6">
        Ton paiement est confirmé.
      </p>

      <div v-if="session" class="text-left bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6 space-y-2">
        <p class="text-sm text-gray-700 break-all"><span class="font-semibold">Checkout session:</span> {{ session.id }}</p>
        <p v-if="session.subscription" class="text-sm text-gray-700 break-all"><span class="font-semibold">Subscription:</span> {{ session.subscription }}</p>
        <p v-if="session.subscription_status" class="text-sm text-gray-700"><span class="font-semibold">Statut:</span> {{ session.subscription_status }}</p>
      </div>

      <button
        v-if="session?.customer"
        @click="openCustomerPortal"
        class="w-full py-3 px-6 bg-gray-900 hover:bg-black text-white font-semibold rounded-lg transition-colors"
      >
        Gérer mon abonnement
      </button>

      <button
        @click="goHome"
        class="w-full mt-3 py-3 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-lg transition-colors"
      >
        Retour
      </button>
    </div>

    <div v-else-if="view === 'canceled'" class="text-center py-6">
      <div class="text-6xl mb-6">ℹ️</div>
      <h3 class="text-2xl font-bold text-gray-800 mb-4">Paiement annulé</h3>
      <p class="text-gray-600 mb-6">Tu peux réessayer quand tu veux.</p>
      <button
        @click="goHome"
        class="w-full py-3 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-lg transition-colors"
      >
        Revenir au paiement
      </button>
    </div>

    <div v-else class="space-y-5">
      <h3 class="text-lg font-semibold text-gray-800">Informations</h3>

      <div>
        <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
        <input
          id="email"
          type="email"
          v-model="email"
          placeholder="votre@email.com"
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
        />
        <p class="text-xs text-gray-500 mt-2">
          Optionnel, mais recommandé (factures & portail client).
        </p>
      </div>

      <button
        @click="startCheckout"
        :disabled="loading"
        class="w-full py-4 px-6 bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-semibold rounded-lg transition-all transform hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
      >
        <span v-if="loading" class="flex items-center justify-center gap-2">
          <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          Redirection...
        </span>
        <span v-else>S'abonner</span>
      </button>

      <div v-if="error" class="mt-2 p-4 bg-red-50 border border-red-200 rounded-lg text-center text-red-600">
        {{ error }}
      </div>

      <div class="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600 space-y-1">
        <p>🧪 <strong>Mode test</strong> - carte : <code class="bg-gray-200 px-2 py-0.5 rounded font-mono">4242 4242 4242 4242</code></p>
        <p>Le paiement et l'abonnement seront visibles dans Stripe Dashboard (mode test).</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'

type View = 'checkout' | 'success' | 'canceled'

interface CheckoutSessionInfo {
  id: string
  status?: string
  payment_status?: string
  customer?: string
  subscription?: string
  subscription_status?: string
}

const email = ref('')
const loading = ref(false)
const error = ref('')
const session = ref<CheckoutSessionInfo | null>(null)

const params = new URLSearchParams(window.location.search)
const view = computed<View>(() => {
  if (params.get('success') === '1') return 'success'
  if (params.get('canceled') === '1') return 'canceled'
  return 'checkout'
})

const sessionId = computed(() => params.get('session_id') || '')

onMounted(async () => {
  if (view.value !== 'success' || !sessionId.value) return

  try {
    const resp = await fetch(`/api/subscriptions/session/${encodeURIComponent(sessionId.value)}`)
    const data = await resp.json()
    if (!resp.ok) throw new Error(data?.error || 'Impossible de récupérer la session')
    session.value = data
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Erreur'
  }
})

async function startCheckout() {
  loading.value = true
  error.value = ''

  try {
    const resp = await fetch('/api/subscriptions/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value || undefined }),
    })

    const data = await resp.json()
    if (!resp.ok) {
      throw new Error(data?.error || 'Erreur création Checkout Session')
    }

    if (!data?.url) {
      throw new Error('URL Stripe Checkout manquante')
    }

    window.location.href = data.url
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Erreur'
  } finally {
    loading.value = false
  }
}

async function openCustomerPortal() {
  if (!session.value?.customer) return

  loading.value = true
  error.value = ''

  try {
    const resp = await fetch('/api/subscriptions/create-portal-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: session.value.customer,
        returnUrl: window.location.origin + window.location.pathname,
      }),
    })

    const data = await resp.json()
    if (!resp.ok) throw new Error(data?.error || 'Erreur Billing Portal')
    if (!data?.url) throw new Error('URL Billing Portal manquante')

    window.location.href = data.url
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Erreur'
  } finally {
    loading.value = false
  }
}

function goHome() {
  window.location.href = window.location.origin + window.location.pathname
}
</script>

<template>
  <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
    <!-- Affichage du produit -->
    <div v-if="product" class="text-center mb-8 pb-6 border-b border-gray-200">
      <img 
        :src="product.image" 
        :alt="product.name" 
        class="w-full max-w-[200px] mx-auto rounded-xl mb-4"
      />
      <h2 class="text-xl font-semibold text-gray-800 mb-2">{{ product.name }}</h2>
      <p class="text-gray-600 text-sm mb-4">{{ product.description }}</p>
      <p class="text-4xl font-bold text-primary-500">{{ product.displayPrice }} €</p>
    </div>

    <!-- État: Succès -->
    <div v-if="paymentStatus === 'succeeded'" class="text-center py-8">
      <div class="text-6xl mb-6">✅</div>
      <h2 class="text-2xl font-bold text-green-600 mb-4">Paiement réussi !</h2>
      <p class="text-gray-600 mb-6">Merci pour votre achat. Vous allez recevoir un email de confirmation.</p>
      <button 
        @click="resetPayment" 
        class="w-full py-3 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-lg transition-colors"
      >
        Nouveau paiement
      </button>
    </div>

    <!-- Formulaire de paiement -->
    <div v-else class="relative">
      <div
        class="space-y-5"
        :class="loading ? 'opacity-60 pointer-events-none select-none' : ''"
      >
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Informations de paiement</h3>
      
      <!-- Champ email -->
      <div>
        <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
        <input 
          type="email" 
          id="email" 
          v-model="email" 
          placeholder="votre@email.com"
          required
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
        />
      </div>

      <!-- Stripe Card Element -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Carte bancaire</label>
        <div 
          id="card-element" 
          class="p-4 border border-gray-300 rounded-lg bg-white"
        ></div>
        <p v-if="cardError" class="mt-2 text-sm text-red-600">{{ cardError }}</p>
      </div>

      <!-- Bouton de paiement -->
      <button 
        @click="handlePayment" 
        :disabled="processing || loading || !stripe || !product"
        class="w-full py-4 px-6 bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-semibold rounded-lg transition-all transform hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
      >
        <span v-if="processing" class="flex items-center justify-center gap-2">
          <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          Traitement...
        </span>
        <span v-else>
          <template v-if="product">Payer {{ product.displayPrice }} €</template>
          <template v-else>Payer</template>
        </span>
      </button>

      <!-- Message d'erreur global -->
      <div v-if="errorMessage" class="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-center text-red-600">
        {{ errorMessage }}
      </div>

      <!-- Note de test -->
      <div class="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600 space-y-1">
        <p>🧪 <strong>Mode test</strong> - Utilisez la carte : <code class="bg-gray-200 px-2 py-0.5 rounded font-mono">4242 4242 4242 4242</code></p>
        <p>Date : n'importe quelle date future | CVC : n'importe quel code à 3 chiffres</p>
      </div>
      </div>

      <!-- Overlay chargement (laisse #card-element présent dans le DOM) -->
      <div v-if="loading" class="absolute inset-0 flex items-center justify-center">
        <div class="flex items-center gap-3 bg-white/90 border border-gray-200 rounded-lg px-4 py-3 shadow">
          <div class="w-5 h-5 border-2 border-gray-200 border-t-primary-500 rounded-full animate-spin"></div>
          <p class="text-gray-700 text-sm">Chargement...</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { loadStripe, type Stripe, type StripeElements, type StripeCardElement } from '@stripe/stripe-js'

// Types
interface Product {
  id: string
  name: string
  description: string
  price: number
  currency: string
  image: string
  displayPrice: string
}

interface PaymentIntentResponse {
  clientSecret: string
  product: Omit<Product, 'displayPrice'> & { price: number }
  error?: string
}

// État du composant
const stripe = ref<Stripe | null>(null)
const elements = ref<StripeElements | null>(null)
const cardElement = ref<StripeCardElement | null>(null)
const product = ref<Product | null>(null)
const clientSecret = ref<string>('')
const email = ref<string>('')
const loading = ref<boolean>(true)
const processing = ref<boolean>(false)
const cardError = ref<string>('')
const errorMessage = ref<string>('')
const paymentStatus = ref<string>('')

// Clé publique Stripe
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_VOTRE_CLE_PUBLIQUE'

// Initialisation au montage
onMounted(async () => {
  try {
    // Charger le produit et créer le Payment Intent
    const response = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
    
    const data: PaymentIntentResponse = await response.json()
    
    if (data.error) {
      throw new Error(data.error)
    }

    product.value = {
      ...data.product,
      displayPrice: (data.product.price / 100).toFixed(2)
    }
    clientSecret.value = data.clientSecret

    // Initialiser Stripe
    stripe.value = await loadStripe(STRIPE_PUBLISHABLE_KEY)
    
    if (!stripe.value) {
      throw new Error('Impossible de charger Stripe. Vérifiez votre clé publique.')
    }

    elements.value = stripe.value.elements({
      clientSecret: clientSecret.value,
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: '#667eea',
          borderRadius: '8px'
        }
      }
    })

    // Créer le Card Element
    cardElement.value = elements.value.create('card', {
      style: {
        base: {
          fontSize: '16px',
          color: '#424770',
          '::placeholder': {
            color: '#aab7c4',
          },
        },
        invalid: {
          color: '#9e2146',
        },
      },
    })

    await nextTick()
    cardElement.value.mount('#card-element')

    // Écouter les erreurs de la carte
    cardElement.value.on('change', (event) => {
      cardError.value = event.error ? event.error.message : ''
    })

  } catch (error) {
    console.error('Erreur initialisation:', error)
    errorMessage.value = error instanceof Error ? error.message : 'Une erreur est survenue'
  } finally {
    loading.value = false
  }
})

// Traitement du paiement
async function handlePayment(): Promise<void> {
  if (!stripe.value || !cardElement.value) return

  processing.value = true
  errorMessage.value = ''

  try {
    const { error, paymentIntent } = await stripe.value.confirmCardPayment(
      clientSecret.value,
      {
        payment_method: {
          card: cardElement.value,
          billing_details: {
            email: email.value
          }
        }
      }
    )

    if (error) {
      errorMessage.value = error.message || 'Erreur de paiement'
    } else if (paymentIntent?.status === 'succeeded') {
      paymentStatus.value = 'succeeded'
    }
  } catch (error) {
    errorMessage.value = 'Une erreur est survenue. Veuillez réessayer.'
  } finally {
    processing.value = false
  }
}

// Réinitialiser pour un nouveau paiement
async function resetPayment(): Promise<void> {
  paymentStatus.value = ''
  email.value = ''
  loading.value = true
  
  try {
    if (cardElement.value) {
      cardElement.value.unmount()
      cardElement.value = null
    }

    const response = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
    
    const data: PaymentIntentResponse = await response.json()
    clientSecret.value = data.clientSecret

    if (stripe.value) {
      elements.value = stripe.value.elements({
        clientSecret: clientSecret.value
      })

      cardElement.value = elements.value.create('card')
      await nextTick()
      cardElement.value.mount('#card-element')
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Une erreur est survenue'
  } finally {
    loading.value = false
  }
}
</script>

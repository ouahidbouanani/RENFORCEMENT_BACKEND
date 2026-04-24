<template>
  <div class="min-h-screen p-5">
    <header class="text-center mb-10">
      <h1 class="text-4xl font-bold text-white drop-shadow-lg">
        🛒 Boutique Stripe
      </h1>
    </header>
    <main class="flex justify-center items-start">
      <div class="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6">
        <SubscriptionCheckout />
        <ProductPayment />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import SubscriptionCheckout from './components/SubscriptionCheckout.vue'
import ProductPayment from './components/ProductPayment.vue'
</script>

import dotenv from 'dotenv'
import path from 'path'

// Charge toujours le .env du dossier backend, même si le process est lancé depuis un autre cwd.
dotenv.config({ path: path.resolve(__dirname, '../.env') })

function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Variable d'environnement manquante: ${name}`)
  }
  return value
}

export const config = {
  port: Number(process.env.PORT || 3000),
  stripeSecretKey: required('STRIPE_SECRET_KEY'),
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  stripePriceId: process.env.STRIPE_PRICE_ID || '',
  stripeProductId: process.env.STRIPE_PRODUCT_ID || '',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
}

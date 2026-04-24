import express, { type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import { stripe } from './stripe'
import { config } from './config'

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin: config.frontendUrl,
      credentials: true,
    })
  )

  // Webhook Stripe: body brut obligatoire.
  app.post(
    '/api/webhook',
    express.raw({ type: 'application/json' }),
    (req: Request, res: Response) => {
      if (!config.stripeWebhookSecret) {
        return res.status(400).send('STRIPE_WEBHOOK_SECRET non configuré')
      }

      const signature = req.headers['stripe-signature']
      if (!signature || Array.isArray(signature)) {
        return res.status(400).send('Header stripe-signature manquant')
      }

      let event: Stripe.Event
      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          signature,
          config.stripeWebhookSecret
        )
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Webhook error'
        return res.status(400).send(`Webhook Error: ${message}`)
      }

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session
          console.log('✅ checkout.session.completed', {
            id: session.id,
            mode: session.mode,
            customer: session.customer,
            subscription: session.subscription,
          })
          break
        }
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted': {
          const sub = event.data.object as Stripe.Subscription
          console.log(`ℹ️ ${event.type}`, {
            id: sub.id,
            status: sub.status,
            customer: sub.customer,
            cancel_at_period_end: sub.cancel_at_period_end,
          })
          break
        }
        case 'invoice.payment_succeeded':
        case 'invoice.payment_failed': {
          const invoice = event.data.object as Stripe.Invoice
          console.log(`ℹ️ ${event.type}`, {
            id: invoice.id,
            customer: invoice.customer,
            subscription: invoice.subscription,
            status: invoice.status,
          })
          break
        }
        default:
          // Ignore
          break
      }

      res.json({ received: true })
    }
  )

  app.use(express.json())

  // -----------------------------
  // One-shot (paiement unique)
  // -----------------------------
  const PRODUCT = {
    id: 'prod_001',
    name: 'Formation Vue.js Complète',
    description: 'Accès à vie à la formation Vue.js avec tous les modules',
    price: 4900, // centimes
    currency: 'eur',
    image: 'https://via.placeholder.com/300x200?text=Formation+Vue.js',
  } as const

  app.get('/api/product', (_req, res) => {
    res.json({
      ...PRODUCT,
      displayPrice: (PRODUCT.price / 100).toFixed(2),
    })
  })

  app.post('/api/create-payment-intent', async (_req, res, next) => {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: PRODUCT.price,
        currency: PRODUCT.currency,
        metadata: {
          productId: PRODUCT.id,
          productName: PRODUCT.name,
        },
        automatic_payment_methods: { enabled: true },
      })

      res.json({
        clientSecret: paymentIntent.client_secret,
        product: PRODUCT,
      })
    } catch (err) {
      next(err)
    }
  })

  app.get('/api/payment-status/:paymentIntentId', async (req, res, next) => {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(req.params.paymentIntentId)
      res.json({
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
      })
    } catch (err) {
      next(err)
    }
  })

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      stripe: {
        hasPriceId: Boolean(config.stripePriceId),
        hasProductId: Boolean(config.stripeProductId),
      },
      frontendUrl: config.frontendUrl,
    })
  })

  // Abonnement: créer une session Checkout
  app.post('/api/subscriptions/create-checkout-session', async (req, res, next) => {
    try {
      const priceId = await resolveSubscriptionPriceId()
      if (!priceId) {
        return res.status(400).json({
          error:
            'STRIPE_PRICE_ID manquant. Mets STRIPE_PRICE_ID=price_... dans backend/.env, ou STRIPE_PRODUCT_ID=prod_... pour que le backend crée/trouve automatiquement le price 9,99€/mois.',
        })
      }

      const email = typeof req.body?.email === 'string' ? req.body.email : undefined

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer_email: email,
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: `${config.frontendUrl}/?success=1&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${config.frontendUrl}/?canceled=1`,
      })

      res.json({ url: session.url, id: session.id })
    } catch (err) {
      next(err)
    }
  })

  async function resolveSubscriptionPriceId(): Promise<string> {
    // 1) Cas standard: l'utilisateur fournit le price_...
    if (config.stripePriceId) return config.stripePriceId

    // 2) Alternative: on dérive (ou crée) le Price depuis un Product
    if (!config.stripeProductId) return ''

    const expectedUnitAmount = 999 // 9,99€ en centimes
    const expectedCurrency = 'eur'

    const prices = await stripe.prices.list({
      product: config.stripeProductId,
      active: true,
      limit: 100,
    })

    const existing = prices.data.find((p) =>
      p.type === 'recurring' &&
      p.currency === expectedCurrency &&
      p.unit_amount === expectedUnitAmount &&
      p.recurring?.interval === 'month'
    )

    if (existing) return existing.id

    const created = await stripe.prices.create({
      product: config.stripeProductId,
      currency: expectedCurrency,
      unit_amount: expectedUnitAmount,
      recurring: { interval: 'month' },
      nickname: 'Abonnement 9,99€/mois',
    })

    return created.id
  }

  // Récupérer une session Checkout (pour afficher le statut après retour)
  app.get('/api/subscriptions/session/:id', async (req, res, next) => {
    try {
      const session = await stripe.checkout.sessions.retrieve(req.params.id, {
        expand: ['subscription'],
      })

      res.json({
        id: session.id,
        status: session.status,
        payment_status: session.payment_status,
        customer: session.customer,
        subscription:
          typeof session.subscription === 'string'
            ? session.subscription
            : session.subscription?.id,
        subscription_status:
          typeof session.subscription === 'string'
            ? undefined
            : session.subscription?.status,
      })
    } catch (err) {
      next(err)
    }
  })

  // Billing portal (gérer / annuler)
  app.post('/api/subscriptions/create-portal-session', async (req, res, next) => {
    try {
      const customerId = typeof req.body?.customerId === 'string' ? req.body.customerId : ''
      if (!customerId) {
        return res.status(400).json({ error: 'customerId manquant' })
      }

      const returnUrl = typeof req.body?.returnUrl === 'string' ? req.body.returnUrl : config.frontendUrl

      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
      })

      res.json({ url: session.url })
    } catch (err) {
      next(err)
    }
  })

  // Error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Erreur inconnue'
    console.error('❌ API error:', err)
    res.status(500).json({ error: message })
  })

  return app
}

// Stripe types (runtime import only above)
import type Stripe from 'stripe'

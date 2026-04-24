import { createApp } from './app'
import { config } from './config'

const app = createApp()

app.listen(config.port, () => {
  console.log(`🚀 Backend prêt: http://localhost:${config.port}`)
  console.log(`🔁 Webhook endpoint: http://localhost:${config.port}/api/webhook`)
})

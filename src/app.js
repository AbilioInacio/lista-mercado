'use strict'

const path = require('node:path')
const express = require('express')
const helmet = require('helmet')

const env = require('./config/env')
const healthRoutes = require('./routes/health.routes')
const itemsRoutes = require('./routes/items.routes')
const comparisonRoutes = require('./routes/comparison.routes')
const categoriesRoutes = require('./routes/categories.routes')
const purchasesRoutes = require('./routes/purchases.routes')
const historyRoutes = require('./routes/history.routes')
const themeRoutes = require('./routes/theme.routes')
const authRoutes = require('./routes/auth.routes')
const familyRoutes = require('./routes/family.routes')
const { notFound, errorHandler } = require('./middleware/error')
const { sessionMiddleware } = require('./middleware/session')
const { loadUser } = require('./middleware/auth')
const flash = require('./middleware/flash')
const locals = require('./middleware/locals')
const csrf = require('./middleware/csrf')

const app = express()

app.disable('x-powered-by')

if (env.isProduction) {
  app.set('trust proxy', 1)
}

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        // Em dev o app é acessado por IP na LAN via HTTP; o upgrade forçado
        // quebraria CSS/JS (o navegador tentaria https). Em produção permanece.
        upgradeInsecureRequests: env.isProduction ? [] : null
      }
    }
  })
)

app.use(express.urlencoded({ extended: false }))
app.use(
  express.static(path.join(__dirname, 'public'), {
    maxAge: env.isProduction ? '1h' : 0,
    etag: true
  })
)

// Health fica antes da sessão para não criar cookie/registro a cada probe.
app.use(healthRoutes)

app.use(sessionMiddleware)
app.use(loadUser)
app.use(flash)
app.use(locals)
app.use(csrf)

app.use(itemsRoutes)
app.use(comparisonRoutes)
app.use(categoriesRoutes)
app.use(purchasesRoutes)
app.use(historyRoutes)
app.use(themeRoutes)
app.use(authRoutes)
app.use(familyRoutes)

app.use(notFound)
app.use(errorHandler)

module.exports = app

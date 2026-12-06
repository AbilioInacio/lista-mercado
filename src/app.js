'use strict'

const path = require('node:path')
const express = require('express')
const helmet = require('helmet')

const healthRoutes = require('./routes/health.routes')
const { notFound, errorHandler } = require('./middleware/error')

const app = express()

app.disable('x-powered-by')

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
        frameAncestors: ["'none'"]
      }
    }
  })
)

app.use(express.urlencoded({ extended: false }))
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }))

app.get('/', (req, res) => {
  res.render('em-breve', { title: 'Em breve' })
})

app.use(healthRoutes)

app.use(notFound)
app.use(errorHandler)

module.exports = app

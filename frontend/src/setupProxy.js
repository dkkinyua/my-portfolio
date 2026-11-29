// Dev-only: CRA's dev server doesn't run Vercel functions, so serve /api/* locally
// from the same handlers that run in production.
const { loadEnv } = require('../scripts/loadEnv')

module.exports = function (app) {
  loadEnv()
  app.get('/api/spotify', require('../api/spotify'))
}

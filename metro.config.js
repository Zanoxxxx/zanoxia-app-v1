const { getDefaultConfig } = require('expo/metro-config')
const fs = require('fs')
const http = require('http')

const config = getDefaultConfig(__dirname)

// Proxy /proxy/* → http://localhost:3000/* pour que le web preview puisse atteindre l'API
config.server = {
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      if (req.url && req.url.startsWith('/proxy/')) {
        const targetPath = req.url.slice('/proxy'.length)
        const chunks = []
        req.on('data', (c) => chunks.push(c))
        req.on('end', () => {
          const body = chunks.length ? Buffer.concat(chunks) : null
          const options = {
            hostname: 'localhost',
            port: 3000,
            path: targetPath,
            method: req.method,
            headers: {
              ...req.headers,
              host: 'localhost:3000',
              'content-length': body ? body.length : 0,
            },
          }
          const proxyReq = http.request(options, (proxyRes) => {
            res.writeHead(proxyRes.statusCode, {
              ...proxyRes.headers,
              'access-control-allow-origin': '*',
            })
            proxyRes.pipe(res)
          })
          proxyReq.on('error', (e) => {
            res.writeHead(502)
            res.end('Proxy error: ' + e.message)
          })
          if (body) proxyReq.write(body)
          proxyReq.end()
        })
      } else {
        middleware(req, res, next)
      }
    }
  },
}

// Metro sélectionne les fichiers .mjs ESM (condition "import") pour les imports statiques.
// Ces fichiers peuvent contenir `import.meta.env` (ex: zustand v4) — syntaxe invalide
// dans un script classique (non module), causant un SyntaxError silencieux sur le web.
// Solution : on intercepte toute résolution vers .mjs et on redirige vers le .js équivalent
// (même contenu ESM mais avec process.env.NODE_ENV au lieu d'import.meta).
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolution = context.resolveRequest(context, moduleName, platform)

  if (
    resolution.type === 'sourceFile' &&
    resolution.filePath.endsWith('.mjs')
  ) {
    const jsPath = resolution.filePath.slice(0, -4) + '.js'
    if (fs.existsSync(jsPath)) {
      return { type: 'sourceFile', filePath: jsPath }
    }
  }

  return resolution
}

module.exports = config

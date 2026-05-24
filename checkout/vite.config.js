import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { request as httpsRequest } from 'https'
import { readFileSync } from 'fs'
import { resolve } from 'path'

function coraProxyPlugin() {
  let cert, key
  return {
    name: 'cora-proxy',
    configureServer(server) {
      // Lê os certs aqui — depois que o ESM loader já terminou
      cert = readFileSync(resolve(import.meta.dirname, 'certs/certificate.pem'))
      key = readFileSync(resolve(import.meta.dirname, 'certs/private-key.key'))

      server.middlewares.use('/api/cora-stage', (req, res) => {
        if (req.method === 'OPTIONS') {
          res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization, Idempotency-Key',
            'Access-Control-Max-Age': '86400',
          })
          res.end()
          return
        }

        const targetPath = req.url || '/'
        const authHeader = req.headers['authorization']
        const idempotencyKey = req.headers['idempotency-key']

        const headers = { 'Host': 'api.stage.cora.com.br' }
        headers['accept'] = 'application/json'
        if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type']
        if (authHeader) headers['Authorization'] = authHeader
        if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey

        console.log(`[CORA Stage] ${req.method} ${targetPath} | Auth: ${!!authHeader}`)

        const chunks = []
        req.on('data', (chunk) => chunks.push(chunk))
        req.on('end', () => {
          const body = Buffer.concat(chunks)
          if (body.length > 0) headers['Content-Length'] = body.length

          const proxyReq = httpsRequest({
            hostname: 'api.stage.cora.com.br',
            port: 443,
            path: targetPath,
            method: req.method,
            headers,
            cert,
            key,
          }, (proxyRes) => {
            let responseBody = ''
            proxyRes.on('data', (chunk) => { responseBody += chunk })
            proxyRes.on('end', () => {
              console.log(`[CORA Stage] Resposta ${proxyRes.statusCode}:`, responseBody.slice(0, 300))
              res.writeHead(proxyRes.statusCode, {
                'Content-Type': proxyRes.headers['content-type'] || 'application/json',
                'Access-Control-Allow-Origin': '*',
              })
              res.end(responseBody)
            })
          })

          proxyReq.on('error', (err) => {
            console.error('[CORA Stage] Erro:', err.message)
            res.writeHead(502, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: err.message }))
          })

          if (body.length > 0) proxyReq.write(body)
          proxyReq.end()
        })
      })

      server.middlewares.use('/api/cora', (req, res) => {
        if (req.method === 'OPTIONS') {
          res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization, Idempotency-Key',
            'Access-Control-Max-Age': '86400',
          })
          res.end()
          return
        }

        const targetPath = req.url || '/'
        const authHeader = req.headers['authorization']
        const idempotencyKey = req.headers['idempotency-key']

        const headers = { 'Host': 'matls-clients.api.stage.cora.com.br' }
        headers['accept'] = 'application/json'
        if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type']
        if (authHeader) headers['Authorization'] = authHeader
        if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey

        console.log(`[CORA mTLS] ${req.method} ${targetPath} | Auth: ${!!authHeader}`)

        const chunks = []
        req.on('data', (chunk) => chunks.push(chunk))
        req.on('end', () => {
          const body = Buffer.concat(chunks)
          if (body.length > 0) headers['Content-Length'] = body.length

          const proxyReq = httpsRequest({
            hostname: 'matls-clients.api.stage.cora.com.br',
            port: 443,
            path: targetPath,
            method: req.method,
            headers,
            cert,
            key,
          }, (proxyRes) => {
            let responseBody = ''
            proxyRes.on('data', (chunk) => { responseBody += chunk })
            proxyRes.on('end', () => {
              console.log(`[CORA mTLS] Resposta ${proxyRes.statusCode}:`, responseBody.slice(0, 300))
              res.writeHead(proxyRes.statusCode, {
                'Content-Type': proxyRes.headers['content-type'] || 'application/json',
                'Access-Control-Allow-Origin': '*',
              })
              res.end(responseBody)
            })
          })

          proxyReq.on('error', (err) => {
            console.error('[CORA mTLS] Erro:', err.message)
            res.writeHead(502, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: err.message }))
          })

          if (body.length > 0) proxyReq.write(body)
          proxyReq.end()
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), tailwindcss(), coraProxyPlugin()],
})

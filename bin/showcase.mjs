#!/usr/bin/env node
import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { readFileSync, existsSync } from 'node:fs'
import process from 'node:process'
import react from '@vitejs/plugin-react'

async function run() {
  // Find showcase package location
  const showcaseBinPath = fileURLToPath(import.meta.url)
  const showcasePackageDir = dirname(dirname(showcaseBinPath))
  
  // Consuming app root (where showcase is being run from)
  const consumingAppRoot = process.cwd()
  
  // Paths to showcase files
  const showcaseSrcDir = join(showcasePackageDir, 'src')
  const showcaseIndexHtml = join(showcasePackageDir, 'index.html')
  
  // Check if showcase source exists
  if (!existsSync(showcaseSrcDir)) {
    console.error('Error: Showcase source files not found. Make sure showcase is properly installed.')
    process.exit(1)
  }
  
  // Read showcase's index.html and modify it
  let indexHtml = readFileSync(showcaseIndexHtml, 'utf-8')
  // Use file system path to showcase source
  const showcaseMainPath = join(showcaseSrcDir, 'main.tsx')
  // Use Vite's @fs alias for absolute file paths
  const showcaseEntry = `/@fs/${showcaseMainPath.replace(/\\/g, '/')}`
  indexHtml = indexHtml.replace('src="/src/main.tsx"', `src="${showcaseEntry}"`)
  
  const server = await createServer({
    root: consumingAppRoot, // Components discovered from consuming app
    server: { 
      port: 5173, 
      strictPort: false,
    },
    logLevel: 'info',
    plugins: [
      react(),
      {
        name: 'showcase-index-html',
        configureServer(server) {
          // Serve modified index.html
          server.middlewares.use((req, res, next) => {
            if (req.url === '/' || req.url === '/index.html') {
              res.setHeader('Content-Type', 'text/html')
              res.end(indexHtml)
              return
            }
            next()
          })
        },
      },
      {
        name: 'showcase-resolve',
        resolveId(id) {
          // Resolve showcase package imports
          if (id === showcaseEntry || id.includes('showcase/src/main.tsx')) {
            // Resolve to actual file path
            return join(showcaseSrcDir, 'main.tsx')
          }
          // Resolve showcase internal imports (./showcase/...)
          if (id.startsWith('./showcase/') || id.startsWith('../showcase/')) {
            // Let Vite resolve relative to the file doing the import
            return null
          }
          return null
        },
      },
      {
        name: 'optional-deps',
        resolveId(id) {
          // Allow vue and solid-js imports even if packages aren't installed
          if (id === 'vue' || id === 'solid-js' || id === 'solid-js/web') {
            return null
          }
        },
      },
    ],
    resolve: {
      alias: {
        // Ensure showcase can be resolved from node_modules
        'showcase': showcasePackageDir,
      },
    },
    optimizeDeps: {
      exclude: ['vue', 'solid-js', 'solid-js/web'],
    },
  })
  
  await server.listen()
  const url = server.resolvedUrls?.local?.[0] || 'http://localhost:5173'
  console.log(`Showcase running at ${url}`)
  console.log(`Discovering components from: ${consumingAppRoot}`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})



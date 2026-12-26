import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { compression } from 'vite-plugin-compression2'
import { visualizer } from 'rollup-plugin-visualizer'
import { createGatewayProxy } from './gateway-routes.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gatewayProxy = createGatewayProxy(env)

  const plugins: PluginOption[] = [
    vue(),
    vueDevTools(),
    tailwindcss(),

    // Auto import Vue APIs
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        'pinia',
        {
          '@vueuse/core': ['useDebounceFn', 'useThrottleFn', 'useLocalStorage'],
        },
      ],
      dts: 'src/auto-imports.d.ts',
      dirs: ['src/utils'],
      vueTemplate: true,
    }),

    // Auto import components
    Components({
      dirs: ['src/components'],
      dts: 'src/components.d.ts',
      include: [/\.vue$/, /\.vue\?vue/],
    }),
  ]

  // Gzip compression for production
  if (mode === 'production') {
    plugins.push(
      compression({
        include: /\.(js|css|html|svg|json)$/,
        exclude: [/\.(br)$/, /\.(gz)$/],
      }),
    )
  }

  // Bundle analyzer (only when ANALYZE env is set)
  if (process.env.ANALYZE) {
    plugins.push(
      visualizer({
        open: true,
        filename: 'dist/stats.html',
        gzipSize: true,
        brotliSize: true,
      }),
    )
  }

  return {
    plugins,

    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },

    build: {
      target: 'esnext',
      sourcemap: mode !== 'production',
      rolldownOptions: {
        output: {
          // Vite 8 uses codeSplitting (Rolldown) instead of manualChunks (Rollup)
          codeSplitting: {
            groups: [
              {
                name: 'vue-vendor',
                test: /node_modules[\\/](vue|pinia|vue-router)/,
                priority: 20,
              },
              {
                name: 'echarts',
                test: /node_modules[\\/](echarts|zrender)/,
                priority: 15,
              },
              {
                name: 'codemirror-core',
                test: /node_modules[\\/](@codemirror[\\/](state|view|commands|language|autocomplete|search|lint)([\\/]|$)|codemirror[\\/])/,
                priority: 16,
              },
              {
                name: 'codemirror-addons',
                test: /node_modules[\\/](@codemirror[\\/](lang-|theme-|merge)|@lezer)/,
                priority: 15,
              },
              {
                name: 'icons',
                test: /node_modules[\\/](@lucide|lucide)/,
                priority: 15,
              },
              {
                name: 'http',
                test: /node_modules[\\/]axios/,
                priority: 15,
              },
              {
                name: 'validation',
                test: /node_modules[\\/]zod/,
                priority: 15,
              },
              {
                name: 'vendor',
                test: /node_modules/,
                priority: 10,
              },
            ],
          },
          // Asset file naming
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
        },
      },
      chunkSizeWarningLimit: 500,
    },

    // Development server configuration
    server: {
      port: 5173,
      host: true,
      proxy: gatewayProxy,
    },

    // Preview uses the same routes as dev. In the packaged build the console
    // server (8081) implements these prefixes natively, so the browser still
    // only needs one port.
    preview: {
      port: 4173,
      host: true,
      proxy: gatewayProxy,
    },

    // Optimize dependencies
    optimizeDeps: {
      include: ['vue', 'vue-router', 'pinia', 'axios', '@lucide/vue'],
    },
  }
})

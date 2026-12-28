import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Attach a browser-like User-Agent so remote RSS hosts accept the proxy request.
 * @param {import('http-proxy').Server} proxy
 */
function withFeedHeaders(proxy) {
  proxy.on('proxyReq', (proxyReq) => {
    proxyReq.setHeader(
      'User-Agent',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 TrackerOnline/1.0',
    )
    proxyReq.setHeader('Accept', 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*')
  })
}

const feedProxy = {
  '/feeds/9to5mac': {
    target: 'https://9to5mac.com',
    changeOrigin: true,
    secure: false,
    rewrite: () => '/feed/',
    configure: withFeedHeaders,
  },
  '/feeds/macrumors': {
    target: 'https://feeds.macrumors.com',
    changeOrigin: true,
    secure: false,
    rewrite: () => '/MacRumors-Front',
    configure: withFeedHeaders,
  },
  '/feeds/appleinsider': {
    target: 'https://appleinsider.com',
    changeOrigin: true,
    secure: false,
    rewrite: () => '/rss/news/',
    configure: withFeedHeaders,
  },
  '/feeds/idb': {
    target: 'https://www.idownloadblog.com',
    changeOrigin: true,
    secure: false,
    rewrite: () => '/feed/',
    configure: withFeedHeaders,
  },
  '/feeds/apple-newsroom': {
    target: 'https://www.apple.com',
    changeOrigin: true,
    secure: false,
    rewrite: () => '/newsroom/rss-feed.rss',
    configure: withFeedHeaders,
  },
  '/feeds/apple-developer': {
    target: 'https://developer.apple.com',
    changeOrigin: true,
    secure: false,
    rewrite: () => '/news/rss/news.rss',
    configure: withFeedHeaders,
  },
  '/feeds/gnews': {
    target: 'https://news.google.com',
    changeOrigin: true,
    secure: false,
    rewrite: (path) => path.replace(/^\/feeds\/gnews/, '/rss/search'),
    configure: withFeedHeaders,
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: feedProxy,
  },
  preview: {
    proxy: feedProxy,
  },
})

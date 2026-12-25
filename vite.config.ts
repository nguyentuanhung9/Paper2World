import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Keep third-party notices with the standalone app even when copied offline.
const bundled = [
  'react', 'react-dom', 'scheduler', 'lucide-react',
  '@fontsource-variable/inter', '@fontsource/patrick-hand',
]

export default defineConfig({
  base: './',
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: 'embedded-licenses',
      apply: 'build',
      transformIndexHtml(html) {
        const notices = bundled.map(name =>
          name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'),
        )
        return html.replace('</head>', () => '<!--\n' + notices.join('\n') + '\n-->\n</head>')
      },
    },
  ],
})

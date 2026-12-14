import { describe, expect, it } from 'vitest'
import indexHtml from '../index.html?raw'
import vercel from '../vercel.json'

// La CSP de vercel.json autoriza el script de tema de index.html por su hash:
// si el script cambia y el hash no, el navegador lo bloquea en producción (en
// desarrollo no se nota).
describe('cabeceras de seguridad', () => {
  const csp =
    vercel.headers
      .flatMap((regla) => regla.headers)
      .find((h) => h.key === 'Content-Security-Policy')?.value ?? ''

  it('cada script inline de index.html tiene su hash en la CSP', async () => {
    const scripts = [
      ...indexHtml
        .replace(/\r\n/g, '\n')
        .matchAll(/<script>([\s\S]*?)<\/script>/g),
    ]
    expect(scripts.length).toBeGreaterThan(0)
    for (const [, codigo] of scripts) {
      const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(codigo),
      )
      const hash = btoa(String.fromCharCode(...new Uint8Array(digest)))
      expect(csp).toContain(`'sha256-${hash}'`)
    }
  })
})

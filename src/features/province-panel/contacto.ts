// SInCA trae los campos de contacto como texto libre: varios mails juntos
// ("a@x.ar; b@x.ar"), "Facebook: Nombre de la página" en el campo web, dos
// direcciones separadas por " | ", etc. Armar el `href` pegando el texto crudo
// dejaba links rotos (`https://Facebook: ...`, `mailto:a@x.ar / b@x.ar`).

const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Las direcciones de mail válidas del campo, en orden. Vacío si no hay
 * ninguna utilizable (quien llama muestra entonces el texto crudo, sin
 * link). */
export function correos(mail: string): string[] {
  return mail.split(/[\s,;/|]+/).filter((parte) => MAIL.test(parte))
}

// Dominio con punto y extensión de al menos dos letras, con puerto, ruta o
// query opcionales.
const DOMINIO = /^([\p{L}\p{N}_-]+\.)+\p{L}{2,}(:\d+)?([/?#]\S*)?$/u

/** URL navegable (siempre http o https) sacada del campo web, o `null` si el
 * texto no trae ninguna. */
export function enlaceWeb(web: string): string | null {
  for (const parte of web.split(/\s+/)) {
    // "htpp://" es un error de tipeo de la fuente.
    const limpia = parte.replace(/^htpp:/i, 'http:').replace(/[.,;|]+$/, '')
    const conEsquema = limpia.match(/https?:\/\/.+$/i)?.[0]
    if (conEsquema) return conEsquema
    if (DOMINIO.test(limpia)) return `https://${limpia}`
  }
  return null
}

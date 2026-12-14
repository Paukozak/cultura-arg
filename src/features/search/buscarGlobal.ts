import { departamentosResumen } from '../../data/departamentos'
import { provinciasGeo } from '../../data/provincias'
import { normalizar } from '../../utils/texto'
import { nombreMostradoPara } from '../province-panel/curaduriaDestacados'

// Las versiones normalizadas (`*Norm`) se calculan una vez al cargar, no en
// cada tecla: son ~11 mil entradas.
interface EntradaIndiceEspacio {
  id: string
  nombre: string
  categoria: string
  localidad: string | null
  provinciaId: string
  nombreNorm: string
  localidadNorm: string | null
}

interface EntradaIndiceLocalidad {
  localidad: string
  provinciaId: string
  cantidadEspacios: number
  localidadNorm: string
}

// Filas tal como las emite `process-data.mjs`: tuplas posicionales en vez de
// objetos, para no repetir los nombres de campo (id/nombre/categoria/...) en
// cada una de las ~11 mil entradas — eso solo, en JSON, pesa varios cientos
// de KB. `categoria` además va como índice a `categorias` (11 valores
// posibles) en vez del string repetido entero.
type FilaIndiceEspacio = [
  id: string,
  nombre: string,
  categoriaIdx: number,
  localidad: string | null,
  provinciaId: string,
]
type FilaIndiceLocalidad = [
  localidad: string,
  provinciaId: string,
  cantidadEspacios: number,
]
interface IndiceBusquedaJSON {
  categorias: string[]
  espacios: FilaIndiceEspacio[]
}

// `indice-busqueda.json` pesa ~1MB (uno de los campos por cada uno de los
// ~11 mil espacios del país) — importado de forma estática like antes, se
// sumaba entero al bundle principal, algo que descargar y parsear ANTES de
// poder pintar la página, para un buscador que ni siquiera se usa hasta que
// alguien le hace click. `import()` dinámico lo separa en su propio chunk,
// pedido en paralelo apenas monta el buscador (ver `precargarIndiceBusqueda`
// en GlobalSearch.tsx) en vez de bloquear la carga inicial.
let indiceEspacios: EntradaIndiceEspacio[] | null = null
let indiceLocalidades: EntradaIndiceLocalidad[] | null = null
let cargaEnCurso: Promise<void> | null = null

export function precargarIndiceBusqueda(): Promise<void> {
  if (!cargaEnCurso) {
    cargaEnCurso = Promise.all([
      import('../../data/indice-busqueda.json'),
      import('../../data/indice-localidades.json'),
    ]).then(([espaciosMod, localidadesMod]) => {
      const { categorias, espacios } =
        espaciosMod.default as unknown as IndiceBusquedaJSON
      indiceEspacios = espacios.map(
        ([id, nombre, categoriaIdx, localidad, provinciaId]) => {
          const nombreEfectivo = nombreMostradoPara(id) ?? nombre
          return {
            id,
            nombre: nombreEfectivo,
            categoria: categorias[categoriaIdx],
            localidad,
            provinciaId,
            nombreNorm: normalizar(nombreEfectivo),
            localidadNorm: localidad ? normalizar(localidad) : null,
          }
        },
      )
      const localidadesFilas =
        localidadesMod.default as unknown as FilaIndiceLocalidad[]
      indiceLocalidades = localidadesFilas.map(
        ([localidad, provinciaId, cantidadEspacios]) => ({
          localidad,
          provinciaId,
          cantidadEspacios,
          localidadNorm: normalizar(localidad),
        }),
      )
    })
    // Sin esto, un corte de red dejaba la promesa rechazada cacheada y la
    // búsqueda de espacios no volvía a funcionar hasta recargar.
    cargaEnCurso.catch(() => {
      cargaEnCurso = null
    })
  }
  return cargaEnCurso
}

const NOMBRE_PROVINCIA_POR_ID = new Map(
  provinciasGeo.features.map((f) => [f.properties.id, f.properties.nombre]),
)

// Alias cortos que la gente realmente escribe y que no son substring del
// nombre oficial de la provincia (p. ej. "CABA" no aparece en "Ciudad
// Autónoma de Buenos Aires").
const ALIAS_PROVINCIA: Record<string, string[]> = {
  '02': ['caba', 'capital federal'],
}

export type ResultadoBusqueda =
  | { tipo: 'provincia'; id: string; nombre: string }
  | {
      tipo: 'departamento'
      id: string
      nombre: string
      provinciaId: string
      provinciaNombre: string
      totalEspacios: number
    }
  | {
      tipo: 'localidad'
      nombre: string
      provinciaId: string
      provinciaNombre: string
      cantidadEspacios: number
    }
  | {
      tipo: 'espacio'
      id: string
      nombre: string
      provinciaId: string
      categoria: string
      localidad: string | null
    }

const MAX_PROVINCIAS = 4
const MAX_DEPARTAMENTOS = 5
const MAX_LOCALIDADES = 5
const MAX_ESPACIOS = 8

/** 2 = coincidencia exacta, 1 = contiene, 0 = nada. `norm` ya viene
 * normalizado. */
function coincidencia(norm: string, q: string): 0 | 1 | 2 {
  if (norm === q) return 2
  return norm.includes(q) ? 1 : 0
}

const PROVINCIAS_BUSCABLES = provinciasGeo.features.map((f) => {
  const { id, nombre, nombreCompleto } = f.properties
  return {
    id,
    nombre,
    nombreNorm: normalizar(nombre),
    nombreCompletoNorm: normalizar(nombreCompleto),
    aliasNorm: (ALIAS_PROVINCIA[id] ?? []).map(normalizar),
  }
})

const DEPARTAMENTOS_BUSCABLES = departamentosResumen.map((d) => ({
  ...d,
  nombreNorm: normalizar(d.nombre),
}))

function porRelevancia(
  a: [ResultadoBusqueda, number],
  b: [ResultadoBusqueda, number],
) {
  return b[1] - a[1] || a[0].nombre.localeCompare(b[0].nombre, 'es')
}

export function buscarGlobal(query: string): ResultadoBusqueda[] {
  const q = normalizar(query.trim())
  if (!q || q.length < 2) return []

  const provincias: [ResultadoBusqueda, number][] = []
  for (const p of PROVINCIAS_BUSCABLES) {
    const { id, nombre } = p
    const rank = Math.max(
      coincidencia(p.nombreNorm, q),
      coincidencia(p.nombreCompletoNorm, q),
      ...p.aliasNorm.map((a) => (a.includes(q) ? 2 : 0)),
    )
    if (rank > 0) provincias.push([{ tipo: 'provincia', id, nombre }, rank])
  }
  provincias.sort(porRelevancia)

  // `departamentosResumen` ya está cargado eager (lo usa el choropleth de
  // NationalMap.tsx antes de zoomear a ninguna provincia), a diferencia de
  // los índices de localidad/espacio de abajo: no hace falta esperar
  // `precargarIndiceBusqueda` para que aparezcan resultados.
  const departamentos: [ResultadoBusqueda, number][] = []
  for (const d of DEPARTAMENTOS_BUSCABLES) {
    const rank = coincidencia(d.nombreNorm, q)
    if (rank > 0) {
      departamentos.push([
        {
          tipo: 'departamento',
          id: d.id,
          nombre: d.nombre,
          provinciaId: d.provinciaId,
          provinciaNombre: NOMBRE_PROVINCIA_POR_ID.get(d.provinciaId) ?? '',
          totalEspacios: d.totalEspacios,
        },
        rank,
      ])
    }
  }
  departamentos.sort(porRelevancia)

  const localidades: [ResultadoBusqueda, number][] = []
  for (const l of indiceLocalidades ?? []) {
    const rank = coincidencia(l.localidadNorm, q)
    if (rank > 0) {
      localidades.push([
        {
          tipo: 'localidad',
          nombre: l.localidad,
          provinciaId: l.provinciaId,
          provinciaNombre: NOMBRE_PROVINCIA_POR_ID.get(l.provinciaId) ?? '',
          cantidadEspacios: l.cantidadEspacios,
        },
        rank,
      ])
    }
  }
  localidades.sort(porRelevancia)

  const espacios: [ResultadoBusqueda, number][] = []
  for (const e of indiceEspacios ?? []) {
    const rank = Math.max(
      coincidencia(e.nombreNorm, q),
      e.localidadNorm ? coincidencia(e.localidadNorm, q) : 0,
    )
    if (rank > 0) {
      espacios.push([
        {
          tipo: 'espacio',
          id: e.id,
          nombre: e.nombre,
          provinciaId: e.provinciaId,
          categoria: e.categoria,
          localidad: e.localidad,
        },
        rank,
      ])
    }
  }
  // Recorrer las ~11k entradas del índice es barato (comparaciones de
  // strings cortos), así que se ordena por relevancia sobre todos los
  // matches en vez de cortar temprano — cortar antes de ordenar podría
  // descartar una coincidencia exacta que aparece más tarde en el archivo
  // a favor de coincidencias parciales que aparecen antes.
  espacios.sort(porRelevancia)

  return [
    ...provincias.slice(0, MAX_PROVINCIAS).map(([r]) => r),
    ...departamentos.slice(0, MAX_DEPARTAMENTOS).map(([r]) => r),
    ...localidades.slice(0, MAX_LOCALIDADES).map(([r]) => r),
    ...espacios.slice(0, MAX_ESPACIOS).map(([r]) => r),
  ]
}

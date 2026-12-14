import { geoMercator, geoPath } from 'd3-geo'
import { ChevronDown } from 'lucide-react'
import { useMemo, type ComponentType, type ReactNode } from 'react'
import { provinciasGeo } from '../../data/provincias'
import {
  buildColorScales,
  colorForFeature,
  pasosActivos,
  SIN_DATOS_COLOR,
} from '../map/colorScales'
import { SiluetaProvincia } from '../province-panel/SiluetaProvincia'

/** Piezas visuales que comparten "¿Cómo se usa?" y "¿Cómo se hizo?". */

export type Icono = ComponentType<{
  className?: string
  'aria-hidden'?: boolean
}>

/** Texto largo que queda a un clic, para quien quiera el detalle. */
export function Detalle({
  titulo = 'Ver el detalle',
  children,
}: {
  titulo?: string
  children: ReactNode
}) {
  return (
    <details className="group">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-xs font-medium text-accent hover:underline [&::-webkit-details-marker]:hidden">
        {titulo}
        <ChevronDown
          aria-hidden="true"
          className="h-3.5 w-3.5 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="mt-2 flex flex-col gap-2 border-l-2 border-neutral-800 pl-3 text-xs leading-relaxed text-neutral-400">
        {children}
      </div>
    </details>
  )
}

/** Recuadro que enmarca un dibujo de la interfaz, para que no se confunda con
 * un control que se pueda tocar. */
export function Dibujo({ children }: { children: ReactNode }) {
  return (
    <div className="pointer-events-none flex select-none flex-col gap-3 rounded-xl bg-neutral-900 p-3">
      {children}
    </div>
  )
}

export function Chip({
  icono: Icon,
  children,
}: {
  icono?: Icono
  children: ReactNode
}) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-neutral-700 bg-neutral-950 px-2.5 py-1 text-xs text-neutral-300">
      {Icon && <Icon className="h-3.5 w-3.5 text-accent" aria-hidden={true} />}
      {children}
    </span>
  )
}

export function RampaColores({ conSinDatos = false }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
      <span>Menos</span>
      <span className="flex gap-0.5">
        {pasosActivos().map((color) => (
          <span
            key={color}
            className="h-3 w-7 rounded-sm ring-1 ring-inset ring-black/10"
            style={{ backgroundColor: color }}
          />
        ))}
      </span>
      <span>Más</span>
      {conSinDatos && (
        <span className="ml-auto flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-sm"
            style={{ backgroundColor: SIN_DATOS_COLOR }}
          />
          Sin datos
        </span>
      )}
    </div>
  )
}

export function Barra({
  etiqueta,
  valor,
  porcentaje,
}: {
  etiqueta: string
  valor: string
  porcentaje: number
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-neutral-300">{etiqueta}</span>
        <span className="shrink-0 font-mono text-neutral-100">{valor}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-neutral-800">
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${Math.max(porcentaje, 1)}%` }}
        />
      </div>
    </div>
  )
}

const ID_EJEMPLO = '14' // Córdoba

/** El mapa del país con una provincia marcada y, al lado, esa provincia ya
 * ampliada. Se dibuja con la misma geometría y los mismos colores que la app. */
export function MapaAProvincia() {
  const { provincias, colorEjemplo, nombreEjemplo } = useMemo(() => {
    const escalas = buildColorScales(provinciasGeo.features)
    const path = geoPath(geoMercator().fitSize([100, 190], provinciasGeo))
    const dibujadas = provinciasGeo.features.map((f) => ({
      id: f.properties.id,
      nombre: f.properties.nombre,
      d: path(f) ?? '',
      color: colorForFeature(f.properties, 'densidad', escalas),
    }))
    const ejemplo = dibujadas.find((p) => p.id === ID_EJEMPLO)
    return {
      // La marcada va al final para que su borde quede por encima.
      provincias: dibujadas.sort(
        (a, b) => Number(a.id === ID_EJEMPLO) - Number(b.id === ID_EJEMPLO),
      ),
      colorEjemplo: ejemplo?.color,
      nombreEjemplo: ejemplo?.nombre,
    }
  }, [])

  return (
    <div className="flex items-center justify-center gap-5">
      <svg viewBox="0 0 100 190" className="h-36" aria-hidden="true">
        {provincias.map((p) => (
          <path
            key={p.id}
            d={p.d}
            fill={p.color}
            stroke={
              p.id === ID_EJEMPLO
                ? 'var(--color-neutral-100)'
                : 'var(--color-neutral-900)'
            }
            strokeWidth={p.id === ID_EJEMPLO ? 2 : 0.5}
          />
        ))}
      </svg>
      <span className="text-2xl text-neutral-500" aria-hidden="true">
        ›
      </span>
      <div className="flex flex-col items-center gap-1">
        <SiluetaProvincia
          provinciaId={ID_EJEMPLO}
          className="h-28 w-20"
          fill={colorEjemplo}
        />
        <span className="text-xs text-neutral-400">{nombreEjemplo}</span>
      </div>
    </div>
  )
}

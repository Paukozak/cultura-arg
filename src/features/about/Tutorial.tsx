import {
  CalendarDays,
  Globe,
  HelpCircle,
  Image,
  List,
  Mail,
  Map,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useMediaQuery } from '../../utils/useMediaQuery'
import { ICONOS_POR_CATEGORIA } from '../province-panel/categoriaIcons'
import { BotonAbrirModal, ModalInfoContent } from './ModalInfo'
import { Chip, Dibujo, MapaAProvincia, RampaColores } from './visuales'

const DESTACADOS_EJEMPLO = [
  'Museos',
  'Salas de Teatro',
  'Bibliotecas Populares',
]

const DATOS_FICHA = [
  { icono: Image, nombre: 'Foto' },
  { icono: CalendarDays, nombre: 'Año' },
  { icono: ShieldCheck, nombre: 'Gestión' },
  { icono: MapPin, nombre: 'Dirección' },
  { icono: Phone, nombre: 'Teléfono' },
  { icono: Mail, nombre: 'Mail' },
  { icono: Globe, nombre: 'Web' },
  { icono: Map, nombre: 'Mapa' },
]

function Paso({
  numero,
  titulo,
  children,
}: {
  numero: number
  titulo: string
  children: ReactNode
}) {
  return (
    <li className="group flex gap-3">
      <div className="flex flex-col items-center">
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-sm font-semibold text-neutral-950"
        >
          {numero}
        </span>
        <span className="w-px flex-1 bg-neutral-800 group-last:hidden" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 pb-7 group-last:pb-0">
        <h3 className="text-base font-semibold leading-7 text-neutral-100">
          {titulo}
        </h3>
        {children}
      </div>
    </li>
  )
}

/** Un control de la app dibujado a la izquierda y qué hace a la derecha. */
function Referencia({
  control,
  children,
}: {
  control: ReactNode
  children: ReactNode
}) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] items-center gap-3">
      <div className="flex justify-center">{control}</div>
      <span className="text-xs text-neutral-400">{children}</span>
    </div>
  )
}

function TutorialContent({ onCerrar }: { onCerrar: () => void }) {
  const esMobil = useMediaQuery('(max-width: 767px)')

  return (
    <ModalInfoContent
      tituloId="tutorial-titulo"
      titulo="¿Cómo se usa?"
      onCerrar={onCerrar}
    >
      <ol className="flex flex-col">
        <Paso numero={1} titulo="Elegí qué mostrar">
          <Dibujo>
            <Referencia
              control={
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-ink">
                  Densidad
                </span>
              }
            >
              Espacios cada 100.000 habitantes
            </Referencia>
            <Referencia
              control={
                <span className="rounded-full border border-neutral-700 px-3 py-1 text-xs font-medium text-neutral-300">
                  Total
                </span>
              }
            >
              Cantidad de espacios
            </Referencia>
          </Dibujo>
          <RampaColores />
        </Paso>

        <Paso
          numero={2}
          titulo={esMobil ? 'Tocá una provincia' : 'Hacé clic en una provincia'}
        >
          <Dibujo>
            <MapaAProvincia />
          </Dibujo>
          <p>
            El mapa se acerca y abre un panel.{' '}
            {esMobil
              ? 'También podés elegirla desde la escala de colores.'
              : 'También podés elegirla en la lista del costado.'}
          </p>
        </Paso>

        <Paso numero={3} titulo="Recorré el panel">
          <Dibujo>
            <Referencia
              control={
                <span className="flex gap-1.5">
                  {DESTACADOS_EJEMPLO.map((categoria) => {
                    const Icono = ICONOS_POR_CATEGORIA[categoria]
                    return (
                      <span
                        key={categoria}
                        className="flex h-10 w-9 items-center justify-center rounded-md border border-neutral-700 bg-neutral-950"
                      >
                        <Icono
                          className="h-4 w-4 text-accent"
                          aria-hidden="true"
                        />
                      </span>
                    )
                  })}
                </span>
              }
            >
              <strong className="text-neutral-200">Destacados.</strong>{' '}
              {esMobil ? 'Tocá' : 'Hacé clic en'} uno para ver su ficha.
            </Referencia>
            <Referencia
              control={
                <span className="rounded-full border border-accent bg-accent/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-accent">
                  Departamentos
                </span>
              }
            >
              Qué zonas tienen más espacios
            </Referencia>
            <Referencia
              control={
                <span className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-ink">
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  Ver todos
                </span>
              }
            >
              La lista completa de la provincia
            </Referencia>
          </Dibujo>
          {esMobil && (
            <p>
              El panel sube desde abajo. Arrastralo para agrandarlo o cerrarlo.
            </p>
          )}
        </Paso>

        <Paso numero={4} titulo="Filtrá la lista">
          <Dibujo>
            <div className="flex gap-2">
              <span className="flex flex-1 items-center gap-2 rounded-full border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-neutral-500">
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                Nombre o localidad
              </span>
              <Chip icono={SlidersHorizontal}>Filtros</Chip>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Chip>Orden alfabético o por año</Chip>
              <Chip>Localidad o comuna</Chip>
              <Chip>Categoría</Chip>
              <Chip>Público o privado</Chip>
            </div>
          </Dibujo>
        </Paso>

        <Paso numero={5} titulo="Abrí una ficha">
          <Dibujo>
            <div className="grid grid-cols-4 gap-y-3">
              {DATOS_FICHA.map(({ icono: Icono, nombre }) => (
                <span
                  key={nombre}
                  className="flex flex-col items-center gap-1 text-xs text-neutral-400"
                >
                  <Icono className="h-5 w-5 text-accent" aria-hidden="true" />
                  {nombre}
                </span>
              ))}
            </div>
          </Dibujo>
          <p>Vas a ver los datos que tenga cada lugar.</p>
        </Paso>
      </ol>

      <section className="flex flex-col gap-2">
        <h3 className="text-base font-semibold text-neutral-100">
          ¿Ya sabés qué buscás?
        </h3>
        <Dibujo>
          <span className="flex items-center gap-2 rounded-full border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs text-neutral-500">
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Provincia, departamento, localidad o espacio
          </span>
        </Dibujo>
        <p>
          {esMobil
            ? 'El buscador está arriba cuando ves el mapa del país.'
            : 'El buscador está arriba de todo.'}
        </p>
      </section>

      <p className="flex items-center gap-2 text-xs text-neutral-400">
        <Sun className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        El sol de arriba cambia entre modo claro y oscuro.
      </p>
    </ModalInfoContent>
  )
}

export function Tutorial() {
  return (
    <BotonAbrirModal icono={HelpCircle} label="¿Cómo se usa?">
      {({ onCerrar }) => <TutorialContent onCerrar={onCerrar} />}
    </BotonAbrirModal>
  )
}

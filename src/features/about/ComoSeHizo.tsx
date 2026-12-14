import { scaleQuantile, scaleQuantize } from 'd3-scale'
import {
  ArrowDown,
  Info,
  Landmark,
  MapPin,
  Shapes,
  Table2,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { provinciasGeo } from '../../data/provincias'
import { pasosActivos } from '../map/colorScales'
import { ICONOS_POR_CATEGORIA } from '../province-panel/categoriaIcons'
import { BotonAbrirModal, ModalInfoContent, Seccion } from './ModalInfo'
import { SugerenciasInline } from './SugerenciasInline'
import { Barra, Chip, Detalle, RampaColores, type Icono } from './visuales'

// Cifras de docs/data-quality-report.md y de los comentarios de
// scripts/process-data.mjs (generado 2026-09-24, ver ahí el desglose por
// categoría) — se hardcodean acá porque son un hecho puntual sobre el corte
// de datos usado, no algo que la app recalcule en runtime.
const TOTAL_ESPACIOS = 11234
const PCT_SIN_ANIO = 58.4
const PCT_SIN_LOCALIDAD = 0.8
const APROX_FUERA_DE_PROVINCIA = 200
const CABA_CON_COMUNA = 2625
const CABA_TOTAL = 2653
const FECHA_CORTE = '12 de septiembre de 2026'

const FUENTES = [
  {
    nombre: 'SInCA',
    aporta: 'Los espacios culturales',
    de: 'Ministerio de Cultura',
    href: 'https://datos.cultura.gob.ar/',
    icono: Landmark,
  },
  {
    nombre: 'Georef',
    aporta: 'Los contornos del mapa',
    de: 'API Georef Argentina',
    href: 'https://datosgobar.github.io/georef-ar-api/',
    icono: Shapes,
  },
  {
    nombre: 'INDEC',
    aporta: 'La población',
    de: 'Censo 2022',
    href: 'https://censo.gob.ar/',
    icono: Users,
  },
]

const CAMBIOS = [
  { numero: '0', texto: 'registros borrados' },
  { numero: '2', texto: 'registros corregidos a mano' },
  { numero: '114', texto: 'códigos de departamento actualizados' },
  { numero: '12', texto: 'direcciones o nombres corregidos' },
  { numero: '2', texto: 'destacados con otro nombre' },
]

function formatNumero(n: number) {
  return n.toLocaleString('es-AR', { maximumFractionDigits: 1 })
}

function Cifra({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-neutral-900 px-2 py-3 text-center">
      <span className="font-mono text-2xl text-neutral-100">{valor}</span>
      <span className="text-xs leading-snug text-neutral-400">{etiqueta}</span>
    </div>
  )
}

function Flecha() {
  return (
    <ArrowDown
      className="mx-auto h-4 w-4 text-neutral-500"
      aria-hidden="true"
    />
  )
}

function Etapa({
  icono: Icon,
  titulo,
  children,
}: {
  icono: Icono
  titulo: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-neutral-800 p-3">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden={true} />
        <h4 className="font-semibold text-neutral-100">{titulo}</h4>
      </div>
      {children}
    </div>
  )
}

/** Cuántas provincias caen en cada color según cómo se corten los escalones.
 * Muestra por qué se usan cuantiles. */
function ProvinciasPorColor({
  titulo,
  cantidades,
}: {
  titulo: string
  cantidades: number[]
}) {
  const maximo = Math.max(...cantidades)
  return (
    <figure className="flex flex-col gap-2 rounded-xl bg-neutral-900 p-3">
      <figcaption className="text-xs font-medium text-neutral-200">
        {titulo}
      </figcaption>
      <div className="flex h-20 items-end gap-0.5">
        {pasosActivos().map((color, i) => (
          <div
            key={color}
            className="flex h-full flex-1 flex-col items-center justify-end gap-1"
          >
            <span className="font-mono text-[10px] text-neutral-400">
              {cantidades[i]}
            </span>
            <span
              className="w-full rounded-t ring-1 ring-inset ring-black/15"
              style={{
                height: `${(cantidades[i] / maximo) * 75}%`,
                backgroundColor: color,
              }}
            />
          </div>
        ))}
      </div>
    </figure>
  )
}

function contarPorEscalon(valores: number[], escalon: (v: number) => number) {
  const cantidades = [0, 0, 0, 0, 0]
  for (const valor of valores) cantidades[escalon(valor)]++
  return cantidades
}

function ComparacionDeEscalas() {
  const totales = provinciasGeo.features.map((f) => f.properties.totalEspacios)
  const escalones = [0, 1, 2, 3, 4]
  const iguales = scaleQuantize<number>()
    .domain([Math.min(...totales), Math.max(...totales)])
    .range(escalones)
  const cuantiles = scaleQuantile<number>().domain(totales).range(escalones)

  return (
    <>
      <p>Cuántas provincias caen en cada color, mirando el total.</p>
      <div className="grid grid-cols-2 gap-2">
        <ProvinciasPorColor
          titulo="Cortando en partes iguales"
          cantidades={contarPorEscalon(totales, iguales)}
        />
        <ProvinciasPorColor
          titulo="Como está en el mapa"
          cantidades={contarPorEscalon(totales, cuantiles)}
        />
      </div>
    </>
  )
}

function ComoSeHizoContent({ onCerrar }: { onCerrar: () => void }) {
  return (
    <ModalInfoContent
      tituloId="como-se-hizo-titulo"
      titulo="¿Cómo se hizo?"
      onCerrar={onCerrar}
    >
      <SugerenciasInline />

      <Seccion titulo="La cultura del país en un mapa">
        <div className="grid grid-cols-3 gap-2">
          <Cifra
            valor={formatNumero(TOTAL_ESPACIOS)}
            etiqueta="espacios culturales"
          />
          <Cifra valor="11" etiqueta="tipos de espacio" />
          <Cifra valor="24" etiqueta="provincias, contando CABA" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(ICONOS_POR_CATEGORIA).map(([categoria, Icon]) => (
            <Chip key={categoria} icono={Icon}>
              {categoria}
            </Chip>
          ))}
        </div>
        <p className="text-xs text-neutral-500">
          Hecho por{' '}
          <a
            href="https://www.linkedin.com/in/paula-kozak/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-accent hover:underline"
          >
            Pau Kozak
          </a>{' '}
          para el Concurso Nacional de Visualización de Datos 2026 "Contar con
          Datos", de la Secretaría de Innovación, Ciencia y Tecnología de la
          Nación y la Universidad de San Andrés.
        </p>
      </Seccion>

      <Seccion titulo="De las planillas al mapa">
        <div className="grid grid-cols-3 gap-2">
          {FUENTES.map(({ nombre, aporta, de, href, icono: Icon }) => (
            <a
              key={nombre}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center gap-1 rounded-xl border border-neutral-800 px-2 py-3 text-center transition-colors hover:border-accent"
            >
              <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
              <span className="font-semibold text-accent">{nombre}</span>
              <span className="text-xs leading-snug text-neutral-200">
                {aporta}
              </span>
              <span className="text-[11px] leading-snug text-neutral-500">
                {de}
              </span>
            </a>
          ))}
        </div>
        <Flecha />
        <Etapa icono={Table2} titulo="Unificar">
          <p>11 planillas con formatos distintos pasaron a tener uno solo.</p>
        </Etapa>
        <Flecha />
        <Etapa icono={MapPin} titulo="Limpiar y ubicar">
          <p>Se usa el dato más confiable. Ante la duda, queda vacío.</p>
          <Barra
            etiqueta="Espacios de CABA con su comuna"
            valor={`${CABA_CON_COMUNA} de ${CABA_TOTAL}`}
            porcentaje={(CABA_CON_COMUNA / CABA_TOTAL) * 100}
          />
          <Detalle titulo="Ver las reglas de limpieza">
            <p>
              La provincia sale del código numérico de localidad, porque la
              columna escrita con palabras tiene más errores de tipeo.
            </p>
            <p>"s/d" y otras marcas de "sin dato" cuentan como campo vacío.</p>
            <p>
              Si una localidad aparece escrita de varias formas, queda la mejor
              escrita, aunque no sea la más repetida.
            </p>
            <p>
              Un campo vacío solo se completa si otro dato confiable del mismo
              registro o de un vecino muy cercano lo resuelve sin dudas.
            </p>
            <p>
              Algunos errores sueltos se corrigieron a mano, comprobando con
              otras columnas del mismo registro.
            </p>
            <p>
              El departamento sale de los primeros 5 dígitos del código de
              localidad (2 de provincia y 3 de departamento). En CABA la fuente
              no distingue comunas, así que se calcula según en cuál de las 15
              caen las coordenadas. Los {CABA_TOTAL - CABA_CON_COMUNA} espacios
              sin coordenadas confiables quedan sin comuna.
            </p>
          </Detalle>
        </Etapa>
        <p className="text-xs text-neutral-500">
          Los datos de SInCA son del {FECHA_CORTE} y no se actualizan solos.
        </p>
      </Seccion>

      <Seccion titulo="Qué se cambió de la base original">
        <ul className="flex flex-col divide-y divide-neutral-800">
          {CAMBIOS.map(({ numero, texto }) => (
            <li key={texto} className="flex items-baseline gap-3 py-1.5">
              <span className="w-12 shrink-0 text-right font-mono text-lg text-accent">
                {numero}
              </span>
              <span>{texto}</span>
            </li>
          ))}
        </ul>
        <Detalle titulo="Ver cada cambio">
          <p>
            Son todos los cambios propios sobre los datos de SInCA
            (datos.cultura.gob.ar). Las 11 planillas suman{' '}
            {formatNumero(TOTAL_ESPACIOS)} filas y la app muestra las mismas.
          </p>
          <p>
            Los 2 corregidos a mano son un registro que figuraba en CABA pero es
            de General San Martín, Buenos Aires, y una biblioteca de Olavarría
            sin localidad que se completó con sus coordenadas.
          </p>
          <p>
            Los 114 códigos viejos son 102 de Tierra del Fuego, anteriores a la
            creación de Tolhuin en 2017, y 12 de Chascomús.
          </p>
          <p>El año 0 de algunas salas de teatro cuenta como dato faltante.</p>
          <p>
            Los 12 registros se corrigieron para que el mapa de su ficha
            encuentre el lugar. En 10 la dirección estaba mal o faltaba, y en 6
            Google Maps usa otro nombre. Hay 4 en los dos grupos.
          </p>
          <p>
            En 2 destacados la autora eligió un nombre distinto al de la fuente.
          </p>
        </Detalle>
      </Seccion>

      <Seccion titulo="Cómo leer los colores">
        <RampaColores conSinDatos />
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-neutral-800 p-3">
            <h4 className="font-semibold text-neutral-100">Total</h4>
            <p className="text-xs text-neutral-400">
              Cuántos espacios hay en cada lugar
            </p>
          </div>
          <div className="rounded-xl border border-neutral-800 p-3">
            <h4 className="font-semibold text-neutral-100">Densidad</h4>
            <p className="text-xs text-neutral-400">
              Espacios cada 100.000 habitantes, para comparar chicas con grandes
            </p>
          </div>
        </div>
        <ComparacionDeEscalas />
        <Detalle titulo="Por qué este mapa y estos colores">
          <p>
            Un mapa coroplético pinta cada provincia según su valor y permite
            compararlas rápido. Total y densidad responden preguntas distintas,
            por eso no se mezclan en un solo número.
          </p>
          <p>
            Los escalones son cuantiles. CABA y Buenos Aires tienen miles de
            espacios y el resto decenas o cientos, así que con partes iguales
            casi todo quedaba del mismo color.
          </p>
          <p>
            La paleta es "Blues" de ColorBrewer, legible con protanopia,
            deuteranopia y tritanopia. El gris evita confundir "sin datos" con
            "poco".
          </p>
          <p>
            Los departamentos usan la misma paleta, calculada con los de todo el
            país. Un color significa lo mismo en cualquier provincia.
          </p>
        </Detalle>
      </Seccion>

      <Seccion titulo="Qué datos faltan o fallan">
        <Barra
          etiqueta="Sin año de inauguración"
          valor={`${formatNumero(PCT_SIN_ANIO)}%`}
          porcentaje={PCT_SIN_ANIO}
        />
        <Barra
          etiqueta="Coordenadas fuera de su provincia"
          valor={`cerca de ${APROX_FUERA_DE_PROVINCIA}`}
          porcentaje={(APROX_FUERA_DE_PROVINCIA / TOTAL_ESPACIOS) * 100}
        />
        <Barra
          etiqueta="Sin localidad"
          valor={`${formatNumero(PCT_SIN_LOCALIDAD)}%`}
          porcentaje={PCT_SIN_LOCALIDAD}
        />
        <Detalle>
          <p>
            Bibliotecas especializadas, cines, galerías de arte y librerías no
            tienen el campo del año en la fuente.
          </p>
          <p>
            También hay huecos en web, mail, teléfono, gestión, subcategoría y
            departamento, distintos según la categoría.
          </p>
          <p>
            Cerca de 130 de las coordenadas mal ubicadas son de Buenos Aires,
            sobre todo librerías. Varias se repiten en localidades distintas y
            parecen un valor de relleno. No se corrigieron ni se borraron porque
            falta la dirección real.
          </p>
          <p>
            Los conteos y la densidad no cambian, porque salen del código de
            localidad. Puede fallar el mapa de una ficha, que usa las
            coordenadas cuando no hay dirección.
          </p>
        </Detalle>
      </Seccion>

      <Seccion titulo="Los destacados">
        <p>
          Fueron elegidos a mano, provincia por provincia, sin criterios
          automáticos. No son un ranking, buscan mostrar variedad de categorías
          y lugares.
        </p>
      </Seccion>
    </ModalInfoContent>
  )
}

export function ComoSeHizo() {
  return (
    <BotonAbrirModal icono={Info} label="¿Cómo se hizo?">
      {({ onCerrar }) => <ComoSeHizoContent onCerrar={onCerrar} />}
    </BotonAbrirModal>
  )
}

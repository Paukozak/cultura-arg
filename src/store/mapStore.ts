import { create } from 'zustand'

export type Capa = 'densidad' | 'total'

interface MapState {
  capaActiva: Capa
  setCapaActiva: (capa: Capa) => void
  provinciaSeleccionada: string | null
  seleccionarProvincia: (provinciaId: string | null) => void
  /** Provincia resaltada en el mapa desde FUERA de él: hoy, pasar el mouse
   * (o el foco de teclado) por su fila del ranking en el panel de información.
   * NationalMap la dibuja como si el cursor estuviera sobre ella. */
  provinciaResaltada: string | null
  resaltarProvincia: (provinciaId: string | null) => void
  /** Departamento resaltado en el choropleth desde FUERA de él: pasar el
   * mouse (o el foco de teclado) por su fila en la lista de departamentos del
   * panel de provincia (ver DepartamentosLista.tsx). DepartamentosChoropleth
   * la dibuja como si el cursor estuviera sobre ella — mismo patrón que
   * `provinciaResaltada`/`resaltarProvincia` para las provincias. */
  departamentoResaltado: string | null
  resaltarDepartamento: (departamentoId: string | null) => void
  vistaCompleta: boolean
  setVistaCompleta: (valor: boolean) => void
  /** Espacio a preseleccionar la próxima vez que se abra la vista completa
   * (p. ej. al hacer clic en la foto o el título de un destacado). */
  espacioFocoId: string | null
  abrirVistaCompleta: (espacioId?: string | null) => void
  /** Localidad por la que arranca filtrada la vista completa (buscador
   * global). Se limpia sola: `abrirVistaCompleta`,
   * `abrirVistaCompletaPorLocalidad` y `abrirVistaCompletaPorDepartamento`
   * se pisan mutuamente el foco del otro, así no queda un filtro de una
   * búsqueda anterior colgado en una apertura sin relación (p. ej. "ver
   * todos los espacios" del panel). */
  localidadFocoId: string | null
  abrirVistaCompletaPorLocalidad: (localidad: string) => void
  /** Departamento/partido por el que arranca filtrada la vista completa (clic
   * en una ficha del choropleth por departamento, o en la lista de
   * departamentos — ver `DepartamentosChoropleth`/`DepartamentosLista`).
   * `ProvinceFullView` arranca con el agrupador en modo 'departamento' y
   * este id tildado directo (mismo id que compara `filtrarEspacios` vía
   * `departamentosActivos`). */
  departamentoFocoId: string | null
  abrirVistaCompletaPorDepartamento: (departamentoId: string) => void
  /** Cambia cada vez que hay que volver a hacer la animación de entrada del
   * mapa (las provincias "brotan"): NationalMap lo usa de `key` de ese
   * grupo. Hoy lo pide la bienvenida de mobile al cerrarse — la animación
   * de la carga inicial ocurre detrás de esa pantalla y nadie la vería. */
  entradaMapa: number
  reiniciarEntradaMapa: () => void
  /** Alto real del header en px, medido por el propio `Header` con
   * `ResizeObserver`. En desktop son siempre 64px, pero en mobile pasa a
   * dos filas (título+botones arriba, buscador abajo) y mide más — el
   * centrado vertical del zoom en NationalMap.tsx depende de este valor en
   * vez de una constante fija para no descentrarse en esa combinación. */
  headerHeight: number
  setHeaderHeight: (px: number) => void
  /** Tema visual actual — lo aplica de entrada el script bloqueante de
   * index.html (evita el flash del tema equivocado) escribiendo
   * `document.documentElement.dataset.theme`; esto solo lee ese valor para
   * que el resto de la app (p. ej. la sombra del mapa en NationalMap.tsx,
   * pensada para fondo oscuro) pueda reaccionar sin tener que leer el DOM
   * directamente. `ThemeToggle` es quien lo cambia. */
  tema: 'dark' | 'light'
  toggleTema: () => void
  /** La URL con la que se cargó la página no corresponde a nada navegable
   * (ni "/" ni `/provincia/:slug` con un slug real) — la restauración de
   * estado en useHistorialPaneles.ts la marca así en vez de dejar el mapa
   * nacional de fondo con una URL que no le corresponde. App.tsx la lee
   * para reemplazar toda la pantalla por NotFoundPage. */
  paginaNoEncontrada: boolean
  setPaginaNoEncontrada: (valor: boolean) => void
  /** Rectángulo en pantalla (coordenadas de viewport) del <path> de la
   * provincia seleccionada en el mapa nacional, una vez asentado el zoom —
   * lo mide NationalMap (ver el efecto junto a `zoomAsentado` ahí) y lo usa
   * SiluetaViajera como punto de partida real de la transición "shared
   * element" hacia la vista completa. `id` identifica a qué provincia
   * corresponde, para no usar un rect viejo de otra provincia mientras el
   * nuevo todavía no se midió. */
  origenSiluetaRect: {
    id: string
    left: number
    top: number
    width: number
    height: number
  } | null
  setOrigenSiluetaRect: (rect: MapState['origenSiluetaRect']) => void
  /** En mobile, la hoja del panel está expandida y tapa casi todo el mapa: la
   * provincia (origen de la silueta viajera) no se ve. Lo publica
   * ProvincePanelShell (el estado de la hoja es local de ahí) y lo leen
   * SiluetaViajera y FondoVista para abrir la vista completa con un fundido
   * simple en vez de un viaje que arranca en un punto invisible. */
  hojaTapaOrigen: boolean
  setHojaTapaOrigen: (valor: boolean) => void
  /** Si el "Dato curioso" se muestra desplegado. Vive acá y no en la tarjeta
   * para que, una vez plegado, siga así al pasar a otra provincia. Dura lo
   * que dura la visita: al recargar vuelve a arrancar desplegado. */
  datoCuriosoAbierto: boolean
  alternarDatoCurioso: () => void
}

const TEMA_KEY = 'cca-tema'

function temaInicial(): 'dark' | 'light' {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export const useMapStore = create<MapState>((set) => ({
  capaActiva: 'densidad',
  setCapaActiva: (capa) => set({ capaActiva: capa }),
  provinciaSeleccionada: null,
  // Elegir una provincia limpia también el resaltado: la fila del ranking que
  // la resaltaba queda tapada por el panel de la provincia (o inerte) y el
  // navegador puede no mandar nunca el "mouse salió" — sin esto el resaltado
  // se quedaría pegado y reaparecería al volver al mapa.
  seleccionarProvincia: (provinciaId) =>
    set({
      provinciaSeleccionada: provinciaId,
      vistaCompleta: false,
      provinciaResaltada: null,
      departamentoResaltado: null,
    }),
  provinciaResaltada: null,
  resaltarProvincia: (provinciaId) => set({ provinciaResaltada: provinciaId }),
  departamentoResaltado: null,
  resaltarDepartamento: (departamentoId) =>
    set({ departamentoResaltado: departamentoId }),
  vistaCompleta: false,
  setVistaCompleta: (valor) => set({ vistaCompleta: valor }),
  espacioFocoId: null,
  abrirVistaCompleta: (espacioId = null) =>
    set({
      vistaCompleta: true,
      espacioFocoId: espacioId,
      localidadFocoId: null,
      departamentoFocoId: null,
    }),
  localidadFocoId: null,
  abrirVistaCompletaPorLocalidad: (localidad) =>
    set({
      vistaCompleta: true,
      espacioFocoId: null,
      localidadFocoId: localidad,
      departamentoFocoId: null,
    }),
  departamentoFocoId: null,
  abrirVistaCompletaPorDepartamento: (departamentoId) =>
    set({
      vistaCompleta: true,
      espacioFocoId: null,
      localidadFocoId: null,
      departamentoFocoId: departamentoId,
    }),
  entradaMapa: 0,
  reiniciarEntradaMapa: () =>
    set((state) => ({ entradaMapa: state.entradaMapa + 1 })),
  headerHeight: 64,
  setHeaderHeight: (px) => set({ headerHeight: px }),
  tema: temaInicial(),
  toggleTema: () =>
    set((state) => {
      const siguiente = state.tema === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = siguiente
      try {
        localStorage.setItem(TEMA_KEY, siguiente)
      } catch {
        // Almacenamiento bloqueado: el tema cambia igual, no se recuerda.
      }
      return { tema: siguiente }
    }),
  paginaNoEncontrada: false,
  setPaginaNoEncontrada: (valor) => set({ paginaNoEncontrada: valor }),
  origenSiluetaRect: null,
  setOrigenSiluetaRect: (rect) => set({ origenSiluetaRect: rect }),
  hojaTapaOrigen: false,
  setHojaTapaOrigen: (valor) => set({ hojaTapaOrigen: valor }),
  datoCuriosoAbierto: true,
  alternarDatoCurioso: () =>
    set((state) => ({ datoCuriosoAbierto: !state.datoCuriosoAbierto })),
}))

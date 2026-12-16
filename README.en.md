<a href="https://culturaarg.vercel.app/">
  <img src="docs/readme/banner.webp" alt="CulturArg. The culture around us, 11,234 cultural spaces on a single map" width="100%">
</a>

<br>
<br>

<p align="center">
  <a href="https://culturaarg.vercel.app/"><img src="https://img.shields.io/badge/OPEN%20THE%20MAP-3b82f6?style=for-the-badge" alt="Open the map"></a>
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/ESPA%C3%91OL-141414?style=for-the-badge" alt="Español"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/ENGLISH-3b82f6?style=for-the-badge" alt="English"></a>
</p>

<p align="center">
  <a href="#features">Features</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#quantity-and-density">Quantity and density</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#data-sources">Data</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="#installation">Installation</a>
</p>

<p align="center">
  <img src="https://github.com/Paukozak/cultura-arg/actions/workflows/ci.yml/badge.svg" alt="CI status">
  <img src="https://img.shields.io/badge/React%2019-141414?style=flat-square&logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-141414?style=flat-square&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-141414?style=flat-square&logo=vite" alt="Vite">
  <img src="https://img.shields.io/badge/Tailwind%204-141414?style=flat-square&logo=tailwindcss" alt="Tailwind CSS 4">
</p>

CulturArg brings together the official data on museums, theaters, libraries, cinemas, bookstores and other cultural spaces in Argentina and crosses it with the population of each place. The result is an interactive map that lets you explore the country province by province, all the way down to the address and contact details of each space.

<p align="center">
  <img src="docs/readme/recorrido.webp" alt="Animation of the national map and the opening of the province of Córdoba" width="100%">
</p>

<img src="docs/readme/cifras.webp" alt="11,234 cultural spaces, 11 types of space, 24 provinces including CABA and 528 departments and communes" width="100%">

## Features

<table>
  <tr>
    <td width="50%" valign="top">
      <br>
      <img src="docs/readme/mapa.webp" alt="National map colored by the density of cultural spaces">
      <h3>National map</h3>
      Two layers to compare the provinces, by total count or per 100,000 inhabitants.
      <br><br>
    </td>
    <td width="50%" valign="top">
      <br>
      <img src="docs/readme/provincia.webp" alt="Chaco province card with a fun fact and the featured Casa de las Culturas">
      <h3>Province card</h3>
      A fun fact and five hand-picked places, with a photo and location.
      <br><br>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <br>
      <img src="docs/readme/departamentos.webp" alt="Map of Salta divided into departments">
      <h3>Departments</h3>
      Each province is split into its departments to see how the spaces are distributed.
      <br><br>
    </td>
    <td width="50%" valign="top">
      <br>
      <img src="docs/readme/listado.webp" alt="List of museums in Salta with filters and the space detail card">
      <h3>Full list</h3>
      Filters by locality, department, category and management, with a card for each space.
      <br><br>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <br>
      <img src="docs/readme/buscador.webp" alt="Search with results for Teatro Colón">
      <h3>Search</h3>
      Find provinces, departments, localities and spaces by name.
      <br><br>
    </td>
    <td width="50%" valign="top">
      <br>
      <img src="docs/readme/mapa-claro.webp" alt="The national map in light mode">
      <h3>Light mode</h3>
      Light and dark themes. Animations respect the system reduced-motion preference.
      <br><br>
    </td>
  </tr>
</table>

### Mobile version

<p align="center">
  <img src="docs/readme/celulares.webp" alt="Three phone screens showing the map, the Córdoba card and its list of spaces" width="90%">
</p>

The interface has its own design for phones. Each province card is presented as a sheet that slides up from the bottom.

## Quantity and density

The total number of spaces and the density per inhabitant show different maps. The province of Buenos Aires ranks second in count and second to last in density.

<img src="docs/readme/ranking.webp" alt="Ranking of provinces by number of spaces compared with the ranking per 100,000 inhabitants" width="100%">

<br>
<br>

<img src="docs/readme/categorias.webp" alt="Number of spaces by category, from 1,949 specialized libraries to 24 UNESCO World Heritage sites" width="100%">

## Featured places

<img src="docs/readme/mosaico.webp" alt="Photos of twelve cultural places from different provinces" width="100%">

<p align="center"><sub>Cueva de las Manos, Teatro Colón, Pucará de Tilcara, Talampaya, the Casa de la Independencia, the Museo Carmen Funes, the Palacio San José, the Monumento a la Bandera, Ischigualasto, the Teatro del Libertador, San Ignacio Miní and the Ushuaia Prison.</sub></p>

<details>
<summary><b>💡 Fun facts</b></summary>
<br>

| Province          | Fact                                                                          |
| ----------------- | ----------------------------------------------------------------------------- |
| Buenos Aires City | Has 349 theaters, more than any province                                      |
| Buenos Aires      | The Casa Curutchet in La Plata is the only Le Corbusier work in South America |
| Catamarca         | The town of Londres was founded in 1558                                       |
| Chubut            | In Gaiman, they still serve the tea brought by the Welsh settlers             |
| La Pampa          | It is one of the provinces with the most culture per inhabitant               |
| Santa Fe          | It has the most Casas del Bicentenario                                        |
| Tierra del Fuego  | The former Ushuaia prison is now a museum                                     |

The app includes one fact for each province.

</details>

## Data sources

| Information                        | Source                                                                         |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| Cultural spaces                    | [SInCA](https://datos.cultura.gob.ar), Argentina's Cultural Information System |
| Province and department boundaries | [API Georef Argentina](https://apis.datos.gob.ar/georef/api/)                  |
| Population                         | INDEC 2022 Census                                                              |

<img src="docs/readme/flujo.webp" alt="The SInCA, Georef and INDEC data are normalized, simplified and cross-referenced to build the map" width="100%">

### Data limitations

The data comes from official sources, with some limitations to keep in mind.

- 58% of the records do not report an opening year.
- Around 200 spaces have coordinates outside the province they declare.
- In CABA, 28 spaces have no commune assigned.
- The data cutoff is September 12, 2026, and it is not updated automatically.

The details are in the [data quality report](docs/data-quality-report.md) (in Spanish) and in the [project notes](NOTES.md).

## Technologies

| Area       | Tools                                                  |
| ---------- | ------------------------------------------------------ |
| Interface  | React 19, TypeScript, Vite and Tailwind CSS 4          |
| Map        | Plain SVG with `d3-geo` and `d3-scale`, no map library |
| State      | Zustand                                                |
| Long lists | `react-window`                                         |
| Animations | Motion and CSS transitions                             |
| Testing    | Vitest and Testing Library, with 417 tests             |

## Installation

```bash
npm install
npm run dev
```

The processed data is included in the repository, so no additional step is needed.

<details>
<summary><b>Other commands</b></summary>
<br>

```bash
npm run build
npm run test
npm run lint
npm run typecheck
```

</details>

<details>
<summary><b>Regenerating the data</b></summary>
<br>

```bash
node scripts/fetch-data.mjs
node scripts/fetch-poblacion-departamentos.mjs
node scripts/process-data.mjs
```

The first script downloads the SInCA CSVs and the Georef geometry into `data/raw`. If `datos.cultura.gob.ar` is not reachable, the CSVs must be placed there manually. The second one fetches the population by department, and the third one cross-references the information and generates the JSON files in `src/data`.

The processing also performs these tasks.

- The province and department are taken from the INDEC locality code, because the written name may contain errors.
- CABA communes are assigned from the coordinates, since SInCA does not distinguish them.
- The completeness check is recorded in `docs/data-quality-report.md`.

</details>

<details>
<summary><b>Code structure</b></summary>
<br>

```
src/
  components/         shared components
  data/               processed data and its hooks
  features/
    map/              national map, layers and legend
    province-panel/   card, highlights, list and filters
    search/           search
    about/            how to use it, how it was made and suggestions
  store/              global state
  utils/              utility hooks
scripts/              data and image pipeline
docs/                 data report and images for this README
```

</details>

---

<p align="center">
  Errors or missing places can be reported from the <b>How was it made?</b> section of the app.
</p>

<p align="center">
  <sub>Built by <a href="https://www.linkedin.com/in/paula-kozak/">Pau Kozak</a> for the Contar con Datos 2026 contest.</sub>
</p>

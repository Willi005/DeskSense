# Recomposición Visual Táctil y Matriz de Puntos — Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar la interfaz de DeskSense desde el estilo *glassmorphism* translúcido actual hacia una consola física de monitoreo IoT (Cyber-física Táctil con matrices de puntos LED y acabado mate grafito) inspirada en la arquitectura visual *DeerFlow AIoT*.

**Architecture:** Se reemplaza el sistema de superficies de vidrio por un sistema de componentes y tokens táctiles (`.tactile-card`, `.tactile-well`, `.tactile-btn`) con iluminación ambiental cálida superior. Los gráficos vectoriales continuos se sustituyen por componentes SVG reactivos basados en retículas de puntos LED discretos (`DotSparkline`, `DotRadialGauge`, `PresenceDotRadar`, `AudioWaveVisualizer`), y la navegación se transforma en un bastidor de rack industrial numerado con micro-LEDs.

**Tech Stack:** React 18, Vite 5, Tailwind CSS 3, SVG nativo, Vitest para pruebas unitarias de utilidades matemáticas de matriz de puntos, Lucide React, Electron 33.

**Spec:** [`docs/superpowers/specs/2026-09-17-rediseno-visual-tactil-dot-matrix-design.md`](file:///home/gsm/Projects/Visual_Studio_Projects/DeskSense/docs/superpowers/specs/2026-09-17-rediseno-visual-tactil-dot-matrix-design.md)

## Global Constraints

- Exclusivo modo oscuro táctil de alto contraste (el chasis es grafito oscuro `#0D0E11` con acento ámbar `#FF6E00` y emisores LED).
- Cero dependencias pesadas adicionales en runtime (los visualizadores de puntos se calculan matemáticamente y se renderizan con SVG nativo).
- Las pruebas se ejecutan con Vitest (`npm test`).
- Nomenclatura de commits en español con formato `tipo: descripción` sin menciones a herramientas de IA (`Co-Authored-By`, etc.).
- Todas las notas y cambios de arquitectura deben reflejarse en la bóveda de Obsidian en `/home/gsm/Documents/Vaults/DeskSense/` y sincronizarse en `/home/gsm/Downloads/DeskSense-contexto/boveda-obsidian/`.

---

### Task 1: Utilidades Matemáticas de Matriz de Puntos (`src/lib/dotMatrix.js`)

**Files:**
- Create: `src/lib/dotMatrix.js`
- Test: `tests/lib/dotMatrix.test.js`

**Interfaces:**
- Produces:
  - `computeSparklineMatrix(points, { cols, rows, min, max })`: Array de arrays binarios o niveles `[cols][rows]` donde 1 indica punto iluminado y 0 punto inactivo.
  - `computeRadialDots(value, { min, max, totalDots })`: Array de booleanos de longitud `totalDots` indicando qué puntos del arco están encendidos.
  - `mapDbToLevels(dbValue, maxBars, dotsPerBar)`: Array de enteros indicando la cantidad de puntos encendidos por columna para el ecualizador de audio.

- [ ] **Step 1: Escribir la prueba unitaria fallida**

```javascript
// tests/lib/dotMatrix.test.js
import { describe, it, expect } from 'vitest'
import { computeSparklineMatrix, computeRadialDots, mapDbToLevels } from '../../src/lib/dotMatrix'

describe('dotMatrix utilities', () => {
  it('calcula la matriz de puntos para una serie temporal', () => {
    const data = [10, 20, 30, 40]
    const matrix = computeSparklineMatrix(data, { cols: 4, rows: 4, min: 0, max: 40 })
    expect(matrix).toHaveLength(4)
    expect(matrix[0]).toHaveLength(4)
    // En min (0) ningún o 1 punto, en max (40) los 4 puntos encendidos
    expect(matrix[3].filter(Boolean).length).toBe(4)
    expect(matrix[0].filter(Boolean).length).toBeLessThan(4)
  })

  it('calcula los puntos encendidos para un medidor radial', () => {
    const totalDots = 10
    const dotsHalf = computeRadialDots(50, { min: 0, max: 100, totalDots })
    expect(dotsHalf.filter(Boolean).length).toBe(5)

    const dotsFull = computeRadialDots(100, { min: 0, max: 100, totalDots })
    expect(dotsFull.filter(Boolean).length).toBe(10)

    const dotsEmpty = computeRadialDots(0, { min: 0, max: 100, totalDots })
    expect(dotsEmpty.filter(Boolean).length).toBe(0)
  })

  it('mapea decibelios de ruido a columnas de ecualizador', () => {
    const bars = mapDbToLevels(60, 5, 8)
    expect(bars).toHaveLength(5)
    bars.forEach((level) => {
      expect(level).toBeGreaterThanOrEqual(0)
      expect(level).toBeLessThanOrEqual(8)
    })
  })
})
```

- [ ] **Step 2: Ejecutar la prueba para verificar que falla**

Ejecutar: `npm test tests/lib/dotMatrix.test.js`  
Resultado esperado: FAIL con error de módulo o funciones no definidas.

- [ ] **Step 3: Implementar `src/lib/dotMatrix.js`**

```javascript
// src/lib/dotMatrix.js

/**
 * Discretiza una serie de valores numéricos en una cuadrícula binaria de puntos LED.
 * @param {number[]} points - Serie temporal de valores numéricos
 * @param {object} options - { cols: 24, rows: 8, min, max }
 * @returns {boolean[][]} - Matriz [col][row], true si el punto está encendido (row 0 = inferior)
 */
export function computeSparklineMatrix(points = [], { cols = 24, rows = 8, min = null, max = null } = {}) {
  const validPoints = points.map((p) => (typeof p === 'object' && p !== null ? p.value : p)).filter((v) => v != null && !isNaN(v))

  if (validPoints.length === 0) {
    return Array.from({ length: cols }, () => Array(rows).fill(false))
  }

  const effectiveMin = min != null ? min : Math.min(...validPoints)
  const effectiveMax = max != null ? max : Math.max(...validPoints)
  const range = effectiveMax === effectiveMin ? 1 : effectiveMax - effectiveMin

  // Muestreo o extrapolación a `cols` columnas
  const columnValues = []
  if (validPoints.length <= cols) {
    // Si hay menos puntos que columnas, colocamos los puntos disponibles al final
    const pad = cols - validPoints.length
    for (let i = 0; i < pad; i++) columnValues.push(validPoints[0])
    for (let i = 0; i < validPoints.length; i++) columnValues.push(validPoints[i])
  } else {
    // Si hay más puntos, muestreamos uniformemente
    for (let c = 0; c < cols; c++) {
      const idx = Math.floor((c / (cols - 1)) * (validPoints.length - 1))
      columnValues.push(validPoints[idx])
    }
  }

  // Generar cuadrícula binaria
  return columnValues.map((val) => {
    const normalized = Math.max(0, Math.min(1, (val - effectiveMin) / range))
    const activeRows = Math.round(normalized * rows)
    const col = []
    for (let r = 0; r < rows; r++) {
      col.push(r < activeRows)
    }
    return col
  })
}

/**
 * Calcula qué puntos de un anillo circular se encuentran activos.
 * @param {number} value
 * @param {object} options - { min: 0, max: 100, totalDots: 36 }
 * @returns {boolean[]}
 */
export function computeRadialDots(value, { min = 0, max = 100, totalDots = 36 } = {}) {
  if (value == null || isNaN(value)) {
    return Array(totalDots).fill(false)
  }
  const clamped = Math.max(min, Math.min(max, value))
  const range = max === min ? 1 : max - min
  const activeCount = Math.round(((clamped - min) / range) * totalDots)
  return Array.from({ length: totalDots }, (_, i) => i < activeCount)
}

/**
 * Mapea un nivel de decibelios a niveles de ecualizador vertical.
 * @param {number} dbValue - Nivel en dB (ej. 40 - 90 dB)
 * @param {number} maxBars - Número de columnas de audio
 * @param {number} dotsPerBar - Altura máxima de puntos
 * @returns {number[]}
 */
export function mapDbToLevels(dbValue, maxBars = 5, dotsPerBar = 8) {
  if (dbValue == null || isNaN(dbValue)) {
    return Array(maxBars).fill(1)
  }
  // Normalizar entre 35 dB (silencio relativo) y 85 dB (ruido alto)
  const norm = Math.max(0, Math.min(1, (dbValue - 35) / 50))
  const baseLevel = Math.round(norm * dotsPerBar)

  // Crear pequeñas variaciones simétricas o aleatorias controladas para el efecto de ecualizador
  const multipliers = [0.7, 0.9, 1.0, 0.85, 0.65]
  return Array.from({ length: maxBars }, (_, i) => {
    const mult = multipliers[i % multipliers.length]
    return Math.max(1, Math.min(dotsPerBar, Math.round(baseLevel * mult)))
  })
}
```

- [ ] **Step 4: Ejecutar las pruebas y verificar que pasan**

Ejecutar: `npm test tests/lib/dotMatrix.test.js`  
Resultado esperado: PASS (3/3 pruebas).

- [ ] **Step 5: Commit atómico**

```bash
git add src/lib/dotMatrix.js tests/lib/dotMatrix.test.js
git commit -m "feat: utilidades matematicas para visualizacion en matriz de puntos"
```

---

### Task 2: Tokens de Estilo Táctil, Paleta de Color y Fondo Ambiental

**Files:**
- Modify: `tailwind.config.js`
- Modify: `src/index.css`
- Modify: `src/components/AppBackground.jsx`

**Interfaces:**
- Produces:
  - Clases CSS utilitarias: `.tactile-card`, `.tactile-card-hover`, `.tactile-well`, `.tactile-btn`.
  - Tokens de color en Tailwind: `surface-card`, `surface-well`, `led-accent`, `led-white`, `led-off`.
  - Fondo ambiental con haz cenital cálido en `AppBackground`.

- [ ] **Step 1: Actualizar `tailwind.config.js` con los tokens de hardware táctil**

Añadir los colores del sistema DeerFlow y ampliar sombras/radios:
```javascript
// Actualización en tailwind.config.js dentro de theme.extend
colors: {
  ambient: '#0D0E11',
  surface: {
    card: '#15161A',
    hover: '#1B1C22',
    well: '#0F1013',
  },
  led: {
    accent: '#FF6E00',
    white: '#FFFFFF',
    off: '#282A30',
  },
  status: {
    good: '#10B981',
    moderate: '#FFB300',
    bad: '#FF5252',
    severe: '#E11D48',
  }
}
```

- [ ] **Step 2: Actualizar `src/index.css` con las clases físicas táctiles**

Sustituir `.glass` por el sistema táctil mate con sombras de oclusión ambiental:
```css
/* src/index.css */
@layer components {
  .tactile-card {
    background-color: #15161A;
    border-radius: 1.65rem;
    border: 1px solid rgba(255, 255, 255, 0.05);
    box-shadow: 0 4px 8px -1px rgba(0, 0, 0, 0.6),
                0 24px 48px -12px rgba(0, 0, 0, 0.85),
                inset 0 1px 0 0 rgba(255, 255, 255, 0.07);
    position: relative;
  }

  .tactile-card-hover {
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .tactile-card-hover:hover {
    background-color: #1A1C22;
    border-color: rgba(255, 255, 255, 0.09);
    transform: translateY(-1px);
  }

  .tactile-well {
    background-color: #0F1013;
    border-radius: 1.25rem;
    border: 1px solid rgba(255, 255, 255, 0.03);
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.85);
  }

  .tactile-btn {
    background-color: #17181D;
    border-radius: 1rem;
    border: 1px solid rgba(255, 255, 255, 0.05);
    box-shadow: 0 2px 4px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06);
    transition: all 0.2s ease;
  }
  .tactile-btn:active, .tactile-btn-active {
    background-color: #0F1013;
    border-color: rgba(255, 110, 0, 0.3);
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.85);
  }
}
```

- [ ] **Step 3: Actualizar `src/components/AppBackground.jsx` con el halo cenital cálido**

Modificar el gradiente para generar el resplandor ámbar cálido difuso en la parte superior izquierda (`rgba(255, 110, 0, 0.12)`) que baña las tarjetas oscuras.

- [ ] **Step 4: Verificar la compilación del build**

Ejecutar: `npm run build`  
Resultado esperado: Build completado sin errores de sintaxis CSS/Tailwind.

- [ ] **Step 5: Commit atómico**

```bash
git add tailwind.config.js src/index.css src/components/AppBackground.jsx
git commit -m "feat: sistema de tokens y superficies tactiles con iluminacion ambiental"
```

---

### Task 3: Componentes de Visualización Dot-Matrix SVG (`DotSparkline`, `DotRadialGauge`, `PresenceDotRadar`, `AudioWaveVisualizer`)

**Files:**
- Create: `src/components/DotSparkline.jsx`
- Create: `src/components/DotRadialGauge.jsx`
- Create: `src/components/PresenceDotRadar.jsx`
- Create: `src/components/AudioWaveVisualizer.jsx`

**Interfaces:**
- Consumes: `src/lib/dotMatrix.js` (`computeSparklineMatrix`, `computeRadialDots`, `mapDbToLevels`)
- Produces: Componentes SVG puros y memorizados para representar series temporales, arcos porcentuales, radar ultrasónico y ecualizador de audio.

- [ ] **Step 1: Crear `src/components/DotSparkline.jsx`**

Implementar el componente SVG que dibuja la serie temporal como una retícula discreta de puntos LED iluminados:
- Ancho flexible, 24 columnas × 8 filas de puntos discretos.
- Puntos activos con color de acento o blanco (`#FF6E00` / `#FFFFFF`), puntos inactivos en tono apagado (`#282A30`).
- El último punto en tiempo real con un micro-halo brillante.

- [ ] **Step 2: Crear `src/components/DotRadialGauge.jsx`**

Implementar el medidor circular de puntos SVG:
- Anillo de 36 puntos LED circulares distribuidos uniformemente mediante fórmulas trigonométricas (`cos` y `sin`).
- Enciende los puntos en sentido horario proporcionalmente al valor.
- Valor numérico en el centro en tipografía monospace/matriz.

- [ ] **Step 3: Crear `src/components/PresenceDotRadar.jsx`**

Implementar el radar ultrasónico concéntrico:
- 3 anillos concéntricos de puntos LED.
- En presencia activa: animación de pulso con ondas que se iluminan progresivamente en esmeralda o ámbar y lectura digital de distancia (`XX cm`).
- En espera: retícula atenuada en modo ahorro.

- [ ] **Step 4: Crear `src/components/AudioWaveVisualizer.jsx`**

Implementar el visualizador vertical de columnas de puntos para el nivel de decibelios del KY-037.

- [ ] **Step 5: Verificar build y pruebas**

Ejecutar: `npm test && npm run build`  
Resultado esperado: PASS y build exitoso.

- [ ] **Step 6: Commit atómico**

```bash
git add src/components/DotSparkline.jsx src/components/DotRadialGauge.jsx src/components/PresenceDotRadar.jsx src/components/AudioWaveVisualizer.jsx
git commit -m "feat: componentes svg de visualizacion de datos en matriz de puntos"
```

---

### Task 4: Contenedor Base `TactileCard` y Recomposición de Tarjetas de Sensores

**Files:**
- Create: `src/components/TactileCard.jsx`
- Modify: `src/components/SensorCard.jsx`
- Modify: `src/components/PresenceCard.jsx`
- Modify: `src/components/RecommendationsCard.jsx`

**Interfaces:**
- Consumes: `TactileCard`, `DotSparkline`, `DotRadialGauge`, `PresenceDotRadar`, `AudioWaveVisualizer`
- Produces: Tarjetas de sensores y asistente IA rediseñadas con cabecera técnica numerada (`01`, `02`, etc.) y estética modular.

- [ ] **Step 1: Crear `src/components/TactileCard.jsx`**

Implementar el wrapper de tarjeta táctil:
- Props: `index` (ej: `"01"`), `title` (ej: `"CALIDAD DEL AIRE"`), `statusText` (ej: `"• LIVE"`), `statusColor`, `children`, `className`.
- Estructura:
  - Cabecera: Monospace tracking-wider, `[01 TITULO]` a la izquierda, micro-LED y status badge a la derecha.
  - Cuerpo: Contenedor `.tactile-card` con superficie mate.

- [ ] **Step 2: Rediseñar `src/components/SensorCard.jsx`**

Integrar `TactileCard` y `DotSparkline`:
- Mostrar número grande con estilo matricial y unidad técnica.
- Insertar `DotSparkline` dentro de una superficie `.tactile-well`.
- Si el sensor es `ruido`, usar `AudioWaveVisualizer`; si es `luz` o `humedad`, permitir vista con `DotRadialGauge`.

- [ ] **Step 3: Rediseñar `src/components/PresenceCard.jsx`**

Integrar `PresenceDotRadar` dentro de `TactileCard` con índice `01 PRESENCIA`, eliminando los brillos translúcidos anteriores.

- [ ] **Step 4: Rediseñar `src/components/RecommendationsCard.jsx`**

Adaptar la tarjeta del Asistente IA al estilo `07 AGENT STATUS` del póster de referencia, con visualizador de actividad de inferencia y panel de recomendaciones en relieve.

- [ ] **Step 5: Verificar que la app compila y no hay regresiones**

Ejecutar: `npm run build`  
Resultado esperado: Build exitoso.

- [ ] **Step 6: Commit atómico**

```bash
git add src/components/TactileCard.jsx src/components/SensorCard.jsx src/components/PresenceCard.jsx src/components/RecommendationsCard.jsx
git commit -m "feat: modulo tactile card y recomposicion de tarjetas de sensores e ia"
```

---

### Task 5: Consola de Control, Shell y Navegación (`Sidebar` y `TitleBar`)

**Files:**
- Modify: `src/components/Sidebar.jsx`
- Modify: `src/components/TitleBar.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Produces:
  - `Sidebar` transformado en rack industrial con pulsadores numerados (`01` a `07`), efecto hundido y micro-LED indicador.
  - `TitleBar` con título matricial `DESKSENSE // AIOT WORKSPACE` e indicador `• All systems operational`.

- [ ] **Step 1: Rediseñar `src/components/TitleBar.jsx`**

Añadir:
- Rótulo `DESKSENSE // AIOT WORKSPACE [v1.2.1]`.
- Indicador de estado global con punto LED ámbar: `• All systems operational`.
- Botones de control de ventana (`_`, `□`, `✕`) estilizados como micro-pulsadores de hardware.

- [ ] **Step 2: Rediseñar `src/components/Sidebar.jsx`**

Convertir la barra lateral en un rack de hardware:
- Elementos con numeración monospace:
  - `01 DASHBOARD`
  - `02 HISTORIAL`
  - `03 TAREAS`
  - `04 REPORTES`
  - `05 ASISTENTE`
  - `06 APARIENCIA`
  - `07 AJUSTES`
- Elemento activo con estilo `.tactile-well` hundido, micro-LED ámbar lateral y tipografía de alta luminosidad.
- Pie del rack con telemetría de conexión ThingsBoard: `ESP32 // MQTT 200.13.5.20`.

- [ ] **Step 3: Ajustar layout en `src/App.jsx`**

Garantizar que el chasis de la consola mantenga márgenes equilibrados y elimine cualquier dependencia visual del tema claro legacy.

- [ ] **Step 4: Verificar la integración**

Ejecutar: `npm run build`  
Resultado esperado: Build exitoso.

- [ ] **Step 5: Commit atómico**

```bash
git add src/components/Sidebar.jsx src/components/TitleBar.jsx src/App.jsx
git commit -m "feat: navegacion lateral estilo rack industrial y cabecera de consola"
```

---

### Task 6: Recomposición de Páginas del Sistema (`Dashboard`, `History`, `Tasks`, `Reports`, `Appearance`, `Settings`)

**Files:**
- Modify: `src/pages/Dashboard.jsx`
- Modify: `src/pages/History.jsx`
- Modify: `src/pages/Tasks.jsx`
- Modify: `src/pages/Reports.jsx`
- Modify: `src/pages/Appearance.jsx`
- Modify: `src/pages/Settings.jsx`
- Modify: `src/components/Toggle.jsx`
- Modify: `src/components/StatusBadge.jsx`

**Interfaces:**
- Produces: Todas las vistas de la aplicación completamente integradas en la nueva estética táctil mate y matriz de puntos.

- [ ] **Step 1: Ajustar `Dashboard.jsx`**

Organizar la cuadrícula con los nuevos índices numerados de hardware y adaptar el banner de ventana de concentración con LED verde continuo de foco activo.

- [ ] **Step 2: Adaptar `Toggle.jsx` y `StatusBadge.jsx`**

Rediseñar los toggles como interruptores basculantes físicos y los badges como micro-leds de alta legibilidad.

- [ ] **Step 3: Ajustar `History.jsx`, `Tasks.jsx` y `Reports.jsx`**

- En `History.jsx`: Selectores de rango con botones táctiles de hardware e integración con retícula milimétrica oscura.
- En `Tasks.jsx`: Chips de prioridad con micro-LEDs y checkboxes circulares táctiles.
- En `Reports.jsx`: Índices de entorno en tipografía matricial y bloques de patrón observado con estética de diagnóstico de hardware.

- [ ] **Step 4: Ajustar `Appearance.jsx` y `Settings.jsx`**

Presentar los controles de sensores y conexión a ThingsBoard como tableros de interruptores de laboratorio.

- [ ] **Step 5: Ejecutar suite de pruebas y build completo**

Ejecutar: `npm test && npm run build`  
Resultado esperado: 100% de pruebas pasando y build de producción limpio.

- [ ] **Step 6: Commit atómico**

```bash
git add src/pages/ src/components/Toggle.jsx src/components/StatusBadge.jsx
git commit -m "feat: adaptacion estetica completa de las pantallas a la consola tactil"
```

---

### Task 7: Documentación y Cierre en la Bóveda de Obsidian

**Files:**
- Modify: `/home/gsm/Documents/Vaults/DeskSense/06 Código/Componentes y Estructura del Código.md`
- Modify: `/home/gsm/Documents/Vaults/DeskSense/04 Diseño/Paleta de Colores.md`
- Modify: `/home/gsm/Documents/Vaults/DeskSense/04 Diseño/Rediseño Visual Táctil Dot-Matrix.md`
- Sincronizar cambios en: `/home/gsm/Downloads/DeskSense-contexto/boveda-obsidian/`

- [ ] **Step 1: Actualizar notas en `/home/gsm/Documents/Vaults/DeskSense`**

Registrar los nuevos componentes (`TactileCard`, `DotSparkline`, `DotRadialGauge`, `PresenceDotRadar`, `AudioWaveVisualizer`), utilidades (`dotMatrix.js`) y la paleta final.

- [ ] **Step 2: Sincronizar las notas actualizadas con la bóveda de contexto en Downloads**

Asegurar paridad completa entre ambas bóvedas.

- [ ] **Step 3: Verificación final de git status y tests**

Ejecutar: `npm test && git status`  
Resultado esperado: Árbol de trabajo limpio y todas las pruebas operativas.

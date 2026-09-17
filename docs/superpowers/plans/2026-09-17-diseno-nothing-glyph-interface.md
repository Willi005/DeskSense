# Plan de Implementación: Consola de Hardware Nothing & Interfaz Glyph para DeskSense

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar la interfaz de DeskSense hacia la filosofía de diseño de Nothing (R), incorporando hardware transparente con trazas de PCB, micro-tornillos mecánicos, la Interfaz Glyph con arcos y tiras de luz LED segmentadas, tipografía NDot y el icónico micro-punto rojo de telemetría activa.

**Architecture:** Módulos de hardware translúcidos en SVG y CSS nativo con fondos de trazas de circuitos y esquinas fijadas con micro-tornillos. Sistema de visualización híbrido con tiras y arcos segmentados Glyph para niveles instantáneos y proximidad, complementados con micro-matrices de puntos para el historial continuo. Todo estilizado con Tailwind CSS y cero dependencias pesadas en tiempo de ejecución.

**Tech Stack:** React 18, Electron 33, Vite 5, Tailwind CSS 3, SVG nativo, Vitest.

**Spec:** `docs/superpowers/specs/2026-09-17-diseno-nothing-glyph-interface.md`

## Global Constraints

- **Modo Oscuro Puro:** Chasis en negro absoluto `#000000`. Sin gradientes de color cálidos ni halos difusos.
- **Acento Icónico Nothing:** `#E52E2E` (Nothing Red) reservado exclusivamente para telemetría en vivo activa y alarmas críticas.
- **Emisores Glyph:** `#FFFFFF` puro con resplandor nítido `led-glow-glyph`.
- **Compatibilidad y Rendimiento:** Cero librerías externas de renderizado 3D; 100% SVG nativo vectorial a 60 FPS estables.
- **Calidad de Código:** Mantener el 100% de la suite de pruebas unitarias (`npm test`: 103 tests existentes + nuevos tests de glifos).
- **Convención de Git:** Commits atómicos en español con formato `tipo: descripción`, sin mención ni co-autoría de IA.

---

### Task 1: Geometría y Utilidades Matemáticas de Glifos (`glyphMatrix.js`)

**Files:**
- Create: `src/lib/glyphMatrix.js`
- Test: `tests/lib/glyphMatrix.test.js`

**Interfaces:**
- Produces:
  - `computeGlyphArcs(distance, maxDistance = 80)`: retorna array de segmentos concéntricos iluminados para el radar Glyph.
  - `computeGlyphStrip(value, { min, max, totalSegments = 10 })`: retorna array de booleanos para la barra horizontal Glyph.
  - `computeGlyphBars(dbValue, totalBars = 11, segmentsPerBar = 8)`: retorna alturas discretas de segmentos para el ecualizador acústico.

- [ ] **Step 1: Escribir las pruebas que fallan**

```javascript
// tests/lib/glyphMatrix.test.js
import { describe, it, expect } from 'vitest'
import { computeGlyphArcs, computeGlyphStrip, computeGlyphBars } from '../../src/lib/glyphMatrix'

describe('glyphMatrix utilities', () => {
  it('computa tiras Glyph segmentadas correctamente', () => {
    const empty = computeGlyphStrip(0, { min: 0, max: 100, totalSegments: 10 })
    expect(empty.length).toBe(10)
    expect(empty.filter(Boolean).length).toBe(0)

    const half = computeGlyphStrip(50, { min: 0, max: 100, totalSegments: 10 })
    expect(half.filter(Boolean).length).toBe(5)

    const full = computeGlyphStrip(100, { min: 0, max: 100, totalSegments: 10 })
    expect(full.filter(Boolean).length).toBe(10)
  })

  it('computa arcos Glyph de proximidad según distancia', () => {
    const far = computeGlyphArcs(120, 80)
    expect(far.every((arc) => !arc.active)).toBe(true)

    const close = computeGlyphArcs(20, 80)
    expect(close.some((arc) => arc.active)).toBe(true)
  })

  it('computa barras de volumen Glyph para decibelios', () => {
    const bars = computeGlyphBars(55, 11, 8)
    expect(bars.length).toBe(11)
    expect(bars.every((b) => b >= 1 && b <= 8)).toBe(true)
  })
})
```

- [ ] **Step 2: Ejecutar test para verificar que falla**

Run: `npx vitest run tests/lib/glyphMatrix.test.js`
Expected: FAIL con "Cannot find module .../glyphMatrix"

- [ ] **Step 3: Implementar `src/lib/glyphMatrix.js`**

```javascript
// src/lib/glyphMatrix.js
/**
 * Utilidades matemáticas para la Interfaz Glyph de Nothing (R).
 */

export function computeGlyphStrip(value, { min = 0, max = 100, totalSegments = 10 } = {}) {
  if (value == null || isNaN(value)) {
    return Array(totalSegments).fill(false)
  }
  const clamped = Math.max(min, Math.min(max, value))
  const range = max === min ? 1 : max - min
  const activeCount = Math.round(((clamped - min) / range) * totalSegments)
  return Array.from({ length: totalSegments }, (_, i) => i < activeCount)
}

export function computeGlyphArcs(distance, maxDistance = 80) {
  const ARC_CONFIGS = [
    { id: 'outer', radius: 56, startAngle: -140, endAngle: 140, strokeWidth: 3.5 },
    { id: 'mid', radius: 42, startAngle: -130, endAngle: 130, strokeWidth: 3.5 },
    { id: 'inner', radius: 28, startAngle: -120, endAngle: 120, strokeWidth: 3.5 },
  ]

  if (distance == null || isNaN(distance) || distance > maxDistance) {
    return ARC_CONFIGS.map((arc) => ({ ...arc, active: false, intensity: 0.2 }))
  }

  const proximity = Math.max(0, Math.min(1, 1 - distance / maxDistance))
  return ARC_CONFIGS.map((arc, idx) => {
    const threshold = (idx + 1) / (ARC_CONFIGS.length + 1)
    const active = proximity >= threshold * 0.5
    return {
      ...arc,
      active,
      intensity: active ? 1 : 0.25,
    }
  })
}

export function computeGlyphBars(dbValue, totalBars = 11, segmentsPerBar = 8) {
  if (dbValue == null || isNaN(dbValue)) {
    return Array(totalBars).fill(1)
  }
  const norm = Math.max(0, Math.min(1, (dbValue - 35) / 50))
  const baseLevel = Math.max(1, Math.round(norm * segmentsPerBar))
  const multipliers = [0.65, 0.8, 0.95, 1.0, 0.9, 0.75, 0.9, 1.0, 0.85, 0.7, 0.6]

  return Array.from({ length: totalBars }, (_, i) => {
    const mult = multipliers[i % multipliers.length]
    return Math.max(1, Math.min(segmentsPerBar, Math.round(baseLevel * mult)))
  })
}
```

- [ ] **Step 4: Ejecutar test para verificar que pasa**

Run: `npx vitest run tests/lib/glyphMatrix.test.js`
Expected: PASS (3 tests passed)

- [ ] **Step 5: Commit**

```bash
git add src/lib/glyphMatrix.js tests/lib/glyphMatrix.test.js
git commit -m "feat: utilidades matematicas para interfaz glyph de nothing"
```

---

### Task 2: Tokens de Estilo Nothing, Trazas PCB y Fondo Negro Puro

**Files:**
- Modify: `tailwind.config.js`
- Modify: `src/index.css`
- Modify: `src/components/AppBackground.jsx`

**Interfaces:**
- Consumes: Tailwind classes and tokens
- Produces: CSS utility classes `.glyph-card`, `.glyph-well`, `.nothing-dot`, `.pcb-trace-bg`, `.led-glow-glyph`

- [ ] **Step 1: Actualizar `tailwind.config.js`**
  - Configurar `nothing: { red: '#E52E2E' }`, `glyph: { led: '#FFFFFF', off: '#15161A' }`.
  - Asegurar `ambient: '#000000'`.

- [ ] **Step 2: Actualizar `src/index.css`**
  - Añadir estilo `.glyph-screw` para micro-tornillos metálicos grabados.
  - Añadir `.nothing-dot` (LED rojo de grabación).
  - Configurar resplandor `.led-glow-glyph` y `.nothing-red-glow`.

- [ ] **Step 3: Actualizar `src/components/AppBackground.jsx`**
  - Chasis negro puro `#000000`.
  - Trazas geométricas muy sutiles de placa de circuito impreso en el fondo.

- [ ] **Step 4: Ejecutar tests y build**

Run: `npm test && npm run build`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tailwind.config.js src/index.css src/components/AppBackground.jsx
git commit -m "feat: tokens de diseno nothing y texturas de hardware transparente"
```

---

### Task 3: Componente `GlyphRadar.jsx` de Presencia Nothing Phone

**Files:**
- Create: `src/components/GlyphRadar.jsx`
- Modify: `src/components/PresenceCard.jsx`

**Interfaces:**
- Consumes: `computeGlyphArcs` de `src/lib/glyphMatrix.js`
- Produces: `GlyphRadar` que renderiza el glifo circular segmentado de Nothing Phone con el Nothing Red Dot en el centro.

- [ ] **Step 1: Crear `src/components/GlyphRadar.jsx`**
  - Renderizar arcos concéntricos con `strokeDasharray` o segmentos vectoriales.
  - Centro emisor con micro-punto rojo `#E52E2E` (testigo de presencia activa).
  - Lectura digital monospace con serigrafía `[GLYPH SENSOR // HC-SR04]`.

- [ ] **Step 2: Integrar `GlyphRadar` en `src/components/PresenceCard.jsx`**
  - Reemplazar `PresenceDotRadar` por `GlyphRadar`.
  - Mostrar estado `(DS-01 // PRESENCIA)` con tornillos en esquinas.

- [ ] **Step 3: Ejecutar suite de pruebas**

Run: `npm test`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/components/GlyphRadar.jsx src/components/PresenceCard.jsx
git commit -m "feat: componente glyph radar inspirado en el anillo de nothing phone"
```

---

### Task 4: Componentes `GlyphStrip.jsx` y `GlyphAudioVisualizer.jsx`

**Files:**
- Create: `src/components/GlyphStrip.jsx`
- Create: `src/components/GlyphAudioVisualizer.jsx`
- Modify: `src/components/SensorCard.jsx`

**Interfaces:**
- Consumes: `computeGlyphStrip` y `computeGlyphBars` de `src/lib/glyphMatrix.js`
- Produces: Tiras horizontales segmentadas Glyph para nivel instantáneo de sensor y ecualizador Glyph vertical.

- [ ] **Step 1: Crear `src/components/GlyphStrip.jsx`**
  - Barra de 10 segmentos Glyph con puntas redondeadas de luz LED blanca.
  - Indicador dinámico de nivel instantáneo.

- [ ] **Step 2: Crear `src/components/GlyphAudioVisualizer.jsx`**
  - 11 barras compuestas de 8 micro-segmentos rectangulares Glyph.
  - Reacción inmediata al nivel de decibelios.

- [ ] **Step 3: Actualizar `src/components/SensorCard.jsx`**
  - Incluir `GlyphStrip` sobre la micro-matriz de puntos `DotSparkline`.
  - Usar `GlyphAudioVisualizer` para el sensor de ruido.

- [ ] **Step 4: Ejecutar tests y build**

Run: `npm test && npm run build`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/GlyphStrip.jsx src/components/GlyphAudioVisualizer.jsx src/components/SensorCard.jsx
git commit -m "feat: tiras y ecualizador glyph segmentados para sensores"
```

---

### Task 5: Chasis de Hardware Nothing con Micro-Tornillos y Trazas PCB

**Files:**
- Modify: `src/components/TactileCard.jsx`
- Modify: `src/components/RecommendationsCard.jsx`

**Interfaces:**
- Consumes: Clases `.glyph-screw`, `.pcb-trace-bg`
- Produces: Contenedores con micro-tornillos mecánicos `+` en las 4 esquinas, marcas serigrafiadas `(DS-0X // ...)` y textura de circuitos.

- [ ] **Step 1: Actualizar `src/components/TactileCard.jsx`**
  - Insertar 4 micro-tornillos vectoriales en las esquinas.
  - Añadir patrón de pistas de circuito translúcidas de fondo en SVG.
  - Adaptar encabezado técnico a tipografía dot-matrix NDot.

- [ ] **Step 2: Actualizar `src/components/RecommendationsCard.jsx`**
  - Añadir serigrafía `(DS-07 // AI AGENT)` y el micro-punto rojo de Nothing en el botón de estado activo.

- [ ] **Step 3: Ejecutar tests y build**

Run: `npm test && npm run build`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/components/TactileCard.jsx src/components/RecommendationsCard.jsx
git commit -m "feat: chasis de hardware transparente nothing con micro tornillos y trazas pcb"
```

---

### Task 6: Consola de Control, Shell y Navegación Nothing OS

**Files:**
- Modify: `src/components/TitleBar.jsx`
- Modify: `src/components/Sidebar.jsx`
- Modify: `src/pages/Dashboard.jsx`

**Interfaces:**
- Consumes: Componentes de shell
- Produces: Navegación tipo dock Nothing OS, barra superior con testigo de telemetría activa en vivo (Nothing Red Dot) y banners técnicos.

- [ ] **Step 1: Actualizar `src/components/TitleBar.jsx`**
  - Testigo pulsante Nothing Red Dot junto a `LIVE TELEMETRY`.
  - Marca: `DESKSENSE (R) // GLYPH INTERFACE`.

- [ ] **Step 2: Actualizar `src/components/Sidebar.jsx`**
  - Segmentos Glyph laterales para el botón activo.
  - Módulo inferior transparente del ESP32 serigrafiado.

- [ ] **Step 3: Actualizar `src/pages/Dashboard.jsx`**
  - Banners de concentración y reposo con diseño de hardware Nothing.

- [ ] **Step 4: Ejecutar tests y build**

Run: `npm test && npm run build`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/TitleBar.jsx src/components/Sidebar.jsx src/pages/Dashboard.jsx
git commit -m "feat: consola de navegacion nothing os y cabecera glyph"
```

---

### Task 7: Documentación en la Bóveda de Obsidian y Verificación en Vivo

**Files:**
- Modify: `/home/gsm/Documents/Vaults/DeskSense/04 Diseño/Rediseño Visual Táctil Dot-Matrix.md`
- Modify: `/home/gsm/Documents/Vaults/DeskSense/04 Diseño/Paleta de Colores.md`
- Modify: `/home/gsm/Documents/Vaults/DeskSense/06 Código/Componentes y Estructura del Código.md`
- Sync: `/home/gsm/Downloads/DeskSense-contexto/boveda-obsidian/`

- [ ] **Step 1: Actualizar notas en la Bóveda de Obsidian**
  - Registrar la filosofía Nothing, la Interfaz Glyph, la paleta con Nothing Red (`#E52E2E`) y los nuevos componentes (`GlyphRadar`, `GlyphStrip`, `GlyphAudioVisualizer`, `glyphMatrix.js`).

- [ ] **Step 2: Sincronizar con la copia de contexto**
  - Ejecutar `rsync` hacia `/home/gsm/Downloads/DeskSense-contexto/boveda-obsidian/`.

- [ ] **Step 3: Verificación final del sistema y reinicio de la app**
  - Ejecutar `npm test && npm run build`.
  - Reiniciar la aplicación DeskSense en el escritorio para que el usuario pueda interactuar con ella.

- [ ] **Step 4: Commit**

```bash
git add docs/
git commit -m "docs: documentacion de la consola de hardware nothing y glyph interface"
```

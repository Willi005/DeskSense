# DeskSense — Recomposición Visual Táctil y Matriz de Puntos (DeerFlow AIoT)

**Fecha:** 2026-09-17  
**Versión base:** v1.2.1  
**Estado:** Diseño aprobado, pendiente de plan de implementación  

---

## 1. Contexto y Objetivo

DeskSense actualmente cuenta con una interfaz basada en *visionOS glassmorphism* (superficies de vidrio translúcido con `backdrop-filter: blur()`, fondos con blobs degradados de color y gráficos de líneas continuas mediante Recharts). 

El objetivo de esta recomposición visual es transformar radicalmente la identidad visual de la aplicación para convertirla en una **consola física de monitoreo IoT (Cyber-física Táctil con matrices de puntos LED)**, directamente inspirada en la estética del póster de referencia *DeerFlow AIoT Dashboard*:
- Módulos de hardware táctiles con acabado mate grafito/obsidiana y elevación física mediante sombras con oclusión ambiental.
- Atmósfera con iluminación cálida difusa (haz cenital/lateral ámbar) sobre un chasis oscuro profundo.
- Visualización de datos integral mediante **matrices de puntos LED (Dot-Matrix)**: números matriciales, sparklines punteados, medidores circulares concéntricos de puntos y radar de presencia ultrasónico.
- Navegación lateral rediseñada como un bastidor/rack industrial con pulsadores de hardware numerados y micro-LEDs indicadores.
- Eliminación de los costosos cálculos de desenfoque de fondo en cada frame, mejorando la fluidez y el rendimiento térmico/batería a 60 FPS estables.

---

## 2. Decisiones de Diseño Tomadas

| Decisión | Elección | Justificación |
|---|---|---|
| **Modo de color** | Exclusivo modo oscuro táctil de alto contraste | La estética *DeerFlow AIoT* depende del contraste luminoso de emisores LED sobre superficies absorbentes mate y un resplandor ambiental cálido. |
| **Renderizado de gráficos** | Componentes SVG nativos en React para matrices de puntos | Máximo rendimiento, cero dependencias pesadas adicionales en runtime, 100% offline, altamente declarativo y con control milimétrico de cada punto LED. |
| **Tipografía** | Combinación Display Dot-Matrix + Monospace técnico + Sans legible | Números y cabeceras en matriz de puntos LED; etiquetas técnicas y metadatos en monospace (`Space Mono` / `JetBrains Mono`); texto largo del asistente IA y reportes en `Inter` para máxima legibilidad. |
| **Navegación** | Rack de hardware lateral con botones táctiles numerados | Mantiene la coherencia funcional del flujo actual de DeskSense pero integrado físicamente como un panel de control de laboratorio. |
| **Física de superficies** | `.tactile-card` y `.tactile-well` en lugar de `.glass` | Acabado mate con bisel micro-iluminado y sombra multicapa con oclusión ambiental, simulando módulos cerámicos o de polímero mate montados sobre un bastidor. |

---

## 3. Tokens de Estilo y Sistema Visual (Tailwind & CSS)

### 3.1. Paleta de Colores
* **Chasis / Fondo base (`bg-ambient`)**: `#0D0E11`
* **Halo ambiental cálido (`ambient-glow`)**: Resplandor radial difuso en la esquina superior izquierda `radial-gradient(ellipse at 15% 10%, rgba(255, 110, 0, 0.12) 0%, transparent 65%)`.
* **Superficie de Tarjeta (`surface-card`)**: `#15161A`
* **Superficie Activa / Hover (`surface-card-hover`)**: `#1B1C22`
* **Superficie Hendida / Inset (`surface-well`)**: `#0F1013` (para alojar medidores, gráficos e inputs).
* **Emisores LED**:
  - `led-accent` (Ámbar cibernético primario): `#FF6E00` (LEDs activos, acentos de botón, puntos destacados).
  - `led-white` (Blanco luminoso): `#FFFFFF` (dígitos activos y lecturas de alta luminosidad).
  - `led-muted` / `led-off` (Punto apagado): `#282A30` (rejilla inactiva de matriz).
* **Semáforos de Estado Ambiental (Alto Contraste LED)**:
  - `status-good`: `#10B981` (esmeralda vivo).
  - `status-moderate`: `#FFB300` (ámbar de advertencia).
  - `status-bad`: `#FF5252` (rojo alerta).
  - `status-severe`: `#E11D48` (carmesí crítico).

### 3.2. Clases de Superficie Física
* **`.tactile-card`**:
  - `border-radius: 1.65rem` (26px).
  - `background-color: #15161A`.
  - `border: 1px solid rgba(255, 255, 255, 0.05)`.
  - Borde superior con micro-destello: `box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.08)`.
  - Sombra exterior con oclusión ambiental:
    ```css
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5),
                0 24px 48px -12px rgba(0, 0, 0, 0.85),
                inset 0 1px 0 0 rgba(255, 255, 255, 0.07);
    ```
* **`.tactile-well`**:
  - `background-color: #0F1013`.
  - `border-radius: 1.25rem`.
  - `border: 1px solid rgba(255, 255, 255, 0.03)`.
  - Sombra interna: `box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.8)`.
* **`.tactile-btn`**:
  - Botón físico con relieve que al recibir estado activo se hunde aplicando `box-shadow: inset 0 2px 4px rgba(0,0,0,0.8)` y activa un micro-LED lateral.

---

## 4. Biblioteca de Componentes

### 4.1. `TactileCard.jsx` (sustituye a `GlassCard.jsx`)
Módulo base de superficie con cabecera estándar de hardware:
- **Cabecera técnica**:
  - Izquierda: `index` (`01`, `02`, etc.) + `title` en mayúsculas monospace (`text-xs font-mono tracking-wider text-white/50`).
  - Derecha: Tag de estado o micro-LED pulsante (`• LIVE`, `• ESTABLE`, `• PARKING`).
- **Contenido**: Proporciona el contenedor modular sobre el que se montan los visualizadores de telemetría.

### 4.2. `DotSparkline.jsx` (sustituye a `MiniChart.jsx`)
Visualizador matricial de series temporales SVG:
- Divide el ancho y alto del gráfico en una retícula discreta de puntos LED (p. ej., 24 columnas × 8 filas).
- Mapea los valores del historial a la altura de cada columna.
- Los puntos situados en el nivel del valor y por debajo se iluminan en blanco o ámbar (`led-accent`), mientras que los puntos inactivos se renderizan como puntos tenues apagados (`led-off`), simulando una auténtica pantalla LED de laboratorio.
- El último punto en tiempo real pulsa con un glow sutil.

### 4.3. `DotRadialGauge.jsx`
Medidor circular de puntos LED para porcentajes y rangos acotados (humedad, luz, calidad de aire):
- Genera un anillo de 36 a 48 puntos circulares equidistantes.
- Enciende los puntos correspondientes a la proporción actual del sensor.
- El centro del medidor muestra el valor numérico en tipografía matricial junto a la unidad.

### 4.4. `PresenceDotRadar.jsx` (para `PresenceCard.jsx`)
Visualizador ultrasónico de presencia:
- Anillos concéntricos de puntos LED que emulan un radar o el haz del sensor HC-SR04.
- **Presencia detectada**: Los anillos concéntricos se iluminan progresivamente en esmeralda o ámbar con animación de eco expansivo; el centro muestra `PRESENCIA DETECTADA` y la distancia medida en centímetros en display numérico.
- **Sin presencia (Standby)**: Anillos en color tenue apagado con un único punto central en reposo.

### 4.5. `AudioWaveVisualizer.jsx` (para el sensor de Ruido)
- Ecualizador matricial compuesto por columnas verticales de puntos LED que oscilan respondiendo al nivel de decibelios medido por el micrófono KY-037.

### 4.6. `RecommendationsCard.jsx` (Asistente IA)
- Cabecera: `07 ASISTENTE IA` con indicador `PENSANDO...` / `STANDBY`.
- Visualizador de onda sónica / actividad de razonamiento estilo matriz de puntos.
- Cuadro de texto hendido con sugerencias de optimización del entorno.

### 4.7. `Sidebar.jsx` (Rack de Hardware)
- Contenedor con apariencia de riel de montaje de rack industrial.
- Botones numerados (`01 DASHBOARD`, `02 HISTORIAL`, `03 TAREAS`, `04 REPORTES`, `05 ASISTENTE`, `06 APARIENCIA`, `07 AJUSTES`).
- El botón activo se muestra hundido (`.tactile-well`) con un micro-LED ámbar iluminado y texto blanco brillante.
- Pie de navegación con telemetría de conexión ThingsBoard (`MQTT 200.13.5.20 // LATEST_TELEMETRY`).

### 4.8. `TitleBar.jsx`
- Título con estética de terminal matricial: `DESKSENSE // AIOT WORKSPACE [v1.2.1]`.
- Indicador global de estado: `• All systems operational` con LED ámbar pulsante cuando la conexión está activa.
- Controles de ventana (`_`, `□`, `✕`) estilizados como micro-pulsadores de hardware.

---

## 5. Adaptación de Pantallas Secundarias

* **Dashboard (`Dashboard.jsx`)**: Bento grid de módulos táctiles con el radar de presencia destacado, los medidores de calidad del aire y sensores ambientales en matriz de puntos, y la tarjeta del asistente IA. Banner superior táctil para ventanas de concentración activas.
* **Historial (`History.jsx`)**: Pantalla de telemetría histórica con selector de rangos de tiempo (`1H`, `24H`, `7D`) en botones táctiles de hardware y gráfica osciloscópica oscura de alto contraste.
* **Tareas (`Tasks.jsx`)**: Tarjetas de tareas estilo placa de circuito con selectores de prioridad identificados por micro-LEDs y checkboxes con iluminación ámbar/verde al completarse.
* **Reportes (`Reports.jsx`)**: Resumen de jornada y semana con índice de entorno numérico en matriz de puntos y patrón observado en bloques de diagnóstico.
* **Configuración (`Settings.jsx`) & Apariencia (`Appearance.jsx`)**: Interruptores basculantes táctiles de encendido/apagado para sensores y paneles de credenciales con estética de terminal.

---

## 6. Rendimiento y Accesibilidad

* **Rendimiento térmico y GPU**: Al eliminar `backdrop-filter: blur(20px)` y los cálculos de capas superpuestas de vidrio, el consumo de composición de Chromium en Electron se reduce drásticamente.
* **SVG optimizados**: Los componentes de matriz de puntos calculan su geometría de manera declarativa con memorización (`React.memo` y `useMemo`), actualizándose únicamente cuando varía la métrica correspondiente.
* **Accesibilidad**: A pesar del renderizado gráfico de puntos, todos los valores numéricos y textos permanecen seleccionables en el DOM con atributos `aria-label` y lectura de pantalla compatible.

---

## 7. Plan de Documentación en la Bóveda de Obsidian

Conforme a las directrices del proyecto y el requerimiento explícito del usuario, toda esta arquitectura se documenta en la bóveda de Obsidian en `/home/gsm/Documents/Vaults/DeskSense/` (y sincronizada en `Downloads/DeskSense-contexto/boveda-obsidian/`):
- Nueva nota: `04 Diseño/Rediseño Visual Táctil Dot-Matrix.md`.
- Actualización de notas existentes:
  - `DeskSense MOC.md`: Registro del nuevo diseño en la sección de Arquitectura y Diseño.
  - `04 Diseño/Sistema Visual - Glassmorphism.md`: Documentar la evolución histórica y sustitución por el sistema táctil.
  - `04 Diseño/Paleta de Colores.md`: Integración de los nuevos tokens LED ámbar y grafito mate.
  - `06 Código/Componentes y Estructura del Código.md`: Registro de los nuevos componentes dot-matrix.

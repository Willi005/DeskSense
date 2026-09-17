# Especificación de Diseño: Consola de Hardware Nothing & Interfaz Glyph para DeskSense

**Fecha:** 17 de Septiembre de 2026  
**Rama:** `feature/rediseno-visual-tactil`  
**Estado:** Aprobado por el usuario  
**Inspiración:** Filosofía de diseño de *Nothing (R)* (Carl Pei, Adam Bates) y colaboraciones con *Teenage Engineering*

---

## 1. Visión y Principios del Diseño

DeskSense evoluciona su interfaz hacia la identidad estética de **Nothing**: una celebración del hardware transparente, la nostalgia tecnológica de los años 80 y 90, la tipografía matricial **NDot** y la distintiva **Interfaz Glyph** de tiras y arcos de luz LED segmentados.

### Principios Fundamentales
1. **Hardware Transparente & Capas Visibles:** Los contenedores simulan módulos de hardware protegidos por carcasas de cristal ahumado mate, revelando sutilmente trazas de circuitos impresos (PCB), pistas conductoras y micro-tornillos mecánicos en las esquinas.
2. **Interfaz Glyph Segmentada:** La telemetría no se limita a curvas abstractas; se traduce en arcos y tiras segmentadas de luz LED blanca de alta pureza que reaccionan a la proximidad, niveles instantáneos y umbrales.
3. **Monocromatismo Sobrio con el "Nothing Red Dot":** Un chasis negro puro (`#000000`), LEDs blancos puros (`#FFFFFF`) y el icónico acento rojo minimalista (`#E52E2E`) reservado exclusivamente para telemetría activa en vivo y condiciones críticas.
4. **Tipografía y Serigrafía NDot:** Toda la interfaz adopta una estética técnica de ingeniería de laboratorio con mayúsculas espaciadas, códigos de producto serigrafiados (`[DS-01 // PRESENCIA]`, `MODEL: DS-ESP32`, `REV. 2026`).

---

## 2. Paleta de Color y Tokens del Sistema

| Token | Hex / Valor | Rol en el Sistema |
|---|---|---|
| `bg-ambient` | `#000000` | Chasis base negro absoluto sin gradientes de color |
| `surface-glass` | `rgba(13, 14, 17, 0.75)` | Carcasa transparente ahumada con `backdrop-blur-md` |
| `surface-card` | `#0D0E11` | Cuerpo mate del módulo de hardware |
| `surface-well` | `#050608` | Cavidad técnica hundida para albergar emisores LED |
| `glyph-led` | `#FFFFFF` | Emisor Glyph LED blanco de alto contraste con resplandor nítido |
| `glyph-off` | `#15161A` | Segmentos Glyph y micro-puntos inactivos de fondo |
| `nothing-red` | `#E52E2E` | Testigo icónico de grabación / telemetría activa y alarma crítica |
| `status-good` | `#FFFFFF` | Nivel óptimo / nominal (LED blanco puro) |
| `status-moderate` | `#FACC15` | Nivel moderado / advertencia técnica (amarillo Nothing) |
| `status-bad` | `#E52E2E` | Nivel malo / alarma (rojo Nothing) |
| `status-severe` | `#DC2626` | Nivel crítico sostenido (rojo pulsante) |

---

## 3. Arquitectura de Componentes

### 3.1. `GlyphRadar.jsx` (Reemplaza PresenceDotRadar)
* **Visual:** Inspirado en el anillo Glyph central de Nothing Phone.
* **Comportamiento:**
  - 3 arcos concéntricos exteriores segmentados con puntas redondeadas (grosor 3px).
  - Al detectar presencia dentro de 80 cm, los segmentos se iluminan progresivamente hacia el centro en blanco puro.
  - El emisor central contiene el **micro-punto rojo de Nothing** (`#E52E2E`) que pulsa suavemente cuando la telemetría registra una persona presente.
  - Retícula de micro-mira acústica al fondo en color carbón `#15161A`.
  - Métrica digital en tipografía dot-matrix con lectura en centímetros.

### 3.2. Medidor Híbrido Glyph + Dot-Matrix (`SensorCard.jsx`)
* **Tira Glyph Superior:** Barra horizontal de 10 segmentos LED discretos en la cabecera de la cavidad técnica. Se ilumina de izquierda a derecha indicando el nivel instantáneo (estilo indicador de volumen/temporizador de Nothing OS).
* **Micro-Matriz de Historial:** Debajo de la tira Glyph, una cuadrícula de micro-puntos discretos (`r=0.95px`, `preserveAspectRatio="xMidYMid meet"`) renderiza la serie temporal continua (30×8 puntos en normal, 48×12 en PM2.5 grande).
* **Colores de Iluminación:** Segmentos y puntos activos en blanco puro (`#FFFFFF`) para condiciones óptimas, amarillo (`#FACC15`) para moderadas, y rojo Nothing (`#E52E2E`) para niveles anómalos.

### 3.3. `GlyphAudioVisualizer.jsx` (Nivel de Ruido)
* Ecualizador vertical de 11 columnas compuestas por 8 segmentos Glyph rectangulares con micro-espaciado.
* Reacción instantánea a los decibelios del micrófono con pico superior brillante.

### 3.4. Chasis Mecánico de Módulos (`TactileCard.jsx`)
* **Micro-tornillos metálicos:** 4 tornillos grabados en las esquinas (`+` en `text-white/20` con micro-relieve).
* **Fondo de Trazas PCB:** Patrón vectorial SVG de circuitos electrónicos integrados en el fondo con opacidad tenue (`rgba(255,255,255,0.03)`).
* **Serigrafía Técnica NDot:** Cabecera con numeración de producto monospace (`(DS-01 // RADAR)`, `(DS-02 // PM2.5)`, `(DS-07 // AI AGENT)`) y subtítulo `[GLYPH LINK // ACTIVE]`.

### 3.5. Shell de la Aplicación y Navegación
* **`TitleBar.jsx`:** Barra superior frameless con el testigo de telemetría activa (Nothing Red Dot pulsante junto a `LIVE TELEMETRY`) y marca de dispositivo `DESKSENSE (R) // GLYPH INTERFACE`.
* **`Sidebar.jsx`:** Rack de hardware con acabado de dock Nothing OS, botones numerados en fuente dot-matrix (`01` a `07`), micro-segmento de luz Glyph lateral para el botón activo, y módulo inferior de microprocesador transparente `ESP32-WROOM-32X`.
* **`AppBackground.jsx`:** Fondo negro puro absoluto (`#000000`) con sutil viñeta mecánica perimetral sin reflejos cálidos.

---

## 4. Estrategia de Implementación y Pruebas

1. **Rendimiento:** Gráficos 100% vectoriales en SVG nativo sin dependencias pesadas. Cero sobrecarga para la GPU de Electron.
2. **Compatibilidad:** Mantiene la compatibilidad total con los modelos de datos de ThingsBoard y el firmware del ESP32.
3. **Suite de Pruebas:** Todos los componentes mantendrán el paso del 100% de la suite de pruebas unitarias (`npm test`: 103 tests).
4. **Bóveda de Obsidian:** Documentar el sistema de diseño Nothing en las notas de diseño y sincronizar con la bóveda de contexto.

# Whynt Atelier — Design Language Specification (v4)

Whynt Atelier is the custom visual, typographic, material, and interaction design language built exclusively for **games.whynt.co**. It replaces generic dark-mode SaaS templates and stock icon packs with the tactile warmth of architectural tabletop instruments (inspired by Braun industrial design, Teenage Engineering precision hardware, and Bang & Olufsen mineral finishes).

---

## 1. Material & Surface System (Warm Basalt, Not Cold Navy)

| Token | Value | Role |
|---|---|---|
| `--surface-void` | `#0B0A09` | Primary warm basalt canvas |
| `--surface-slate` | `#141311` | Primary cards, hero stage, modal plates |
| `--surface-raised` | `#1C1A17` | Interactive controls, active seats, hover elevations |
| `--surface-well` | `#0E0D0B` | Recessed input cavities, board disc wells, code tiles |
| `--hairline` | `rgba(243, 239, 230, 0.09)` | Machined 1px structural framing |
| `--hairline-strong` | `rgba(243, 239, 230, 0.18)` | Active focus & tactile rim highlights |

### Surface Craft Rules
- Every elevated surface carries a subtle `1px` top-edge ivory catchlight (`inset 0 1px 0 rgba(243, 239, 230, 0.08)`), simulating chamfered aluminum or honed basalt under soft gallery lighting.
- Micro-grain film texture (`opacity: 0.028`) eliminates plastic digital gradients.
- Zero glowing neon borders, zero grid-line backgrounds, zero purple-on-dark accents.

---

## 2. Ink & Mineral Enamel Player Palette

### Typographic Inks
- `--ink-primary`: `#F3EFE6` (Warm Bone Ivory)
- `--ink-secondary`: `#ABA396` (Limestone Muted)
- `--ink-muted`: `#726B60` (Warm Graphite)

### 4-Player Mineral Enamel Tokens
| Slot | Name | Hex | RGB | Material Feel |
|---|---|---|---|---|
| P1 | **Vermilion Lacquer** | `#EA5833` | `234, 88, 51` | Fired terracotta-orange lacquer |
| P2 | **Cerulean Enamel** | `#5294D8` | `82, 148, 216` | Cool architectural ceramic blue |
| P3 | **Celadon Jade** | `#44A87D` | `68, 168, 125` | Matte porcelain emerald |
| P4 | **Ochre Brass** | `#DEA23A` | `222, 162, 58` | Machined brushed gold |
| Alert | **Cinnabar Rose** | `#D9626E` | `217, 98, 110` | Muted editorial rose |

---

## 3. Editorial Typography Pairing

- **Display (`--font-display`)**: `Bricolage Grotesque` — sculptural humanist display letterforms, tracked tightly (`-0.035em`) for unmistakable brand authority.
- **Interface (`--font-body`)**: `DM Sans` — crisp, calm legibility across body copy, rules, and chat.
- **Precision Readouts (`--font-mono`)**: `IBM Plex Mono` — edition indices (`01`–`05`), odometers, room codes, timers, and AI skill indicators.

---

## 4. Custom Iconography & Edition System (`art.js`)

- **Zero emojis and zero third-party stock icon libraries.**
- Every UI glyph (play wedge, acoustic bar toggle, pedestal cup, signal-ring online emblem, return rail, reset arc, guide reticle, close cross, chat tile) is custom-authored on a `24×24` geometric grid using `1.75px` square/chamfered architectural strokes.
- Every game in the Flagship Collection is catalogued as a numbered studio edition (`01 Connect 4`, `02 Glass Pong`, `03 Core Tug`, `04 Glass Flip`, `05 Neon Boxes`) with layered mineral-glass cover artwork.

---

## 5. Human-Centered Single-Player Ergonomics

- **Default AI Skill**: `Chill` (approachable, warm, and genuinely winnable), with 1-tap switching to `Balanced` or `Sharp` both in the Hub shelf and live inside the in-game HUD.
- **Full-Viewport Solo Input**: In 1P real-time arenas (`Glass Pong`, `Core Tug`), touching/dragging anywhere on the screen and using either arrow keys or WASD/Space controls the player seamlessly—no dead screen zones.
- **Zero-Pressure Strategy**: `Connect 4`, `Glass Flip`, and `Neon Boxes` have zero turn timers and support 1P Undo.

# JogjaSim interface

Design source for the light engine (`ringan/`). Read it before changing HTML, CSS or interface code there.

**Design read:** a public transport and city map for people who live in or visit Yogyakarta, in the visual language of a printed city atlas and of lurik cloth, not of a game menu.

**Dials:** ENERGY 2, RHYTHM 2, MOTION 1. The city moves; the interface does not. Panels appear at once, controls change colour in 120 ms, nothing loops.

## What makes it JogjaSim

1. **The axis rail.** Yogyakarta is laid out on a line from Merapi through Tugu and the Kraton to Panggung Krapyak and the south sea. The left edge of the screen is that line. Places of the open map sit at their true north to south position, the marker is the camera, and both ends lead to the next map north or south. No other city map can use this control.
2. **The day as lurik.** Lurik is the striped handwoven cloth of the region. The top edge shows 24 hours as threads: every thread is five minutes, its colour is the line with most departures in that time, its strength is how many buses and trains leave. The ribbon is the timetable, and dragging along it sets the clock.
3. **The index drawer.** Everything else lives behind six written tabs in one drawer on the right. There is no row of unlabelled icons.

Restricted court patterns (parang, kawung and others) are not used as decoration. Lurik was everyday cloth.

## Rules of the layout

- Panels are solid and attached to an edge of the window. No floating cards, no rounded dock, no blur.
- The map is drawn only in the free area between the panels, so opening the drawer costs no hidden pixels.
- One caption at the bottom left names the place, the street, the scale and the coordinates.
- Three layouts, each drawn on its own:
  - **Wide** (from 1000 px): rail 148 px, ribbon 64 px, drawer 392 px beside the map. Below 1180 px the view buttons stand on the caption, because the map is narrow then.
  - **Middle** (620 to 999 px): rail 108 px, the drawer (372 px) lies over the right side of the map. Following a bus or opening a camera closes the drawer. Turn and zoom buttons leave below 800 px while the drawer is open; drag and pinch do the same.
  - **Phone** (below 620 px): ribbon with clock on top, tabs as a bar at the bottom, the drawer rises as a sheet over the lower half, the rail becomes the ordered list of places.

## Colour

| Role | Day | Night | Why |
|---|---|---|---|
| Ground | `#ffffff` | `#141a3c` | clean paper; indigo dye (wedel) at night |
| Second ground | `#eef0f6` | `#1f2750` | rows under the pointer, fields |
| Ink | `#1a2151` | `#eef0fb` | indigo instead of black |
| Quiet ink | `#545b84` | `#aab1d8` | notes and units |
| Line | `#c5cadd` | `#3b4478` | borders between rows, never the only edge of a control |
| Edge | `#7078a6` | `#7e88c0` | outline of buttons, fields and switches |
| Soga | `#7a3e16` | `#e3aa7c` | brown dye: selected tab, pressed control, links |
| Now | `#c8202b` | `#ff6a62` | one accent, only for the present moment and the camera marker |

Lowest measured contrast, on either background: text 4.98:1 by day and 5.12:1 at night; control edges 3.74:1 by day and 4.21:1 at night. Text on a line colour is black or white, whichever reads better.

Colours of bus and train lines, traffic lights and disaster reach are data, not theme. The theme follows day and night in the simulation; the View tab can fix it to light or dark.

## Type

- **TeX Gyre Heros Condensed Bold** for names, numbers and tabs: the condensed grotesque of Indonesian street signs and vehicle plates, and narrow enough for the rail.
- **Hanken Grotesk** 400 and 700 for text.
- Sizes: 13, 14, 16, 20, 28 px. Numbers are tabular. Sentence case everywhere.

## Controls

- Native buttons, inputs and links. A pressed or selected control is filled with soga, so the state does not depend on hue alone.
- Hit area at least 44 px, with a gap or a line between neighbours. Focus ring 3 px in the ink colour with a ground-coloured gap.
- Icons only where a word does not fit: turn, tilt, zoom, north, close, play, pause. They are drawn for this project on a 24 px grid with square ends.
- Every list has an empty state that names the cause and the next step.
- Keys: `1` to `6` tabs, `Space` pause, `L` live, `M` transport, `P` places, `H` help, `O` projection, `C` drawing style, `I` inspect, `B` labels, `V` wind, `N` sound, `U` hide the interface, `Esc` close.

## Honesty

- Bus and train positions come from a timetable. The interface says so wherever they are listed.
- Weather, crowds, damage counts and disasters are simulated and labelled so.
- Real events that hurt people, such as the earthquake of 27 May 2006, are described soberly, with a source and without score or reward.

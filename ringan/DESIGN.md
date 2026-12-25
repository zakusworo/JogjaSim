# Jogjarama interface

Design source for the light engine (`ringan/`). Read it before changing HTML, CSS or interface code there.

**Design read:** a live operations dashboard for one city. The visitor keeps asking the same thing: what is moving in Yogyakarta at this minute, and where. The map is the largest tile, and everything around it answers that question or changes it.

**Dials:** ENERGY 2, RHYTHM 2, MOTION 1. The city moves; the interface does not. Panels appear at once, controls change colour in 120 ms, nothing loops.

## The frame

Tiles on a stone-coloured ground, 10 px apart. Nothing floats over the map except what belongs to a place on it.

1. **Navigation** on the left: seven destinations, each with its own drawing and its name. The Tugu stands for places, Merapi for disasters.
2. **Header** along the top: map, search, weather, clock and the speed of the clock.
3. **Map** in the middle, drawn only as large as its tile, so an open panel costs no hidden pixels.
4. **Departures through the day** under the map. Every bar is five minutes of the timetable, its height is the number of buses and trains that leave. What has gone is dark, what is to come is pale. Dragging along it sets the clock, so the chart is also the time control.
5. **Panel** on the right. It opens on **Now**: what the hour means in the city, buses by line, the next trains at the nearest station, and the longest queues at traffic lights near the view. Each row leads to the thing itself.

Kept from the earlier design because no other map has it: the **axis**. Yogyakarta lies on a line from Merapi through Tugu and the Kraton to the south sea. The Places page draws that line with every place at its true north to south position, the camera as a marker on it, and the next map at each end.

## Layouts

- **Wide** (from 1000 px): navigation 84 px, map, panel 372 px. The chart lies under the map.
- **Middle** (620 to 999 px): navigation 76 px, the panel lies over the right side of the map. Following a bus or opening a camera closes the panel.
- **Phone** (below 620 px): clock on top, chart above the navigation bar at the bottom, the panel rises as a sheet over the lower half. Search moves into Places, Help into View.

## Colour

Two materials of the city: andesite, the grey volcanic stone of its temples, and fired roof clay.

| Role | Day | Night | Use |
|---|---|---|---|
| Ground | `#e4e8e6` | `#0c0f10` | between the tiles |
| Tile | `#ffffff` | `#171b1c` | every panel |
| Field | `#f0f2f1` | `#232a2b` | buttons, rows under the pointer |
| Ink | `#15191a` | `#eef2f1` | text; also the fill of whatever is selected |
| Quiet ink | `#57605f` | `#a3adab` | notes and units |
| Line | `#dde2e0` | `#2b3233` | between rows, never the only edge of a control |
| Edge | `#7f8987` | `#76827f` | outline of fields and switches |
| Clay | `#b5410f` | `#ff8f57` | one accent: the present moment, the camera marker, and the one button that starts something |

Lowest measured contrast: text 4.56:1 by day (clay on the ground) and 6.35:1 at night; edges 3.60:1 by day and 4.36:1 at night. Text on a line colour is black or white, whichever reads better.

Colours of bus and train lines, traffic lights and disaster reach are data, not theme. The theme follows day and night in the simulation; the View page can fix it to light or dark.

## Type

Hanken Grotesk, one variable file, weights 400 to 700. Sizes 12, 13, 14, 16, 20 and 28 px. Numbers are tabular, so the clock and the lists do not jump. Sentence case everywhere.

## Shape

- Tiles 14 px, controls and cards 9 px, line codes and map names 5 px. No pills.
- One shadow, only on the cards that lie on the map. No blur, no glass, no gradients.
- A selected control is filled with ink, so the state does not depend on hue.
- Icons are drawn for this project on a 24 px grid. Words stay beside or under them; only turn, tilt, zoom, north, play and close stand alone, with a name for screen readers.

## Pictures

The seven invented attacks are chosen by picture, because their names say little about what they are. The pictures are photos from the simulation itself, 320 x 240, each with its name and reach below it. The real disasters stay a plain list. When an attack starts, the camera frames the attacker, names keep clear of it, and the first move of the map gives the camera back.

## Controls

- Native buttons, inputs, selects and links. Hit area at least 44 px. Focus ring 3 px in ink with a gap in the ground colour.
- Every list has an empty state that names the cause and the next step.
- Keys: `1` to `7` pages, `/` search, `Space` pause, `L` live, `M` transport, `P` places, `H` help, `O` projection, `C` drawing style, `K` miniature look, `I` inspect, `B` names, `V` wind, `N` sound, `U` hide the interface, `Esc` close.

## Miniature look

The map can look like a photo of a scale model: sharp where you look, soft in front and behind, with discs of light at night. The focus follows the pointer, stays on a place after a click, and rides along with a followed vehicle. Interface text is never blurred.

## Flights

The Transport page has a fifth tab, Flights, only on the map with the airport. It lists the aircraft that are there with phase, stand, speed and height, then the next landings and take-offs. A row follows its aircraft. On a phone the aircraft flies above its card, not behind it.

## Honesty

- Bus and train positions come from a timetable. The interface says so wherever they are listed.
- Weather, crowds, queues, flights, damage counts and disasters are simulated and labelled so.
- Real events that hurt people, such as the earthquake of 27 May 2006, are described soberly, with a source and without score or reward.

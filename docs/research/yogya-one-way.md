# One-way streets in Yogyakarta

Sources for the direction rules in the light engine (`ringan/`). Read on 25 December 2026. Directions come from OpenStreetMap; news and city pages were used to check them and to date the rules. No map data was changed.

## The loop around Malioboro

The city turned the streets around Malioboro into a counter-clockwise loop in November 2020 and says it stays in force [1, 2, 3, 4]. All pieces of these streets on the baked map run in the direction below.

| Direction | Streets |
|---|---|
| South | Margo Utomo, Malioboro, Margo Mulyo; Letjen Suprapto on the west side |
| East | Pembela Tanah Air |
| North | Mataram and Suryotomo on the east side; Bhayangkara and Gandekan on the west side |
| West | Abu Bakar Ali, Pasar Kembang, Jlagran Lor |

## Evening closure of Malioboro

Malioboro, Margo Mulyo and a part of Abu Bakar Ali carry the map tag "no motor vehicles 17:00 to 22:00", every day. Trans Jogja, traditional vehicles and emergency services may pass. A car-free night was reported in December 2026 [5]. The plan to close the street all day was postponed on 2 December 2026 [6].

## Streets with a rule by the hour or for cars only

The map marks these with conditional tags, which the first version of the light engine ignored.

| Rule | Streets |
|---|---|
| One-way, except 18:00 to 21:00 | Dagen, Pajeksan, Sosrowijayan |
| One-way only at these hours | Kranggan 06 to 14, Masjid Besar 09 to 21, Mendung Warih 06 to 08, Candrakirana 05 to 15 |
| One-way for cars at these hours | Minggiran 06 to 21, Timoho II 06:00 to 07:30 and 14 to 16 |
| One-way for cars at all hours | Wijilan, Mondorakan, Kemasan, Jagalan, Gambiran, Tukangan, Danurejan, Nyai Ahmad Dahlan, Bimo Kurdo, Bimo Suko, Panembahan Mangkurat, Iromejan, Tuntungan, Abimanyu, Semar, Munir, Tegal Kemuning, Jatempanol, Jembatan Merah I, Sagan GK V and several lanes |

The full list with OpenStreetMap numbers is in `ringan/data/searah.json` (80 ways).

## Bus lines

The lines are rebuilt so that a bus follows the direction of every street. The order of stops was compared with the list published for 2026 [7]; a second list of 23 December 2026 [8] was used to check which lines run.

| Line | Stops in the published order |
|---|---|
| 1B, 2A, 3A, 3B, 4A, 5A, 5B | 100 % |
| 2B | 97 % |
| 4B | 93 % |
| 1A | 89 % |

## Open points

- **Jalan Taman Sari** is described as one-way for four-wheeled vehicles [9], but the page gives no direction and the map has no tag. It stays two-way here. Direction: `UNKNOWN`.
- **UGM line 1** is mapped over two short campus streets (318 m) against their one-way tag. The two entries contradict each other; the line follows its own mapped route.
- **Stops left out:** line 1B at Terminal Condong Catur and Sahid J-Walk, 3A at one unnamed stop, 4A at Halte Pakualaman. They can be reached only by a U-turn or a detour of more than 1.7 km on streets that are not part of the line.
- Nothing was checked on the street itself.

## Sources

1. [Dinas Perhubungan DIY: traffic plan for Malioboro](https://dishub.jogjaprov.go.id/berita/umum/mulai-hari-ini-malioboro-bebas-kendaraan-bermotor-begini-rekayasa-lalinnya)
2. [Joglosemar News, October 2020: streets that became one-way](https://joglosemarnews.com/2020/10/malioboro-bakal-dibebaskan-dari-kendaraan-bermotor-sejumlah-ruas-jalan-jadi-satu-arah/)
3. [IDN Times Jogja: streets that became one-way](https://jogja.idntimes.com/news/jogja/tunggul-damarjati/pedestrianisasi-malioboro-sejumlah-ruas-jalan-jadi-searah)
4. [Tribun Jogja, 2026: the loop stays](https://jogja.tribunnews.com/diy/1218345/jelang-malioboro-full-pedestrian-dishub-kota-yogya-pastikan-skema-giratori-di-ring-1-tetap-bertahan)
5. [Antara, December 2026: car-free night](https://www.antaranews.com/video/5896779/pedestrianisasi-malioboro-masuk-tahap-3-car-free-night-diberlakukan)
6. [Kompas, 2 December 2026: full closure postponed](https://travel.kompas.com/read/2026/12/02/152837527/pemda-diy-batal-terapkan-full-pedestrian-malioboro-pada-akhir-2026)
7. [Kompas TV, 2026: all Trans Jogja routes](https://www.kompas.tv/info-publik/654812/rute-trans-jogja-terbaru-2026-lengkap-semua-jalur)
8. [Harian Jogja, 23 December 2026: stops and routes](https://jogjapolitan.harianjogja.com/r-1283515/tempat-pemberhentian-dan-rute-trans-jogja-23-desember-2026-tarif-mulai-rp2700)
9. [Gerbang Patriot, June 2026: traffic inside the palace walls](https://gerbangpatriot.com/2026/06/18/warga-njeron-beteng-satukan-gagasan-solusi-kemacetan-jogja-mengemuka/)
10. [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors, ODbL

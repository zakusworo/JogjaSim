# What each place sounds like

Used by `ringan/src/tempat-suara.js` (levels, hours, days) and `ringan/bake/suara.mjs` (the synthesised loops). Checked on 25 December 2026 by reading web sources; nobody recorded or listened on site. "Guess" marks what no source confirms.

## Why the old mix was wrong

Street noise followed the number of vehicles on the whole map. The city map always has many, so the yard of the Kraton was as loud as Malioboro, and beaches, temples and forests had no sound of their own. Street noise now counts vehicles within about 300 m of the point the camera looks at, weighted by distance, and walls or a yard take part of it away.

## Sources by place

| Place | What is heard | Basis |
|---|---|---|
| Malioboro, Beringharjo | Market street recording, traffic, horse carriages | The recording `reg_market.mp3` was made on Jalan Malioboro (Eric Desjeux, Radio Aporee) |
| Teras Malioboro 1 and 2 | Angklung group, people talking | Angklung buskers have been kept off the street of Malioboro since February 2023 and were to play in Teras Malioboro 1 and 2 after selection [1]. Hours 16:00 to 21:00: guess |
| Kraton | Gamelan from 10:00 to 12:00, zebra doves, a broom in the early morning, hardly any traffic | Musicians of the palace play in Bangsal Sri Manganti from 10:00 to 12:00 on Monday, Tuesday and Thursday [2]; other days have other performances there [3]. The map plays gamelan every day at that hour. The broom: guess |
| Zebra doves (perkutut) at the Kraton and Puro Pakualaman | Cooing by day | The bird has been the emblem animal of the province since 1992 and is kept in cages at houses [4]. That it is heard at these two palaces: guess |
| Puro Pakualaman | Quiet yard, leaves, doves | Its gamelan plays about once in 35 days [5], so it is left out |
| Masjid Gedhe Kauman | Quiet yard, no bedug | A history of the drum says its bedug was taken away under Ahmad Dahlan [6] |
| Masjid Gedhe Mataram, Kotagede | Kentongan and bedug at the five prayer times | The old bedug is still played at prayer time [7]; the slit drum before it is general custom |
| Kotagede | Small hammers of silversmiths, Monday to Saturday from 8:00 to 16:00 | Silver craft is real [8]; that it is heard at the mosque, and the hours: guess |
| Klenteng Fuk Ling Miau | A bronze bell now and then | Guess |
| Gembira Loka | Siamang, peacock and parrots, visitors from 8:00 to 16:00 | Siamang and peacocks are in the collection; opening hours differ between sources, 8:00 to 16:00 is the most common [9] |
| Prambanan | Gamelan on Tuesday, Thursday and Saturday from 19:30 to 21:00 | The ticket page of the Ramayana ballet, November and December 2026 [10] |
| Bunker Kaliadem, Museum Sisa Hartaku | Jeeps, wind | Jeep tours stop there [11] |
| Parangtritis and the coast to its west | Long ocean waves, 11 to 12 seconds apart | Mean wave period above 10 s, 12.03 s in one series [12] |
| Pantai Timang, Pantai Siung | Heavy waves on rock | Waves reach the gondola at Timang [13]; large waves break on the rocks at Siung [14] |
| Pantai Baron, Pantai Depok, Ngrenehan | Boats in the morning, people | Baron has a fish auction hall [15]; the hours: guess |
| Pine forests of Mangunan and Becici | Wind in the needles | Described for the neighbouring Pengger forest [16] |
| Pantai Jogan | Falling water next to waves | The waterfall drops to the sea; the level is a guess |
| Other places | Wind, leaves, birds, insects, water, few people | Guess from what the place is |

## Left out on purpose

- The call to prayer. A synthetic voice would be disrespectful and wrong. It needs a recording that the mosque and the caller allow.
- Station arrival music. Its rights were not checked, so the station has a recorded announcement and platform noise instead.

## Prayer times

`waktuSalat` works them out from the height of the sun (dawn at -20 degrees, night at -18 degrees, afternoon at one shadow length, two minutes added). For 25 December 2026 it gives 3:57, 11:40, 15:08, 17:58 and 19:15. A published table for the city has 3:58, 11:42, 15:08, 17:59 and 19:15 [17].

## Limits

- The loops are synthesised, not recorded. The gamelan, angklung and theme tunes were made for this project; tunings are one possible set.
- The insects and birds stand for a kind of sound, not for a counted species.
- Loudness was levelled and measured with a program. The balance between places is a judgement.

## Links

1. https://www.detik.com/jateng/jogja/d-6633387/dilarang-di-malioboro-pengamen-angklung-akustik-dikurasi-buat-main-di-tm
2. https://www.balairungpress.com/?p=10437
3. https://tourism.kratonjogja.id/en-US/destination/9-performances-at-srimanganti
4. https://www.detik.com/jogja/berita/d-7056384/mengenal-fauna-dan-flora-identitas-diy-burung-perkutut-dan-pohon-kepel and https://www.goodnewsfromindonesia.id/indonesiana/legenda/burung-perkutut-dan-ketenangan-batin-orang-jawa
5. https://bintangmamo.blogspot.com/2013/06/puro-pakualaman.html (a travel blog)
6. https://nu.or.id/fragmen/upaya-nu-dalam-melestarikan-beduk-P4FDl
7. https://javaisbeautiful.com/?p=2919
8. https://ugm.ac.id/id/berita/3572-budaya-seni-ukir-perak-di-kotagede-terancam-punah/
9. https://www.telkomsel.com/jelajah/jelajah-nusantara/jelajah-jogja/gembira-loka-lokasi-harga-tiket-dan-koleksi-satwa
10. https://ticket.injourneydestination.id/en/ramayana-ballet-prambanan
11. https://www.telkomsel.com/en/jelajah/jelajah-nusantara/jelajah-jogja/lava-tour-merapi-rekomendasi-aktivitas-wisata-seru-di-jogja
12. https://eprints.ums.ac.id/118155/1/Naskah%20Publikasi%20%282%29.pdf
13. https://www.thejakartapost.com/travel/2018/10/03/gunung-kiduls-risky-unique-coastal-tourist-attractions
14. https://www.goodnewsfromindonesia.id/2025/11/19/pantai-siung-menjelajahi-pantai-yang-dikelilingi-tebing-indah-di-pesisir-yogyakarta
15. https://jogja.antaranews.com/berita/718799/gunungkidul-gelar-memetri-jaladri-tingkatkan-konsumsi-ikan
16. https://www.orami.co.id/magazine/hutan-pinus-pengger
17. https://www.liputan6.com/jadwal-sholat/kota-yogyakarta/2026/12

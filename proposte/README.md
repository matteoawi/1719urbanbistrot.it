# 17/19 Urban Bistrot · Due proposte per il sito

## 23 dicembre 2026

- **Sera** · `1.1.0-sera.1` apre con una fotografia dell’aperitivo a piena pagina. Il menù ha un indice laterale su desktop e categorie su due colonne su telefono.
- **Giorno** · `1.1.0-giorno.1` riprende il rosso del logo. La fascia sotto la foto collega i momenti della giornata al menù o alle formule aperitivo.

Entrambe le anteprime mantengono le 170 voci del menù e le sei formule aperitivo del sito 1.0.2. La ricerca comprende anche le descrizioni. La prenotazione permette di scegliere tra WhatsApp e TheFork. I collegamenti esterni sono reali.

## Generazione

Dalla radice del repository con Node.js e FFmpeg disponibili nel PATH:

```sh
node proposte/build.mjs tmp/proposte --portable
```

Aprire `1719-Sera.html` o `1719-Giorno.html` nella directory scelta. La modalità portatile incorpora caratteri e fotografie in ogni pagina e mantiene una cache delle foto ottimizzate in `tmp/foto-proposte`. Senza `--portable` le immagini vengono caricate dal sito pubblico e FFmpeg è facoltativo.

Il generatore legge `menuData` e le formule aperitivo da `index.html`. Gli orari, i contatti e i testi di presentazione sono in `pagina.html` e `build.mjs`. Le immagini arrivano da `media/`, il logo dal file SVG del sito e i font da Fontsource con licenze nella cartella `font/`.

## Ambito delle anteprime

Le proposte sono in italiano, con un aspetto fisso per ciascuna versione. Rimandano a Instagram e Google Maps tramite link. Prima della pubblicazione andranno reintegrati i widget desiderati per traduzione, feed social, mappa e cambio di tema. Il sito pubblico continua a usare il file `index.html` del ramo `main`.

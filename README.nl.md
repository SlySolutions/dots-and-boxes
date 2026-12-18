# Sly Dots and Boxes

**Kamertje verhuren tegen de computer, met hints die kettingen en controle uitleggen, in de browser.**
Eén HTML-bestand: geen account, geen cookies, geen analytics, en er wordt niets naar iemand gestuurd. Te installeren als app en offline te gebruiken. Nederlands en Engels.

Live op https://slysolutions.nl/dots-and-boxes/ (sinds 18 december 2026). Broncode: https://github.com/SlySolutions/dots-and-boxes

*English: see [README.md](README.md). Ontwerpkeuzes: [docs/BESLISSINGEN.md](docs/BESLISSINGEN.md).*

## Wat het is

Het klassieke spel met pen en papier, in het Engels Dots and Boxes. Om de beurt trek je een lijntje tussen twee buurpuntjes. Wie de vierde zijde van een hokje trekt, krijgt het en moet nog een keer. Als alle lijntjes getrokken zijn, wint wie de meeste hokjes heeft.

Het lijkt een spel van geluk en het is een spel van tellen: tegen het eind valt het bord uiteen in kettingen en lussen, en wie als eerste een lange ketting moet openen verliest meestal. Sly Dots and Boxes is gemaakt om precies dat te leren.

## Wat het doet

- Borden van 3 × 3 (om te leren; Meester speelt het perfect), 4 × 4, 5 × 5 (standaard) en 7 × 7 hokjes.
- Tegen de computer, met twee spelers op één scherm, of kijken hoe de computer tegen zichzelf speelt.
- Zes niveaus, elk met één inzicht meer: **Gretig**, **Voorzichtig**, **Zuinig**, **Ketting**, **Controle**, **Meester**.
- Een lijn trekken: druk ergens op het bord en de dichtstbijzijnde lijn verschijnt grijs; schuif voor een andere, laat los om hem te trekken. Dunne lijnen, maar het hele bord is raakvlak. Pijltjes en Enter werken ook.
- **Hint in drie stappen** met een schuif: de stand (wie er met goed spel wint en met hoeveel, de veilige lijnen, de lange-kettingregel), het plan (pakken, twee laten liggen, veilig spelen, de kleinste groep geven, met dat stuk bord gemarkeerd), de lijn.
- **Blundercoach** (standaard aan): na jouw lijn, voor het antwoord. Kost de lijn minstens een hokje, dan zegt hij waarom ("Deze lijn opent een ketting van vijf. Dat kost je 5 hokjes."), laat een betere lijn oplichten en laat je terugnemen.
- **Analyse** na afloop: elke zet met een echte keuze opnieuw doorgerekend, de fouten in een lijst (aantikken springt erheen), en een klein bord van het keerpunt, het moment dat de veilige lijnen op waren, met alle kettingen en lussen in beeld.
- **Kettingen op het bord** (optie): elke groep hokjes die samen zal vallen, gekleurd, met het aantal erin.
- Terug en vooruit door de partij, een deellink naar elke stand, je score per bord en niveau.
- De regels en vier tips op de pagina zelf.
- Thema's: automatisch, licht, donker en nerd, in de stijl van slysolutions.nl. Nerd voegt `chains.parity` toe (puntjes plus lange kettingen, even of oneven, en of de speler aan zet op koers ligt), `engine.log` en 8-bit geluid.

## De engine

Alles staat in `src/engine.js`, eigen werk zonder afhankelijkheden, één functie die ook in een Worker draait.

- **Zoeken.** Alpha-beta met een transpositietabel en steeds dieper zolang de tijd het toelaat. De kennis van kettingen zit in de zetkeuze: een gratis hokje wordt meteen gepakt; aan de staart van een geopende ketting tellen maar twee zetten (pakken, of de laatste twee laten liggen en de controle houden); een ketting of lus hoeft maar op één manier geopend te worden.
- **Een open stand beoordelen.** De resterende veilige lijnen worden in willekeurige volgorde gespeeld (vast zaadgetal per stand), daarna wordt het kettinggevecht doorgerekend: de kleinste groep eerst, en wie pakt houdt de controle door twee hokjes (bij een lus vier) te laten liggen waar dat loont.
- **Niveau 1 tot 3** spelen met vuistregels, 4 tot 6 zoeken met meer diepte en tijd (0,25, 0,7 en 1,8 seconde per zet).

### Gecontroleerd met een volledige telling

`src/count.py` (Python, deelt geen code met de engine) rekent de waarde van elke mogelijke stand van een klein bord uit door alles te tellen. `src/test_engine.py` laat de engine duizenden willekeurige standen per bord oplossen en vergelijkt elke waarde.

| Bord (hokjes) | Getelde standen | Leeg bord (telling) | Engine gelijk aan telling |
|---|---|---|---|
| 1 × 1 | 16 | tweede speler wint met 1 | 4000 van 4000 |
| 1 × 2 | 128 | gelijk | 4000 van 4000 |
| 2 × 2 | 4.096 | eerste speler wint met 2 | 4000 van 4000 |
| 1 × 3 | 1.024 | tweede speler wint met 1 | 4000 van 4000 |
| 2 × 3 | 131.072 | tweede speler wint met 2 | 4000 van 4000 |
| 3 × 3 | 16.777.216 | tweede speler wint met 3 | 1500 van 1500, en vanaf het lege bord zelf: -3 |

Ook 1 × 4, 1 × 5, 3 × 1 en 3 × 2: alles gelijk. Waar de engine zegt dat hij exact rekent, is de lijn die hij kiest altijd een van de beste.

Gepubliceerde waarden voor deze borden waren niet bereikbaar (de resultatenpagina van David Wilson, het artikel van Barker en Korf). Wat wel bekend is voor grotere borden: 4 × 5 is gelijk bij perfect spel (Barker en Korf, 2011) en 3 × 5 is gewonnen voor de tweede speler (Wilson, 2001).

### Niveaus tegen elkaar

`src/test_levels.py` op 5 × 5, twaalf partijen per paar, beide kanten beginnen even vaak.

| Paar | Hoger niveau | Hokjes per partij |
|---|---|---|
| Voorzichtig tegen Gretig | 12 gewonnen | +18,5 |
| Zuinig tegen Voorzichtig | 10 gewonnen, 2 verloren | +9,3 |
| Ketting tegen Zuinig | 12 gewonnen | +7,2 |
| Controle tegen Ketting | 7 gewonnen, 5 verloren | +3,2 |
| Meester tegen Controle, elk met eigen denktijd | 9 gewonnen, 3 verloren | +1,0 |
| Meester tegen Zuinig | 12 gewonnen | +12,0 |

De eerste vijf rijen met 300 ms per zet voor niveau 4 tot 6; de rij Meester tegen Controle met de tijden van de pagina (1,8 en 0,7 seconde). Bij gelijke tijd zijn Controle en Meester ongeveer even sterk: de voorsprong van Meester is het langere zoeken. Tussen sterke spelers wordt een partij vaak met een of twee hokjes beslist.

## Privacy by design

Er wordt niets naar iemand gestuurd. Lettertypen, plaatjes en geluiden zitten in het ene HTML-bestand (ongeveer 205 KB), en de code van de pagina kan geen verbinding maken: de Content Security Policy is `default-src 'none'` zonder `connect-src`, dus de browser zelf houdt tegen dat er iets de pagina verlaat. De engine draait in een Worker uit de eigen code van de pagina (`worker-src blob:`).

Wat de browser wel ophaalt, en alleen uit de eigen map: de pagina, en voor installeren en offline `manifest.webmanifest`, `sw.js` en drie pictogrammen. De deelafbeelding `og-image.png` wordt opgehaald door apps die een linkvoorbeeld tonen, niet door de pagina.

- Instellingen, de lopende partij en je score staan in de lokale opslag van de browser (`slydotsandboxes_v1`). Het thema (`bb_theme`) deelt de pagina met de andere Sly-apps.
- Een deellink draagt de partij na de `#`; dat deel stuurt een browser nooit naar een server. Een beschadigde of verzonnen link wordt geweigerd of gelezen als een speelbare partij.

## Getest

- `python3 src/kit/check.py`: opent de gebouwde pagina in Chrome zonder venster. Geen fouten, elk verzoek naar de eigen map, alle thema's op 375 pixels zonder zijwaarts schuiven en met de kop op één regel, beide talen, offline, de knop voor een nieuwe versie, en de eigen speltest (`src/check.js`): een lijn met een vinger, het antwoord uit een Worker, de hint in drie stappen, terug en vooruit, de deellink, de coach die een lijn tegenhoudt die een ketting opent (en terugneemt), en een hele partij computer tegen computer met analyse.
- `python3 src/test_engine.py`: de engine tegen de volledige telling (hierboven). Gebruikt de tabellen van `src/count.py` in `tables/` (tot 2 × 3 maakt de test ze zelf; voor 3 × 3 eerst `python3 src/count.py 3 3 tables/3x3.bin`, ongeveer een minuut en 16 MB).
- `python3 src/test_games.py`: zestig willekeurige partijen door de pagina op alle vier de borden: beurten na een gesloten hokje, de stand op de pagina, elk hokje een eigenaar aan het eind, terug naar het begin en vooruit naar het eind, de partij in de opslag, deellinks opnieuw geopend, en beschadigde links.
- `python3 src/test_levels.py`: de niveaus tegen elkaar op 5 × 5.
- De kop gemeten op 320, 360 en 375 pixels in alle thema's en beide talen: één regel.

Niet getest: tekenen met een vinger op een echte telefoon (pointer events, getest met nagebootste aanraking en een venster op telefoonmaat).

## Bouwen

```
python3 src/make_icon.py --sheet
python3 src/make_og.py
python3 src/build.py
python3 src/kit/check.py --shots docs/shots
```

`build.py` schrijft `site/dots-and-boxes/` (index.html, sw.js, manifest.webmanifest, .htaccess) uit `src/game.json`, de eigen bestanden en de kopie van de Sly-bouwdoos in `src/kit/`. `src/design_shots.py` maakt `docs/design.png`, de beelden van het ontwerp.

## Licentie

CC BY-NC-SA 4.0, zie [LICENSE](LICENSE) en [NOTICE](NOTICE); naam en logo uitgezonderd. Lettertypen: Manrope en Space Mono (SIL Open Font License 1.1). Kamertje verhuren zelf is een klassiek spel zonder eigenaar.

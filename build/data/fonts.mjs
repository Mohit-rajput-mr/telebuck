/* key: [family, heading weight, css2 axis part, letter-spacing, body family, line-height tweak?] */
const F = `
anton|Anton|400||0.005|Barlow
alfa|Alfa Slab One|400||-.02|Work Sans
archivob|Archivo Black|400||-.045|Archivo
arvo|Arvo|700|wght@700|-.03|Work Sans
audiowide|Audiowide|400||-.03|Exo 2
albert|Albert Sans|800|wght@800|-.045|Albert Sans
abril|Abril Fatface|400||-.02|Karla
bagel|Bagel Fat One|400||-.02|Nunito
baloo|Baloo 2|800|wght@800|-.03|Baloo 2
baloob|Baloo Bhai 2|800|wght@800|-.03|Mulish
bangers|Bangers|400||.01|Rubik
barlow|Barlow Condensed|700|wght@700|-.02|Barlow
bevan|Bevan|400||-.03|Public Sans
bigsh|Big Shoulders Display|800|wght@800|-.01|IBM Plex Sans
bitter|Bitter|700|wght@700|-.03|Bitter
blackops|Black Ops One|400||-.01|Saira
bodoni|Bodoni Moda|500|wght@500|-.035|Jost
bowlby|Bowlby One|400||-.03|Archivo
bricolage|Bricolage Grotesque|800|wght@800|-.05|Bricolage Grotesque
bungee|Bungee|400||-.03|Barlow
bungees|Bungee Inline|400||-.02|Rubik
caprasimo|Caprasimo|400||-.02|DM Sans
cardo|Cardo|400||-.03|Karla
chakra|Chakra Petch|700|wght@700|-.04|Chakra Petch
chakrab|Quantico|700|wght@700|-.05|Inter Tight
chango|Chango|400||-.04|Nunito
cherry|Cherry Bomb One|400||-.01|Nunito
chewy|Chewy|400||.0|Mulish
cinzel|Cinzel|500|wght@500|-.03|Cormorant Garamond
cinzeld|Cinzel Decorative|700|wght@700|-.03|Lora
climate|Climate Crisis|400||-.03|Space Grotesk
comfort|Comfortaa|700|wght@700|-.05|Nunito
cormi|Cormorant Infant|500|wght@500|-.03|Jost
cormorant|Cormorant Garamond|500|wght@500|-.03|Jost
cormsc|Cormorant SC|600|wght@600|-.02|EB Garamond
darker|Darker Grotesque|900|wght@900|-.05|Darker Grotesque
dela|Dela Gothic One|400||-.04|Archivo
dmmono|DM Mono|500|wght@500|-.06|DM Sans
dmsans|DM Sans|800|wght@800|-.05|DM Sans
ebg|EB Garamond|500|wght@500|-.03|EB Garamond
encode|Encode Sans Expanded|800|wght@800|-.04|Encode Sans
epilogue|Epilogue|700|wght@700|-.05|Epilogue
exo|Exo 2|700|wght@700|-.04|Exo 2
familjen|Familjen Grotesk|700|wght@700|-.06|Familjen Grotesk
faster|Faster One|400||-.01|Barlow
figtree|Figtree|800|wght@800|-.045|Figtree
forum|Forum|400||-.03|Mulish
fredoka|Fredoka|600|wght@600|-.03|Fredoka
gilda|Gilda Display|400||-.03|Source Sans 3
gildad|Bellota|700|wght@700|-.03|Bellota Text
gloock|Gloock|400||-.03|Figtree
gochi|Gochi Hand|400||-.01|Nunito
gradu|Graduate|400||-.04|Roboto Condensed
grandst|Grandstander|800|wght@800|-.04|Nunito
gupter|Gupter|700|wght@700|-.03|Alegreya Sans
haken2|Inter Tight|800|wght@800|-.055|Inter Tight
hanken|Hanken Grotesk|700|wght@700|-.05|Hanken Grotesk
ibmmono|IBM Plex Mono|600|wght@600|-.07|IBM Plex Sans
ibmsans|IBM Plex Sans|700|wght@700|-.045|IBM Plex Sans
instsans|Instrument Sans|700|wght@700|-.05|Instrument Sans
instser|Instrument Serif|400||-.025|Instrument Sans
instser2|Gowun Batang|700|wght@700|-.05|Gowun Dodum
italiana|Italiana|400||-.02|Montserrat
jetbrains|JetBrains Mono|700|wght@700|-.07|Inter Tight
josefin|Josefin Sans|600|wght@600|-.04|Josefin Sans
jost|Jost|400|wght@400|-.045|Jost
kanit|Kanit|600|wght@600|-.04|Kanit
krona|Krona One|400||-.07|Red Hat Text
kumar|Kumar One|400||-.03|Barlow
lato|Lato|900|wght@900|-.045|Lato
leaguegothic|League Gothic|400||-.005|Libre Franklin
lexend|Lexend|600|wght@600|-.05|Lexend
librebask|Libre Baskerville|400||-.045|Source Serif 4
librecas|Libre Caslon Display|400||-.03|Libre Franklin
librecasT|Libre Caslon Text|400||-.04|Libre Caslon Text
lilita|Lilita One|400||-.01|Nunito Sans
limelight|Limelight|400||-.02|Josefin Sans
lobster|Lobster|400||-.01|Lora
lora|Lora|600|wght@600|-.035|Lora
marcellus|Marcellus|400||-.03|Mulish
merriw|Merriweather|700|wght@700|-.04|Merriweather Sans
michroma|Michroma|400||-.06|Saira
monoton|Monoton|400||-.02|Urbanist
monument|Bebas Neue|400||.0|Space Mono
mpr|M PLUS Rounded 1c|800|wght@800|-.05|M PLUS Rounded 1c
mulish|Mulish|800|wght@800|-.045|Mulish
newsreader|Newsreader|500|wght@500|-.035|Newsreader
nunito|Nunito|900|wght@900|-.04|Nunito
onest|Onest|700|wght@700|-.045|Onest
orbitron|Orbitron|700|wght@700|-.04|Titillium Web
oswald|Oswald|700|wght@700|-.02|Oswald
oxanium|Oxanium|700|wght@700|-.05|Sarabun
parisienne|Rosarivo|400||-.04|Karla
passion|Passion One|700|wght@700|-.01|Rubik
pathway|Pathway Extreme|800|wght@800|-.05|Pathway Extreme
playfair|Playfair Display|500|wght@500|-.035|Karla
playpen|Playpen Sans|800|wght@800|-.05|Playpen Sans
plusj|Plus Jakarta Sans|800|wght@800|-.05|Plus Jakarta Sans
poppinsb|Poppins|700|wght@700|-.055|Poppins
prata|Prata|400||-.035|Raleway
publics|Public Sans|800|wght@800|-.045|Public Sans
quicksand|Quicksand|700|wght@700|-.045|Quicksand
recoleta|Fraunces|600|wght@600|-.04|Fraunces
redhat|Red Hat Display|900|wght@900|-.055|Red Hat Text
righteous|Righteous|400||-.02|Titillium Web
rozha|Rozha One|400||-.02|Hind
rubikmono|Rubik Mono One|400||-.08|Rubik
rye|Rye|400||-.02|Alegreya
saira|Saira Extra Condensed|800|wght@800|-.01|Saira
sairac|Saira Stencil One|400||-.03|Saira
shippori|Shippori Mincho|600|wght@600|-.03|Zen Kaku Gothic New
shrik|Shrikhand|400||-.02|Poppins
sixcaps|Six Caps|400||.005|Montserrat
sixcaps2|Antonio|700|wght@700|-.03|Inter Tight
sniglet|Sniglet|800|wght@800|-.03|Varela Round
sora|Sora|700|wght@700|-.055|Sora
sourceserif|Source Serif 4|600|wght@600|-.035|Source Serif 4
spaceg|Space Grotesk|700|wght@700|-.055|Space Grotesk
spacemono|Space Mono|700|wght@700|-.08|Space Grotesk
spectral|Spectral|500|wght@500|-.035|Spectral
staat|Staatliches|400||-.005|Barlow
syncop|Syncopate|700|wght@700|-.08|Raleway
syne|Syne|700|wght@700|-.05|Manrope
teko|Teko|700|wght@700|-.02|Hind
tenor|Tenor Sans|400||-.045|Tenor Sans
titan|Titan One|400||-.02|Fredoka
titanone|Luckiest Guy|400||-.01|Nunito
tomorrow|Tomorrow|700|wght@700|-.05|Tomorrow
unboundedl|Unbounded|500|wght@500|-.055|Manrope
urbanist|Urbanist|800|wght@800|-.045|Urbanist
varela|Varela Round|400||-.055|Varela Round
vollkorn|Vollkorn|700|wght@700|-.035|Vollkorn
yeseva|Yeseva One|400||-.03|Josefin Sans
younsg|Young Serif|400||-.035|Work Sans
zendots|Zen Dots|400||-.06|Exo 2
zenold|Zen Old Mincho|600|wght@600|-.03|Zen Kaku Gothic New
zilla|Zilla Slab|700|wght@700|-.035|Zilla Slab`;
const ONE = new Set(['Tenor Sans', 'Varela Round', 'Gowun Dodum']);
const P = s => s.replace(/ /g, '+');
export const FONTS = Object.fromEntries(F.trim().split('\n').map(l => { const [k, fam, w, ax, ls, body] = l.split('|'); const b = 'family=' + P(body) + (ONE.has(body) ? '' : body === 'Bellota Text' || body === 'Libre Caslon Text' || body === 'Space Mono' ? ':wght@400;700' : /^(Barlow|Poppins|Kanit|Chakra Petch|Hind|Spectral|Tomorrow|Sarabun|Zilla Slab|Zen Kaku Gothic New|M PLUS Rounded 1c|Lato|Titillium Web|Alegreya Sans)$/.test(body) ? (body === 'Titillium Web' ? ':wght@400;600;700' : body === 'Lato' ? ':wght@400;700' : /Zen Kaku|M PLUS|Alegreya/.test(body) ? ':wght@400;500;700' : ':wght@400;500;600;700') : ':wght@400;500;600;700'); let q; if (fam === body && ax) { const W = [...new Set([...(b.match(/@(.*)/)?.[1].split(';') || []), w])].sort(); q = 'family=' + P(fam) + ':wght@' + W.join(';'); } else q = 'family=' + P(fam) + (ax ? ':' + ax : '') + '&' + b; return [k, { fam, w: +w, ls: ls + 'em', body, q }]; }));

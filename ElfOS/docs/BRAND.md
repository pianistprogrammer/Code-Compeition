# ElfOS identity

**ElfOS — North Pole Command Center.** Tagline: **Making Christmas happen.**

A carefully kept field atlas on a Chief Elf's desk: evergreen command chrome, winter ivory surfaces, editorial typography, and precise operational details. The original vector map is drawn from the simulation graph.

## Reusable assets

- public/brand/mark.svg: original North Star above branching evergreen chevrons; also the favicon.
- public/brand/wordmark.svg: vector lettering and mark for video titles.
- src/components/Brand.tsx: responsive wordmark and North Star symbol.
- src/components/WorldArt.tsx: original panoramic polar-night HeroArt and re-exports of the current terrain/landmarks.
- src/components/AtlasArt.tsx: current AtlasTerrain and Landmark illustrations, mountains, forest, settlements and illuminated headquarters.
- src/components/WorldMap.tsx: accurate roads, routes, incidents, layers and inspection targets over the illustrated world; MapUnits.tsx supplies crew and sleigh symbols.
- src/features/Headquarters.tsx: original rendered Avatar portraits and twelve profile definitions. These are code/SVG assets, not standalone bitmap files.

Preserve mark proportions and give it half its width in clear space. The standalone star denotes North Star intelligence. Action icons use Lucide's consistent line style.

| Role | Color |
|---|---|
| Polar Night | #091B17 |
| Evergreen | #14372D |
| Pine Forest | #215B48 |
| North Star Gold | #DBB878 |
| Winter Ivory | #F5F0E4 |
| Working paper | #F5F4ED |
| Goblin Alert | #AC4545 |
| Polar sky | #071E2B |
| Deep river | #163B51 |
| Snow light | #EEF5EA |
| Window glow | #FFD98C |

Gold signals guidance. Red denotes threat/error and is supported by words or symbols. Secondary text uses darker variants for readable contrast; styles.css defines exact combinations.

The light workspace contrasts with the polar-night hero and cool illustrated atlas. Additional blue-green tones belong to the world, not every application surface. Keep the map's graph coordinates fixed; artwork can vary beneath the operational overlays. Bellhaven's clock tower, Aurora Post's observatory, Wonderworks' workshop, and Candlelight Harbor's lighthouse distinguish places without repeating one village symbol. Forest clusters leave roads and settlement labels clear. The hero is atmospheric artwork; the atlas is the geographically authoritative view.

Phase 2 presentation rules live in immersive.css. Use quiet aurora movement, route motion only for travelling missions, and pulses only on actual threat zones. Reduced-motion settings disable these effects.

Manrope is the interface voice, Fraunces warms titles and key numbers, JetBrains Mono identifies operational codes and time. Fonts are bundled through Fontsource; preserve font licenses when redistributing individual assets.

Use generous spacing, thin dividers, restrained corners, clear primary actions, keyboard focus, and meaningful movement. Native dialogs support focus management and Escape. Respect reduced motion. Product copy is English and fictional.

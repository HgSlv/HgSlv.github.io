# HgSlv CV

Personal CV of Hugo da Silva, built on a 3D solar-system scene (Three.js, Vite, TypeScript). See it live at <https://hgslv.github.io>.

Big shoutout to the folks over at [SuboptimalEng's three-js-games](https://github.com/SuboptimalEng/three-js-games.git) for their awesome Three.js example.

Earth has company too: the Moon (true distance, tidally locked) plus the ISS and Hubble, with their models scaled up so you can spot them. Move between CV sections with the arrows beside the dots, scroll, the arrow or PageUp/PageDown keys, or a vertical swipe; drag to orbit sideways. The "Full CV" button shows everything as one document.

Around them swarm all ~17,000 active satellites (blue: low orbit, green: medium, orange: geostationary), from a [CelesTrak](https://celestrak.org) snapshot. Refresh it with `node scripts/update-satellites.mjs`.

The Earth, Moon, Sun, Mercury and stars textures are from [Solar System Scope](https://www.solarsystemscope.com/textures/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The Mars and Venus textures come from the three-js-games example above.

The city stops use two models from Sketchfab, each compressed for the web and licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):

- Lisbon is based on ["BELEM TOWER"](https://sketchfab.com/3d-models/belem-tower-686ffa6058b841cdb3f8e4f3e48e4e22) by [juanv.0193](https://sketchfab.com/juanv.0193).
- Hamburg's ship is based on ["Low Poly Cargo Ship"](https://sketchfab.com/3d-models/low-poly-cargo-ship-ca994ce3a1a747e081f110e62cbbc774) by [muyayaconcept](https://sketchfab.com/muyayaconcept).

The Milky Way illustration at the end of the journey is "A Roadmap to the Milky Way" (artist's concept, ssc2008-10a) by NASA/JPL-Caltech/R. Hurt (SSC-Caltech), from the [Spitzer Space Telescope image gallery](https://www.spitzer.caltech.edu/image/ssc2008-10a-a-roadmap-to-the-milky-way), cropped and downsized. Spitzer's [image use policy](https://www.spitzer.caltech.edu/page/image-use-policy) allows use for any purpose without prior permission, with the credit line "Courtesy NASA/JPL-Caltech" and no implied NASA, JPL or Caltech endorsement.

## Getting Started

```bash
npm install
npm run dev
npm run verify
```

## License

Shield: [![CC BY-NC-SA 4.0][cc-by-nc-sa-shield]][cc-by-nc-sa]

This work is licensed under a
[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License][cc-by-nc-sa].

[![CC BY-NC-SA 4.0][cc-by-nc-sa-image]][cc-by-nc-sa]

[cc-by-nc-sa]: http://creativecommons.org/licenses/by-nc-sa/4.0/
[cc-by-nc-sa-image]: https://licensebuttons.net/l/by-nc-sa/4.0/88x31.png
[cc-by-nc-sa-shield]: https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg

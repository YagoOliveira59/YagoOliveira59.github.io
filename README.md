# Yago Oliveira · Case studies

Static site served by GitHub Pages at **https://yagooliveira59.github.io/**.

| Path | Page |
|---|---|
| `/` | Index of the case studies |
| `/security-platform/` | Security engineering platform |
| `/device-platform/` | Multi-tenant SaaS for connected devices |

Plain HTML with no build step. The home page has its own styles (`site.css`, `menu.css`) and scripts (`scene.js` for the drawing, `lens.js` for the lens over it, `build.js` and `build.css` for the scene that puts the system together, `scroll.js` for the scroll effects, `site.js` for the device demo, `menu.js` for the menu, `peek.js` to bring the header back at the top edge of the screen). The case studies add `case.css` and `case.js` to it. All three pages use `rail.css` and `rail.js` for the scale that stands in for the scrollbar when there is a mouse: each section names its topic in `data-topic`. The font files in `fonts/` are Host Grotesk, under the SIL Open Font License. Each `og.png` is the link-preview image for its page. The projects themselves live in private repositories.

© 2026 Yago Oliveira. All rights reserved.

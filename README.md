# tahmidxp96.github.io

The personal website of **Md. Tahmid Hassan Khan**, an agricultural engineer from Bangladesh.

**Live site: [tahmidxp96.github.io](https://tahmidxp96.github.io/)**

The site covers my research on sensor-based irrigation control, low-cost field sensing and crop yield modelling, along with my work experience, publications, awards and volunteering. I'm looking for an MS or PhD position, and the site is the quickest way to see what I've done.

## What's on the site

- **Research:** where my work is heading, toward irrigation controllers that learn their decisions on the device.
- **Skills:** the tools and methods I use in the field and in the lab.
- **Featured work:** my undergraduate thesis, an ultrasonic, sensor-driven irrigation controller, shown as a diagram that steps through how the system works as you scroll.
- **Projects:** an alternate wetting and drying (AWD) field simulation that plays out a Boro rice season, and CropPred, a district-level rice yield and production forecasting dashboard.
- **Hobby projects:** Shobdo Vandar (Kindle dictionaries), the AULA S75 Pro Web Driver and Beltoile (casts a Mac to a TV), each linked to its own site and repository.
- **Publications:** papers and a poster.
- **Experience:** jobs and roles, with tenure figures that stay current on their own.
- **Background:** awards, toolkit and volunteering.
- **Contact:** email, plus a CV on request.

## Technology stack

The site is deliberately simple. There is no framework, no build step and no package manager.

| Layer | What it uses |
| --- | --- |
| Markup | One hand-written HTML5 page (`index.html`) with semantic sections, Open Graph tags and a skip link |
| Styling | Plain CSS (`assets/css/style.css`) with custom properties, responsive breakpoints, and support for `prefers-reduced-motion`, `prefers-contrast` and `prefers-reduced-transparency` |
| Scripting | Vanilla JavaScript (`assets/js/main.js`) with no dependencies |
| Graphics | Inline SVG, including a hero landscape generated from a seeded random number so it looks the same on every visit |
| Fonts | Google Fonts: Instrument Serif, Geist, Geist Mono, and Noto Serif Bengali for the Bangla text |
| Hosting | GitHub Pages, served from the `main` branch |

### Interactive details

Everything below is written in plain JavaScript using browser APIs such as `IntersectionObserver` and `requestAnimationFrame`:

- Scroll-linked effects: parallax, a reading progress bar and reveal-on-scroll animations
- Headings that split into words for staggered reveals, and numbers that count up
- The thesis system diagram, which walks through each part of the controller as you scroll
- Animated project scenes for the AWD simulation and the CropPred dashboard
- "Shobdo Vandar", where Bangla and English words scramble into each other
- A sliding details sheet for longer content, an image lightbox and a sponsor logo marquee
- A live clock in Bangladesh time (Asia/Dhaka)
- A floating button that takes you back to where you were after jumping to a section
- Looping animations pause when they scroll off screen, and motion is reduced or switched off when the visitor's system asks for it

## Project structure

```
.
├── index.html            # the whole site, one page
├── robots.txt            # points search engines to the sitemap
├── sitemap.xml
└── assets/
    ├── css/style.css     # all styles
    ├── js/main.js        # all interactions
    ├── favicon.svg
    ├── og-image.jpg      # preview picture for shared links
    ├── logos/            # logos of organisations named on the site
    └── thesis/           # photos and figures from the thesis project
```

## Running it locally

There is nothing to install. Clone the repository and open `index.html` in a browser, or serve the folder so it behaves exactly like the live site:

```bash
git clone https://github.com/tahmidxp96/tahmidxp96.github.io.git
cd tahmidxp96.github.io
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deployment

GitHub Pages publishes the site automatically whenever changes land on `main`. The CSS and JavaScript links in `index.html` carry a `?v=` version string; bump it after editing those files so visitors don't get a stale cached copy.

## Contact

Email [tahmidxp96@gmail.com](mailto:tahmidxp96@gmail.com), or use the contact section on the [site](https://tahmidxp96.github.io/#contact).

The text, photos and images in this repository are my own work, or belong to the organisations shown, and aren't licensed for reuse.

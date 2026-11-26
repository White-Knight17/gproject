<div align="center">

# G·Production

**One roof for software that only runs where it belongs: on Linux.**

A public showcase for a suite of native desktop applications — built in the open,
documented honestly, and designed to be looked at, not skimmed.

[![Status](https://img.shields.io/badge/status-in%20progress-d4af6a?style=flat-square)](#status)
![Platform](https://img.shields.io/badge/platform-Linux-7ec8b8?style=flat-square)
![Angular](https://img.shields.io/badge/Angular-22-c0525c?style=flat-square)
![Tailwind](https://img.shields.io/badge/Tailwind-4-0b1214?style=flat-square)
![i18n](https://img.shields.io/badge/i18n-EN%20%7C%20ES-d4af6a?style=flat-square)
![Tests](https://img.shields.io/badge/tests-vitest-7ec8b8?style=flat-square)

[The idea](#the-idea) ·
[The suite](#the-suite) ·
[The first resident](#the-first-resident-g-music) ·
[Design language](#design-language) ·
[How it is built](#how-it-is-built) ·
[Run it](#run-it) ·
[Status](#status)

</div>

---

## The idea

Most software is written for everyone, which is why it feels like it was written for
no one. This project goes the other way: **Linux-exclusive applications**, built for
the desktop they actually live on — the compositor, the audio stack, the file system
the user already has.

`G·Production` is the roof over that suite. It is not a framework and not a startup:
it is a front door. One page that presents each application properly — what it does,
what it really ships today, what is coming, and how to get in touch with the person
who builds it.

> **Why a site at all?** Because shipped software deserves a presentation that matches
> the craft inside it. A README is evidence; a front door is an invitation.

Three principles hold the whole thing together:

| | Principle | What it means in practice |
| :-- | :-- | :-- |
| 🐧 | **Linux is the feature** | No lowest-common-denominator compromises to please other platforms. |
| 🔍 | **Claims are traceable** | Every capability on the page cites the file in the product repo that proves it. |
| 🎭 | **Nothing is faked** | Pending screenshots are labelled pending. Contact addresses are not invented. |

---

## The suite

`G·Production` grows by addition, not by rewrite. The first resident is a real,
shipping application; the next ones get the same treatment.

| Application | What it is | Status |
| :-- | :-- | :-- |
| **G-Music** | A native Linux music player for people who own their files | `v3.0.0` shipping |
| *Next program* | Not announced | `planned` |

<!-- The suite is a list. Adding a program means adding one entry to the catalog in
     src/app/infrastructure/showcase-catalog.ts — no component changes. -->

---

## The first resident: G-Music

A desktop player built with **Tauri 2**, a **Rust** audio core (rodio, symphonia,
lofty) and an **Angular 22** interface. Local-first: it walks your music folders,
reads the tags, keeps the covers and plays through your own device. Navidrome /
OpenSubsonic is an extension you can turn on, never a requirement.

<div align="center">

| Capability | Detail |
| :-- | :-- |
| **Library** | Folder scan, tag parsing, album covers, artist rail, sortable track table |
| **Your audio device** | Exclusive mode via libasound, device selection, multichannel downmix |
| **Ratings that select** | The star rating drives search and what plays next |
| **Collections with memory** | Playlists, smart playlists, play history, skip counters |
| **Tag editor** | Cover, custom tags and sort order, in place |
| **Send To** | Convert a copy for another device, or sync it |
| **Transport detail** | Waveform envelope, shuffle, bookmarks, <kbd>Ctrl</kbd>+<kbd>P</kbd> |
| **Two decks** | DJ view with crossfader and an Auto-DJ rule set |
| **Sound** | Equalizer, crossfade, exclusive output |
| **18 themes** | Night by default — Tokyo Night, Gruvbox, Nord, Kanagawa, C64 and more |

</div>

Ships as **Flatpak** (`org.duckdns.whitegitea.GMusic`, GNOME runtime 51), **`.rpm`** and
**`.AppImage`** — Linux only, on purpose.

→ Source and full changelog: [`white-knight17/G-Music`](https://white-gitea.duckdns.org/white-knight17/G-Music)

---

## Design language

The identity comes from the project's own marks — an illuminated **`G`** interlaced
with a celadon **treble clef** and an oxblood rose, and an engraved `G` plate in the
style of a botanical print. The site is built as an **art-nouveau playbill**: arches,
double gold rules, aged-paper grain, and serif type that behaves like print.

<div align="center">

![](https://img.shields.io/badge/-%230b1214-0b1214?style=for-the-badge)
![](https://img.shields.io/badge/-%23d4af6a-d4af6a?style=for-the-badge)
![](https://img.shields.io/badge/-%237ec8b8-7ec8b8?style=for-the-badge)
![](https://img.shields.io/badge/-%23c0525c-c0525c?style=for-the-badge)
![](https://img.shields.io/badge/-%23ece3d1-ece3d1?style=for-the-badge)

`ink #0b1214` · `gold #d4af6a` · `celadon #7ec8b8` · `oxblood #c0525c` · `paper #ece3d1`

</div>

| Decision | Choice |
| :-- | :-- |
| Themes | **Dark by default**, warm-paper light theme, persisted, no flash on load |
| Type | Serif oldstyle for voice, monospace for technical detail |
| Motion | Reveals, staggered entrances, an emblem that draws itself — all honouring `prefers-reduced-motion` |
| Language | **EN / ES**, switchable in place, choice persisted |
| Exploration | Six artboards in [`design/g-music-showcase/`](design/g-music-showcase/) — artboard `06` is the chosen direction |

---

## How it is built

Clean architecture with the arrow pointing inward. Presentation never reaches for
data directly; it asks the application layer, which knows the domain, which knows
nothing about Angular.

```mermaid
flowchart TD
    subgraph pr["presentation"]
        P1["components · .html templates"]
    end
    subgraph ap["application"]
        A1["ThemeService · LanguageService"]
    end
    subgraph dom["domain"]
        D1["models · pure helpers"]
    end
    subgraph inf["infrastructure"]
        I1["bilingual content catalog"]
    end

    P1 -->|resolves copy, reads state| A1
    A1 -->|pure functions| D1
    I1 -->|typed data| A1
    D1 -.->|types only| P1
```

Two rules are not negotiable:

1. **Logic in `.ts`, markup in `.html`.** No inline `template:` or `styles:` blocks.
2. **Templates never hardcode copy.** Every string resolves through the catalog in both
   languages, so a missing translation is a failing test, not a Spanish page with three
   English sentences in it.

| Layer | Responsibility |
| :-- | :-- |
| `src/app/domain/` | Models and pure helpers. No Angular, no DOM, no HTTP. |
| `src/app/application/` | Signals and services: theme, language, resolved content. |
| `src/app/infrastructure/` | The single typed content catalog (EN + ES). |
| `src/app/presentation/` | Components, templates and their scoped styles. |

**Stack:** Angular 22 (standalone, signals, zoneless) · Tailwind CSS 4 · TypeScript ·
Vitest + jsdom · **bun** as the package manager of record.

---

## Run it

```bash
bun install          # dependencies
bun run start        # dev server on http://localhost:4200
bun run test         # unit tests (Vitest, jsdom)
bun run build        # production bundle into dist/
```

<details>
<summary><b>Constraints worth knowing before you touch anything</b></summary>

<br>

- **TypeScript stays on `~6.0.x`.** `@angular/compiler-cli@22.3.0` requires
  `>=6.0 <6.1`; a newer TypeScript makes `ng build` fail before it compiles a line.
- **bun is the lockfile of record.** Mixing managers is how `node_modules` drifts.
- **The brand is `G·Production`.** `G Desktop` is reserved for a future application and
  must not appear in this site.
- **Placeholders stay labelled.** Media slots say *pending* until real captures exist;
  contact channels point at an in-page note until real addresses are supplied.
- **`design/` is reference, not source.** Artboards are self-contained exploration;
  only the chosen one is implemented.

</details>

---

## Status

| Area | State |
| :-- | :-- |
| Page composition (hero, emblem, specimen, capabilities, roadmap, contact) | ✅ landed |
| Theme system, dark default + light, persisted without flash | ✅ landed |
| Bilingual EN/ES with document language and persistence | ✅ landed |
| Content model ready for a second application | ✅ landed |
| Screenshots and screen recording | ⏳ being captured |
| Real contact channels | ⏳ pending from the owner |
| Public deployment | ⏳ not yet |

The written spec, the decisions and the requirement history live in
[`odd/tasks/g-music-showcase.md`](odd/tasks/g-music-showcase.md); the durable context
for anyone (human or agent) working in this repo is [`AGENTS.md`](AGENTS.md).

---

## Contact

Interested in a Linux desktop app, or in hiring the developer behind this one?
Open an [issue](https://white-gitea.duckdns.org/white-knight17/g-project/issues) and say
hello — direct channels are being wired into the contact section of the site.

<div align="center"><sub>

Built in the open · Linux only, on purpose

</sub></div>

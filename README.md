# Priyanshu Nishad — Video Editing & Motion Graphics Portfolio

A bespoke, motion-driven portfolio website for **Priyanshu Nishad** (Video Editor | Motion Graphics Designer | Content Creator, Bengaluru, Karnataka).

## Architecture & Visual Experience

1. **Opening Experience (Reference 1)**:
   - Animated editorial preloader (`000%` – `100%`) assembling a 3D cylindrical ring of video cards.
   - Smooth reveal into a golden-hour cloudscape with floating golden specks and an interactive **3D curved perspective carousel** of 12 featured reels (drag/touch to orbit, mouse parallax, hover inline preview + metadata pill, click to open full-screen player).
   - Bottom editorial summary strip with category filter links and verified asset counts.

2. **Seamless Bidirectional Scroll Transition**:
   - Powered by **GSAP ScrollTrigger** + **Lenis** smooth scrolling.
   - Pinned scroll-scrubbed morph transitions the 3D sky carousel into the warm stone editorial sheet via `clip-path` reveal, cross-fading the sticky editorial top bar and gliding Priyanshu's transparent portrait over a giant kinetic watermark. Scrolling up reverses every animation cleanly.

3. **Editorial Continuation (Reference 2)**:
   - **About & Resume**: Transparent studio-cleaned monochrome portrait merged into `#D0D1CB`, discipline tags, staggered headline, and full Resume modal.
   - **Selected Visual Storytelling Panels**: 4 full-width editorial cards with lazy-loaded inline muted video playback and full-screen modal trigger.
   - **Interactive Services**: Hover/click switcher (`Promotional Ads`, `Reels & Shorts`, `Motion Graphics`, `Color & Sound`) driving a live video preview window.
   - **Craft & Capabilities Deck**: High-contrast dark band with `PREV` / `NEXT` switcher presenting verified resume project scopes, education (IFIM College, Bengaluru), and core technical toolkit.
   - **Creative Collage & All Reels Pop-Up**: Asymmetric bento collage plus an **All Reels** category pop-up modal (`ALL REELS` in the nav, hero, collage, and contact) filtering all **33 downloaded Google Drive videos** with generated poster thumbnails and lazy-loaded previews.
   - **Contact Studio Panel**: Working contact form (`mailto:` integration), one-click copy email, LinkedIn/Drive links, and verified education & availability details.

## Project Structure

```text
Priyanshu-Portfolio/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── data.js          # All 33 mapped video titles, series, durations & resume data
│   ├── carousel3d.js    # Interactive 3D perspective card ring & scroll exit
│   ├── player.js        # Full-screen modal video player, controls & lazy inline previews
│   ├── animations.js    # Preloader, particles, Lenis, pinned ScrollTrigger transitions
│   └── main.js          # Hydration, services switcher, craft deck, vault filters & form
└── assets/
    ├── images/
    │   ├── hero-sky.jpg
    │   └── priyanshu-portrait.png
    ├── thumbnails/      # 33 crisp poster frames generated from local videos
    ├── videos/          # 33 H.264 MP4 edits downloaded from Google Drive
    └── video_manifest.json
```

## Running Locally

Because browsers enforce CORS/range rules cleanly over HTTP for `<video>` seeking and thumbnails, serve the folder using any static HTTP server:

```bash
cd Priyanshu-Portfolio
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

/**
 * PORTFOLIO CONFIGURATION
 * -----------------------
 * Edit this file to update your portfolio content, app previews,
 * GitHub links, and Creative Direction folders (images + videos).
 * No build step required — push directly to GitHub Pages.
 */

window.PORTFOLIO_DATA = {
  profile: {
    name: "Soham Kaviskar",
    location: "Navi Mumbai, India",
    headline: "Exploring technologies. Building possibilities.",
    bio: "Creative Builder with 3+ years of hands-on experience across AI workflows, Rust desktop software, WebGL2 graphics, and generative visual direction.",
    githubUsername: "sohmkaviskar",
    githubUrl: "https://github.com/sohmkaviskar",
    avatarUrl: "assets/figma/imgImageSohamKaviskar.png",
    statusText: "Open to interesting AI & creative software builds.",
    statusHandle: "kaviskarsoham582@gmail.com",
    statusCopyLabel: "Copy email",
    quote: {
      text: "Question everything. Imagine beyond reality. Create what doesn't exist.",
      author: "Marcus Aurelius"
    },
    footerNote: "Made with curiosity."
  },

  nav: [
    { label: "Work", href: "#work" },
    { label: "Creative", href: "#creative" },
    { label: "Stack", href: "#stack" }
  ],

  github: {
    label: "sohmkaviskar",
    url: "https://github.com/sohmkaviskar"
  },

  // Projects grouped by year (with preview images & GitHub links)
  work: [
    {
      year: "2026",
      defaultOpen: true,
      items: [
        {
          name: "DLSS Enhance",
          tagline: "Native Rust studio for NVIDIA DLSS 5 neural rendering & 3D depth upscaling",
          image: "assets/previews/dlss-enhance.jpg",
          githubUrl: "https://github.com/sohmkaviskar",
          tags: ["Rust", "D3D12 / NGX", "ONNX Runtime", "egui"],
          details: "Windows x64 desktop studio and CLI bridging 2D photos and video sequences to NVIDIA DLSS 5 Neural Rendering (NGX Feature 18), paired with Depth Anything V2 depth estimation and tiled 4× UltraSharp super-resolution."
        },
        {
          name: "MossCraft",
          tagline: "Zero-dependency WebGL2 voxel sandbox with 100% procedural assets",
          image: "assets/previews/mosscraft.png",
          githubUrl: "https://github.com/sohmkaviskar/mosscraft",
          tags: ["WebGL2", "Web Workers", "Rust / Tauri", "WebAudio"],
          details: "Open-world voxel sandbox built from scratch with 960+ blocks, worker-offloaded terrain & smooth-lit chunk meshing, connected glass CTM, a sandboxed JS modding API, and procedurally synthesized textures and audio."
        },
        {
          name: "CopyGrade",
          tagline: "Client-side color grading & 3D .cube LUT synthesizer",
          image: "assets/previews/copygrade.jpg",
          githubUrl: "https://github.com/sohmkaviskar",
          tags: ["Rust", "Tauri v2", "Canvas 2D", "CIE Lab"],
          details: "Matches tonal curves and CIE Lab color casts from reference stills onto images or videos, featuring 4 primary color wheels, vectorscope & palette analysis, and 17³/33³/65³ .cube 3D LUT export."
        },
        {
          name: "PixelFixer",
          tagline: "Automated pixel-art grid recovery & SVG/palette quantizer",
          image: "assets/previews/pixel-fixer.jpg",
          githubUrl: "https://github.com/sohmkaviskar",
          tags: ["Rust", "Tauri v2", "CIE Lab", "SVG"],
          details: "Detects true pixel grid period and phase from upscaled or blurred images, samples core-median cell colors, quantizes to retro palettes, and exports crisp PNGs, path-merged SVGs, and code snippets."
        }
      ]
    },
    {
      year: "2025",
      defaultOpen: true,
      items: [
        {
          name: "IsometricStory",
          tagline: "2:1 isometric voxel time-lapse & 3D explorable simulation",
          image: "assets/previews/isometric-story.jpg",
          githubUrl: "https://github.com/sohmkaviskar/IsometricStory",
          tags: ["Three.js", "WebCodecs", "WebAudio", "Single-File HTML"],
          details: "A 6-chapter, 270-second procedural voxel animation in a single HTML file with a 2:1 ray-marched pixel renderer, interactive Three.js 3D first-person exploration, and 60 fps MP4/WebM export."
        },
        {
          name: "NCodes",
          tagline: "Notes, daily calendar, code snippets & interactive Mindspace",
          image: "assets/previews/ncodes.jpg",
          githubUrl: "https://github.com/sohmkaviskar",
          tags: ["JavaScript", "Canvas", "Productivity"],
          details: "Unified workspace combining structured notes, code snippets, daily timeline planning, and an infinite dot-grid Mindspace for connecting visual references and ideas."
        },
        {
          name: "Clipbook",
          tagline: "Minimal clipboard manager for instant access to snippets & links",
          image: "assets/previews/clipbook.jpg",
          githubUrl: "https://github.com/sohmkaviskar",
          tags: ["Desktop / Web", "Minimal UI", "Utility"],
          details: "Fast, searchable clipboard organizer with smart category filters (Code, Links, Work, Personal) and instant one-click snippet retrieval."
        },
        {
          name: "ComfyUI Workflow Library",
          tagline: "50–60 engineered pipelines for image, video & pose control",
          image: "",
          githubUrl: "https://github.com/sohmkaviskar",
          tags: ["ComfyUI", "ControlNet", "LoRA", "Video Gen"],
          details: "Curated library spanning text-to-image, image-to-video, character consistency, upscaling, ControlNet pose workflows, and custom Wan2.2 / Krea pipelines."
        }
      ]
    }
  ],

  // Creative Direction organized into macOS Finder category folders
  // Hover any row for an instant floating preview; click to open Lightbox / Video Player.
  creativeFolders: [
    {
      folder: "Branding & Packaging",
      shortLabel: "Branding",
      icon: "palette",
      subtitle: "Brand boards, packaging, typography & channel art",
      defaultOpen: true,
      items: [
        { title: "KOMYO Brand Mood Board", tag: "Mood Board", type: "image", src: "assets/creative/branding/komyo-mood-board.jpg" },
        { title: "KOMYO Packaging & Merch", tag: "Brand Pack", type: "image", src: "assets/creative/branding/komyo-packaging-assets.jpg" },
        { title: "KOMYO Colors & Typography", tag: "Type System", type: "image", src: "assets/creative/branding/komyo-colors-fonts.jpg" },
        { title: "KOMYO Seafood Menu Mockup", tag: "Print Design", type: "image", src: "assets/creative/branding/komyo-menu-mockup.jpg" },
        { title: "LEEMO Citrus Brand Pack", tag: "Packaging", type: "image", src: "assets/creative/branding/leemo-brand-pack.jpg" },
        { title: "Sohm Studios Channel Identity", tag: "Channel Art", type: "image", src: "assets/creative/branding/sohm-studios-channel.jpg" },
        { title: "Anime Shorts Thumbnail Grid", tag: "Thumbnails", type: "image", src: "assets/creative/branding/sohm-studios-grid.jpg" }
      ]
    },
    {
      folder: "Fashion & Editorial",
      shortLabel: "Editorial",
      icon: "pictures",
      subtitle: "Lookbooks, studio portraits & beauty studies",
      defaultOpen: false,
      items: [
        { title: "Grey Puffer Studio Editorial", tag: "Studio", type: "image", src: "assets/creative/editorial/grey-puffer-studio.jpg" },
        { title: "Sunlit Café Denim Portrait", tag: "Portrait", type: "image", src: "assets/creative/editorial/sunlit-cafe-denim.jpg" },
        { title: "Cracked Mirror Portrait", tag: "Editorial", type: "image", src: "assets/creative/editorial/cracked-mirror-glam.jpg" },
        { title: "Lookbook 01 — Studio Mirror", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-studio-mirror.jpg" },
        { title: "Lookbook 02 — Street & Bicycle", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-street-bicycle.jpg" },
        { title: "Lookbook 03 — Library Stacks", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-library-stacks.jpg" },
        { title: "Lookbook 04 — Laundromat", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-laundromat.jpg" },
        { title: "Lookbook 05 — Diner Counter", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-diner-counter.jpg" },
        { title: "Lookbook 06 — Seamless Studio", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-seamless-backdrop.jpg" },
        { title: "Lookbook 07 — Night Interior", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-night-interior.jpg" },
        { title: "Lookbook 08 — Night Sedan", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-black-sedan.jpg" },
        { title: "Lookbook 09 — Brick Phone Booth", tag: "Lookbook", type: "image", src: "assets/creative/editorial/lookbook-phone-booth.jpg" },
        { title: "Corset Skirt Isolate", tag: "Garment", type: "image", src: "assets/creative/editorial/garment-corset-skirt.jpg" },
        { title: "Graphic Top Mirror Study", tag: "Portrait", type: "image", src: "assets/creative/editorial/mirror-selfie-print-top.jpg" },
        { title: "Golden Hour Portrait I", tag: "Portrait", type: "image", src: "assets/creative/editorial/golden-hour-close-01.jpg" },
        { title: "Golden Hour Portrait II", tag: "Portrait", type: "image", src: "assets/creative/editorial/golden-hour-close-02.jpg" },
        { title: "Winter Beanie Outdoor", tag: "Portrait", type: "image", src: "assets/creative/editorial/snowy-beanie-outdoor.jpg" },
        { title: "Soft Hoodie Close-Up", tag: "Portrait", type: "image", src: "assets/creative/editorial/hoodie-selfie-study.jpg" },
        { title: "Platinum Hair Close-Up", tag: "Portrait", type: "image", src: "assets/creative/editorial/platinum-hoodie-study.jpg" },
        { title: "Sunlit Foliage Portrait", tag: "Portrait", type: "image", src: "assets/creative/editorial/sunlit-foliage-portrait.jpg" },
        { title: "Lime Frames Study I", tag: "Beauty", type: "image", src: "assets/creative/editorial/lime-frames-01.jpg" },
        { title: "Lime Frames Study II", tag: "Beauty", type: "image", src: "assets/creative/editorial/lime-frames-02.jpg" },
        { title: "Lime Frames Study III", tag: "Beauty", type: "image", src: "assets/creative/editorial/lime-frames-03.jpg" },
        { title: "Tailored Blazer & Lime Frames", tag: "Editorial", type: "image", src: "assets/creative/editorial/blazer-lime-frames.jpg" },
        { title: "Cardigan & Lime Frames", tag: "Beauty", type: "image", src: "assets/creative/editorial/grey-cardi-lime-frames.jpg" }
      ]
    },
    {
      folder: "Cinematic Western Stills",
      shortLabel: "Western",
      icon: "camera",
      subtitle: "Atmospheric lighting & color-grading studies",
      defaultOpen: false,
      items: [
        { title: "Storm Over the Prairie", tag: "Environment", type: "image", src: "assets/creative/western/storm-over-prairie.jpg" },
        { title: "Saloon Counter Dialogue", tag: "Interior", type: "image", src: "assets/creative/western/saloon-bartender-dialogue.jpg" },
        { title: "Red Wagon Departure", tag: "Character", type: "image", src: "assets/creative/western/red-wagon-departure.jpg" },
        { title: "Mountain Ridge Outlaw", tag: "Portrait", type: "image", src: "assets/creative/western/mountain-ridge-portrait.jpg" },
        { title: "Night Streetlamp Ride", tag: "Nocturne", type: "image", src: "assets/creative/western/night-lantern-ride.jpg" },
        { title: "Cabin Shadow Tension", tag: "Interior", type: "image", src: "assets/creative/western/cabin-shadow-tension.jpg" },
        { title: "Blizzard Bandana Action", tag: "Action", type: "image", src: "assets/creative/western/blizzard-bandana-action.jpg" },
        { title: "Dusk Porch Silhouette", tag: "Nocturne", type: "image", src: "assets/creative/western/dusk-porch-watch.jpg" },
        { title: "Ledger Study by Lamplight", tag: "Interior", type: "image", src: "assets/creative/western/ledger-study-lamp.jpg" },
        { title: "River Bridge Crossing", tag: "Portrait", type: "image", src: "assets/creative/western/river-bridge-crossing.jpg" },
        { title: "Town Street Partners", tag: "Character", type: "image", src: "assets/creative/western/town-street-partner.jpg" },
        { title: "Saloon Standoff", tag: "Scene", type: "image", src: "assets/creative/western/sheriff-saloon-standoff.jpg" },
        { title: "General Store Keeper", tag: "Portrait", type: "image", src: "assets/creative/western/general-store-keeper.jpg" },
        { title: "Campfire Bandolier Detail", tag: "Lighting", type: "image", src: "assets/creative/western/campfire-bandolier-detail.jpg" },
        { title: "Sunbeams in Tall Timber", tag: "Environment", type: "image", src: "assets/creative/western/sunbeams-in-forest.jpg" },
        { title: "Misty Camp Counsel", tag: "Dialogue", type: "image", src: "assets/creative/western/misty-camp-counsel.jpg" },
        { title: "Hat Brim Close-Up", tag: "Portrait", type: "image", src: "assets/creative/western/close-hat-brim-gaze.jpg" },
        { title: "Frontier Afternoon Light", tag: "Portrait", type: "image", src: "assets/creative/western/frontier-afternoon-light.jpg" },
        { title: "Crimson Dusk Portrait", tag: "Portrait", type: "image", src: "assets/creative/western/crimson-dusk-portrait.jpg" },
        { title: "Barn Hearth Repose", tag: "Interior", type: "image", src: "assets/creative/western/barn-hearth-repose.jpg" },
        { title: "Torchlit Parlor Study", tag: "Interior", type: "image", src: "assets/creative/western/torchlit-parlor-study.jpg" },
        { title: "Rainy Veranda Sheriff", tag: "Nocturne", type: "image", src: "assets/creative/western/rainy-veranda-sheriff.jpg" }
      ]
    },
    {
      folder: "AI Anime — Scenes",
      shortLabel: "AI Anime",
      icon: "grid",
      subtitle: "45 renamed keyframes, panels & scenes from Images",
      defaultOpen: false,
      items: [
        { title: "Cosmic Eye Showdown", tag: "Keyframe", type: "image", src: "assets/anime/scenes/cosmic-eye-showdown.png" },
        { title: "Gothic Hall Vampire Queen", tag: "4-Panel", type: "image", src: "assets/anime/scenes/gothic-hall-vampire.png" },
        { title: "Pan-Flipped Omelette", tag: "4-Panel", type: "image", src: "assets/anime/scenes/pan-omelette-sequence.jpeg" },
        { title: "Rainy Alley Gunfight", tag: "4-Panel", type: "image", src: "assets/anime/scenes/rainy-alley-gunfight.jpeg" },
        { title: "Isekai Portal & Skip UI", tag: "4-Panel", type: "image", src: "assets/anime/scenes/isekai-portal-skip.jpeg" },
        { title: "Sunset Rooftop & Orange Cat", tag: "4-Panel", type: "image", src: "assets/anime/scenes/sunset-rooftop-cat.jpeg" },
        { title: "Shattered Memories & Arrival", tag: "4-Panel", type: "image", src: "assets/anime/scenes/shattered-memories-ufo.png" },
        { title: "Emerald Summoning Circle", tag: "4-Panel", type: "image", src: "assets/anime/scenes/emerald-summoning-circle.png" },
        { title: "Crimson Crown Prince", tag: "Character", type: "image", src: "assets/anime/scenes/crimson-crown-prince.png" },
        { title: "Shadow Aura Awakening", tag: "Action", type: "image", src: "assets/anime/scenes/shadow-aura-awakening.png" },
        { title: "Emerald Staff Sorceress", tag: "Character", type: "image", src: "assets/anime/scenes/emerald-staff-sorceress.jpeg" },
        { title: "Ceiling Omelette Reaction", tag: "4-Panel", type: "image", src: "assets/anime/scenes/ceiling-omelette-reaction.jpeg" },
        { title: "Royal Feast Sequence", tag: "4-Panel", type: "image", src: "assets/anime/scenes/royal-feast-sequence.jpeg" },
        { title: "Sunlit Street Duel", tag: "Action", type: "image", src: "assets/anime/scenes/sunlit-street-duel.png" },
        { title: "Night Nursery Window", tag: "Scene", type: "image", src: "assets/anime/scenes/night-nursery-window.png" },
        { title: "Bioluminescent Lab Research", tag: "4-Panel", type: "image", src: "assets/anime/scenes/bioluminescent-lab.png" },
        { title: "Convenience Store Soda (Warm)", tag: "Scene", type: "image", src: "assets/anime/scenes/convenience-store-warm.png" },
        { title: "Convenience Store Soda (Contrast)", tag: "Scene", type: "image", src: "assets/anime/scenes/convenience-store-contrast.png" },
        { title: "Schoolyard Standoff", tag: "Scene", type: "image", src: "assets/anime/scenes/schoolyard-standoff.png" },
        { title: "Snowy Bamboo Samurai", tag: "Scene", type: "image", src: "assets/anime/scenes/snowy-bamboo-samurai.png" },
        { title: "Skyline Martial Pose", tag: "Action", type: "image", src: "assets/anime/scenes/skyline-martial-pose.png" },
        { title: "Shadow Technique Hand Seal", tag: "Action", type: "image", src: "assets/anime/scenes/shadow-hand-seal.png" },
        { title: "Chromatic Kimono Encounter", tag: "Scene", type: "image", src: "assets/anime/scenes/chromatic-kimono-encounter.png" },
        { title: "Alpine Snowstorm Goggles", tag: "Keyframe", type: "image", src: "assets/anime/scenes/alpine-snowstorm-goggles.png" },
        { title: "Alleyway Takedown", tag: "Action", type: "image", src: "assets/anime/scenes/alleyway-takedown.png" },
        { title: "School Courtyard Spar", tag: "Action", type: "image", src: "assets/anime/scenes/school-courtyard-spar.png" },
        { title: "Blade Fiend Creature", tag: "Action", type: "image", src: "assets/anime/scenes/blade-fiend-monster.png" },
        { title: "Blindfolded Sorcerer", tag: "Character", type: "image", src: "assets/anime/scenes/blindfolded-sorcerer.png" },
        { title: "Golden-Haired Delinquent", tag: "Character", type: "image", src: "assets/anime/scenes/delinquent-smirk.png" },
        { title: "Crimson Cloud Rogue", tag: "Character", type: "image", src: "assets/anime/scenes/crimson-cloud-rogue.png" },
        { title: "Red Tee Character Portrait", tag: "Character", type: "image", src: "assets/anime/scenes/red-tee-blush.jpeg" },
        { title: "Candlelit Coronation", tag: "4-Panel", type: "image", src: "assets/anime/scenes/candlelit-coronation.png" },
        { title: "Subway Platform Departure", tag: "Scene", type: "image", src: "assets/anime/scenes/subway-platform-departure.jpeg" },
        { title: "Deserted Island Crab Hunt", tag: "4-Panel", type: "image", src: "assets/anime/scenes/island-crab-hunt.png" },
        { title: "Resort Pool & Banquet", tag: "4-Panel", type: "image", src: "assets/anime/scenes/resort-pool-banquet.png" },
        { title: "Night Train Window", tag: "Scene", type: "image", src: "assets/anime/scenes/night-train-window.jpeg" },
        { title: "Arcane Ritual Circle", tag: "4-Panel", type: "image", src: "assets/anime/scenes/arcane-ritual-circle.png" },
        { title: "Countryside Crossover Cameo", tag: "Scene", type: "image", src: "assets/anime/scenes/countryside-crossover.png" },
        { title: "Vampire Court Audience", tag: "4-Panel", type: "image", src: "assets/anime/scenes/vampire-court-audience.jpeg" },
        { title: "Train Cabin Close-Up", tag: "Scene", type: "image", src: "assets/anime/scenes/train-cabin-closeup.jpeg" },
        { title: "Throne Room Confrontation", tag: "4-Panel", type: "image", src: "assets/anime/scenes/throneroom-confrontation.png" },
        { title: "Street Food Auto-Rickshaw", tag: "Scene", type: "image", src: "assets/anime/scenes/street-food-rickshaw.png" },
        { title: "Chainsaw Meadow Rescue", tag: "Keyframe", type: "image", src: "assets/anime/scenes/chainsaw-meadow-rescue.jpeg" },
        { title: "Neon Alley Burger Bite", tag: "Scene", type: "image", src: "assets/anime/scenes/neon-alley-burger.png" },
        { title: "Sleepless Bedroom Resolve", tag: "4-Panel", type: "image", src: "assets/anime/scenes/sleepless-bedroom-resolve.jpeg" }
      ]
    },
    {
      folder: "AI Anime — Characters",
      shortLabel: "Characters",
      icon: "sparkles",
      subtitle: "Character lineups & expression sheets",
      defaultOpen: false,
      items: [
        { title: "Main Character", tag: "Character Sheet", type: "image", src: "assets/anime/vampire/group-1.jpg" },
        { title: "Vampire Queen", tag: "Character Sheet", type: "image", src: "assets/anime/vampire/group-2.jpg" },
        { title: "Commander", tag: "Character Sheet", type: "image", src: "assets/anime/vampire/group-3.jpg" },
        { title: "Vampire Girl", tag: "Character Sheet", type: "image", src: "assets/anime/vampire/group-4.jpg" },
        { title: "Mad Scientist", tag: "Character Sheet", type: "image", src: "assets/anime/vampire/group-5.jpg" },
        { title: "Main Character (King)", tag: "Character Sheet", type: "image", src: "assets/anime/vampire/group-7.jpg" },
        { title: "Shinobi Crossover", tag: "Scene Concept", type: "image", src: "assets/anime/vampire/group-8.jpg" },
        { title: "Screencap Background Study", tag: "Concept Frame", type: "image", src: "assets/anime/vampire/anime_screencap_background_whi_-3-jpeg_202604071230-1.jpg" }
      ]
    },
    {
      folder: "Tangled Roots — Comics",
      shortLabel: "AI Comics",
      icon: "book",
      subtitle: "Production pages & panel layouts",
      defaultOpen: false,
      items: [
        { title: "Siberia 03:47 — Page 01", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-1.jpg" },
        { title: "Comic Production — Page 02", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-2.jpg" },
        { title: "Comic Production — Page 03", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-3.jpg" },
        { title: "Comic Production — Page 04", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-4.jpg" },
        { title: "Comic Production — Page 05", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-5.jpg" },
        { title: "Comic Production — Page 06", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-6.jpg" },
        { title: "Comic Production — Page 07", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-7.jpg" },
        { title: "Comic Production — Page 08", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-8.jpg" },
        { title: "Comic Production — Page 18", tag: "Comic Page", type: "image", src: "assets/creative/comic-page-18.jpg" }
      ]
    },
    {
      folder: "Videos",
      shortLabel: "Videos",
      icon: "movies",
      subtitle: "Generative video & motion clips",
      defaultOpen: false,
      items: [
        { title: "Generation Prompt Study 30", tag: "MP4 · 19.1 MB", type: "video", src: "assets/videos/clip-01.mp4" },
        { title: "Visual Sequence — 03/30", tag: "MP4 · 29.6 MB", type: "video", src: "assets/videos/clip-02.mp4" },
        { title: "Visual Sequence — 03/31", tag: "MP4 · 8.1 MB", type: "video", src: "assets/videos/clip-03.mp4" },
        { title: "Motion Trim Study", tag: "MP4 · 14.9 MB", type: "video", src: "assets/videos/clip-04.mp4" },
        { title: "Long-Form Generative Reel", tag: "MP4 · 80.9 MB", type: "video", src: "assets/videos/clip-05.mp4" },
        { title: "Motion Experiment 488d", tag: "MP4 · 16.8 MB", type: "video", src: "assets/videos/clip-06.mp4" },
        { title: "Short Motion Loop", tag: "MP4 · 2.4 MB", type: "video", src: "assets/videos/clip-07.mp4" },
        { title: "Prob4 Upscaled Sequence", tag: "MP4 · 12.1 MB", type: "video", src: "assets/videos/clip-08.mp4" },
        { title: "Dreamina Handheld Sequence", tag: "MP4 · 11.5 MB", type: "video", src: "assets/videos/clip-09.mp4" },
        { title: "Enhanced Edit Test", tag: "MP4 · 0.5 MB", type: "video", src: "assets/videos/clip-10.mp4" },
        { title: "Horizontal Motion Shot", tag: "MP4 · 9.3 MB", type: "video", src: "assets/videos/clip-11.mp4" },
        { title: "Seedance 2 Fast — Clip 01", tag: "MP4 · 11.1 MB", type: "video", src: "assets/videos/clip-12.mp4" },
        { title: "Seedance 2 Fast — Clip 02", tag: "MP4 · 12.4 MB", type: "video", src: "assets/videos/clip-13.mp4" },
        { title: "Seedance 2 Fast — Clip 03", tag: "MP4 · 9.8 MB", type: "video", src: "assets/videos/clip-14.mp4" },
        { title: "Seedance 2 Fast — Clip 04", tag: "MP4 · 10.1 MB", type: "video", src: "assets/videos/clip-15.mp4" },
        { title: "Seedance 2 Fast — Clip 05", tag: "MP4 · 10.4 MB", type: "video", src: "assets/videos/clip-16.mp4" },
        { title: "Motion Cut — Untitled", tag: "MP4 · 4.3 MB", type: "video", src: "assets/videos/clip-17.mp4" }
      ]
    }
  ],

  experience: [
    {
      role: "AI Image Developer & Custom GPT System Designer",
      org: "Tangled Roots · US-based AI Comics",
      period: "~4 months",
      summary: "Designed a custom GPT comic-production system from scratch, broke scripts into visual chunks, and composed panel layouts in Figma."
    },
    {
      role: "Bachelor of Business Administration (BBA)",
      org: "Amity University Online, Mumbai",
      period: "2025 – 2028",
      summary: "Currently in second year, focusing on the intersection of technology, product development, and entrepreneurship."
    }
  ],

  socials: [
    {
      name: "GitHub",
      handle: "@sohmkaviskar",
      url: "https://github.com/sohmkaviskar",
      icon: "github",
      iconSrc: "assets/figma/imgIcon2.svg"
    },
    {
      name: "X (Twitter)",
      handle: "@sohmkaviskar",
      url: "https://x.com/sohmkaviskar",
      icon: "x",
      iconSrc: "assets/figma/imgIcon3.svg"
    },
    {
      name: "LinkedIn",
      handle: "Soham Kaviskar",
      url: "https://www.linkedin.com/in/sohamkaviskar",
      icon: "linkedin",
      iconSrc: "assets/figma/imgIcon4.svg"
    },
    {
      name: "Instagram",
      handle: "@kaviskarsoham6",
      url: "https://www.instagram.com/kaviskarsoham6",
      icon: "instagram",
      iconSrc: "assets/figma/imgIconInstagram.svg"
    },
    {
      name: "Email",
      handle: "kaviskarsoham582@gmail.com",
      url: "mailto:kaviskarsoham582@gmail.com",
      icon: "mail",
      iconSrc: "assets/figma/imgIcon6.svg"
    },
    {
      name: "ComfyUI / AI",
      handle: "50+ Workflows",
      url: "#work",
      icon: "sparkles",
      iconSrc: "assets/figma/imgIcon7.svg"
    }
  ],

  stack: [
    {
      index: "01",
      category: "Languages",
      items: ["Rust", "JavaScript", "HTML", "CSS", "SQL"]
    },
    {
      index: "02",
      category: "Graphics & Web",
      items: ["WebGL2", "Three.js", "Canvas 2D", "SVG", "WebAudio", "WebCodecs"]
    },
    {
      index: "03",
      category: "AI & Generative",
      items: ["ComfyUI", "ONNX Runtime", "Depth Anything V2", "ControlNet", "Custom GPTs"]
    },
    {
      index: "04",
      category: "Tools & Shells",
      items: ["Tauri v2", "egui / eframe", "Figma", "Git & GitHub", "FFmpeg"]
    }
  ],

  workingStyle: [
    "Learn unfamiliar tools quickly — from D3D12/NGX in Rust to zero-dependency WebGL2.",
    "Experiment, prototype, and iterate until rough ideas become functional software.",
    "Connect ideas across AI, graphics programming, visual direction, and product design."
  ],

  gutterNotes: {
    work: "Hover or click for preview ↙",
    creative: "Pick a Finder folder ↙"
  }
};

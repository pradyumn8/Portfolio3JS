<div align="center">

# Image Toolkit

**Free online image tools that run entirely in your browser.**
Compress, resize, crop, convert, edit and make form-ready photos, without uploading anything.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Click%20Here-green)](https://img-toolkits.netlify.app/)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![No backend](https://img.shields.io/badge/Backend-none-success)

</div>

---

## 🎯 Live Demo

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Click%20Here-green)](https://img-toolkits.netlify.app/)

**https://img-toolkits.netlify.app/**

Sister project: **[PDF Toolkit](https://pdf-toolkiit.netlify.app/)**, the same idea for PDF files.

---

## ✨ Why Image Toolkit

- 🔒 **Private by design:** images are processed on your own device and never uploaded. There is no server, no account and no tracking of your files.
- ⚡ **Fast:** no upload or download wait. Results appear as soon as your browser has processed them.
- 🆓 **Free and unlimited:** no watermarks, no daily limits, no sign-up.
- 🧭 **Simple:** every tool works the same way: **select images → adjust options → process → download**.
- 📋 **Paste support:** press <kbd>Ctrl</kbd> + <kbd>V</kbd> on any tool page to use a screenshot or copied image.
- 📱 **Works on phones too:** responsive layout for mobile and desktop.

---

## 🧰 Tools

### Optimize

| Tool | What it does |
|---|---|
| **Compress image** | Re-encodes JPG/WEBP at 85 / 72 / 50% quality and reduces PNGs to 256 or 64 colors. Keeps the original if it can't be made smaller. |
| **Resize image** | Resize by exact pixels (keeping the aspect ratio) or by 25 / 50 / 75%. |
| **Photo for forms** | Exact size and DPI for application forms. See [below](#-photo-for-forms). |
| **Upscale image** | Enlarge 2× or 4× in smooth steps, with optional sharpening. |

### Edit

| Tool | What it does |
|---|---|
| **Crop image** | Drag a crop box: free or 1:1, 4:3, 3:2, 16:9, 3:4, 9:16, or exact pixel values. |
| **Rotate image** | Rotate single images or all at once; flip horizontally or vertically. |
| **Photo editor** | 9 filters plus brightness, contrast, saturation, warmth, hue, vignette, rotate and flip, with a live preview. |
| **Watermark image** | Text or logo watermark: size, opacity, angle, 9 positions or tiled. |
| **Blur face** | Mark areas to blur or pixelate (ovals or rectangles) with adjustable strength. |

### Convert

| Tool | What it does |
|---|---|
| **Convert to JPG** | PNG, WEBP, GIF, SVG, AVIF, BMP (and HEIC/TIFF in Safari) to JPG, with a background color for transparent areas. |
| **Convert from JPG** | To PNG, WEBP or GIF, or combine several images into an **animated GIF** (drag to order frames, frame time, size, loop). |

### Create

| Tool | What it does |
|---|---|
| **Remove background** | Removes plain backgrounds; click leftover spots to remove them too. Transparent or colored result. |
| **Meme generator** | Classic top and bottom captions with outlined text and automatic line wrapping. |

JPG, PNG and WEBP keep their format. Other inputs (GIF, BMP, SVG…) are saved as PNG. Several output files are downloaded together as one `.zip`.

---

## 🪪 Photo for forms

Government, exam and visa forms usually ask for something like *"3.5 × 4.5 cm, 300 DPI, JPG, 20–50 KB"*. This tool makes exactly that.

- **Size in px, mm, cm or inches.** Switching the unit keeps the same physical size.
- **Any DPI** (72, 96, 150, 200, 300, 600 or custom). The DPI is **written into the file** (JPG JFIF header / PNG `pHYs` chunk), so Windows *Properties* and upload portals show the right value.
- **File-size limit (min–max KB).** It searches for the best JPG quality that stays under the maximum. If a small image (e.g. a signature) is under the minimum, the file is padded with empty comment data; the picture itself does not change.
- **Crop to fill** with a box locked to the right shape, or **fit the whole photo** on a background.
- **Replace the background** with white, light blue, light grey or any color: the old plain background behind the person is erased first.
- **Live preview** of the final result next to the crop box.
- **One-click presets:** Passport 35×45 mm · 2×2 inch · Photo 200×230 px (20–50 KB) · Signature 140×60 px (10–20 KB) · Photo 3.5×4.5 cm · Square 600×600 px.

> Always check the exact numbers printed on your form. Requirements differ between forms and change over time.

---

## ⚠️ Limits and known trade-offs

- **50 MB per file** and **16 megapixels per output image**, because browsers (especially Safari) refuse larger canvases. These can be changed in `src/config.ts`.
- **Photo metadata (EXIF, GPS location) is removed** from saved images. Photos are rotated upright using their EXIF orientation first.
- **HEIC and TIFF** only open in Safari. Other browsers show a clear message.
- **Animated GIFs** are read as their first frame.
- **Background removal works by color, not AI.** It is great for plain walls, studio backdrops, logos and scans; busy backgrounds won't separate cleanly.
- **Upscaling is interpolation plus sharpening**, not AI super-resolution: images get bigger and smoother, but no new detail is created.
- **Blur face is manual:** you mark the areas yourself.

---

## 🛠️ Tech stack

| Area | Technology |
|---|---|
| Framework | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build tool | [Vite](https://vite.dev/) |
| Routing | [React Router](https://reactrouter.com/) |
| Image processing | Browser **Canvas 2D** (decoding via `<img>`, which also handles SVG and EXIF orientation) |
| GIF & PNG compression | [gifenc](https://github.com/mattdesl/gifenc) (color quantization, still and animated GIFs) |
| Zip & PNG encoding | [fflate](https://github.com/101arrowz/fflate) |
| Drag and drop ordering | [dnd-kit](https://dndkit.com/) |
| Styling | Plain CSS with design tokens, no UI framework |

### How the techniques work

| Feature | Technique |
|---|---|
| Resize / downscale | Halving steps, which give much smoother results than one large jump |
| Upscale | 2× interpolation steps plus an **unsharp mask** |
| PNG compression | Color **quantization** to a palette, then a custom palette-PNG encoder |
| Size limit (KB) | **Binary search** over JPG quality |
| DPI | Writing the JFIF density fields (JPG) or a `pHYs` chunk (PNG) directly into the file bytes |
| Background removal | **Flood fill** from the edges through pixels close to the background color, a fringe clean-up pass, and a soft feathered edge |
| Blur / pixelate | Clipped canvas blur filter; pixelate by shrinking and enlarging without smoothing |
| Live previews | The same render function as the export, run at a smaller scale, so the preview matches the download |

---

## 🚀 Getting started

### Requirements

- [Node.js](https://nodejs.org/) 20 or newer (developed on Node 24)
- A current version of Chrome, Edge, Firefox or Safari

### Run locally

```bash
git clone https://github.com/pradyumn8/img-toolkit.git
cd img-toolkit
npm install
npm run dev
```

The app opens at **http://localhost:5174**. Port 5174 is used so it can run next to the PDF Toolkit on 5173.

On Windows you can also double-click **`start.bat`**. It installs dependencies on the first run and starts the dev server.

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only |

---

## 🌐 Deployment

The build is plain static files, so any static host works.

**Netlify** (used for the live demo):

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |

Tools live at their own URLs (e.g. `/compress-image`), so the host must serve `index.html` for every path. The included [`public/_redirects`](public/_redirects) file does this on Netlify. On other hosts, set up an equivalent "SPA fallback" rule.

---

## 📁 Project structure

```
img-toolkit/
├─ index.html
├─ start.bat                 Windows one-click start
├─ public/
│  ├─ favicon.svg
│  └─ _redirects             Netlify SPA fallback
└─ src/
   ├─ main.tsx, App.tsx      Entry point and routes ("/" and "/:toolSlug")
   ├─ config.ts              App name, file-size and output-size limits
   ├─ pages/
   │  ├─ Home.tsx            Landing page with the tool grid
   │  └─ ToolPage.tsx        Shared select → options → process → download flow
   ├─ components/            Header/footer, drop zone, file grid, form controls, icons,
   │                         live previews and the draggable box editor
   ├─ hooks/useLoadedImage.ts
   ├─ lib/
   │  ├─ image.ts            Load, canvas helpers, encoding, size checks
   │  ├─ png.ts              Palette PNG encoder
   │  ├─ dpi.ts              Write DPI into JPG/PNG files, pad to a minimum size
   │  ├─ background.ts       Color-based background detection
   │  └─ files.ts, output.ts, zip.ts, download.ts, format.ts, errors.ts
   ├─ styles/global.css
   └─ tools/
      ├─ types.ts            ToolDefinition interface and categories
      ├─ registry.ts         List of tools shown on the home page
      └─ one file per tool
```

---

## ➕ Adding a tool

1. Create `src/tools/myTool.tsx` and export `defineTool({...})` with:
   - `slug`, `category`, `title`, `description`, icon and button labels
   - `accepts`: `'image'` (anything the browser can open) or `'web'` (JPG/PNG/WEBP only)
   - `defaultOptions`, plus optional `Options` (sidebar) and `Workspace` (main area) components
   - optional `validate(files, options)`, which returns a message to block processing
   - `run(files, options, onProgress)`, which returns `{ blob, filename, summary, preview }`. Use `packageOutputs()` from `lib/output.ts` for multiple results (single file or `.zip`).
2. Add it to the array in `src/tools/registry.ts`.

The route, home page card, footer link, drop zone, paste support, size checks, progress screen and download screen come from the shared `ToolPage`.

---

<div align="center">

Made with ❤️ · Your images never leave your device.

</div>

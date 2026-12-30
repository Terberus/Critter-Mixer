# Fallout Critter Mixer 0.54

A browser-based workbench for mixing, editing and recoloring indexed Fallout art. This public edition includes the Fallout palette and fitted Hero Male, Hero Female and NMGRCH mask banks, but **no game sprites or game archives**.

## Run locally or host on GitHub Pages

Clone or download this repository (or extract the GitHub Upload ZIP into one directory). Serve that directory with a local static server (for example, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000`). No internet connection is necessary. For GitHub Pages, upload the extracted files together to your repository and publish the directory containing index.html. All individual files are below 25 MB.

For direct HTML opening in an Android file manager, download the **Standalone Offline ZIP** from the [v0.54 release](https://github.com/Terberus/Critter-Mixer/releases/tag/v0.54), extract it and open its `index.html`. The offline build embeds the styles, scripts, palette and mask banks.

## Import and edit

1. Open a DAT from your own copy of Fallout 1 or 2, select art to import, or open indexed FRM v4 files, direction sidecars (FR0–FR5), ZIPs and extracted folders.
2. Critters: choose **Swap existing pixels**, **Paste donor mask**, or **Recolor**. Choose a fitted mask or **No mask · whole frame** for recoloring without masks.
3. Scenery, interface, items, tiles and other non-critter art: use **Open general FRM art** to preserve the original file names. Choose an FRM, then open the recolor palette. No mask needed. Both manual palette mapping and automatic color-family recoloring work throughout its frames. Index 0 stays transparent; automatic rules preserve special palette indices, which manual rules can explicitly remap.
4. Choose 8-bit indexed FRM v4 or 32-bit true-color FRM v5 export. FRM v5 requires compatible engine support and is export-only. GIF previews are also available.

## New recolor controls

- **Select colors**: on the original preview, tap or drag to sample exact original palette indices. Add, replace, or remove selections. Sampled colors are shared across frames; selection never creates a spatial mask. For unrestricted replacement use No mask · whole frame. With body-part masks active, replacements remain limited to the chosen parts.
- **Color threshold**: 0 means exact indices/categories; increasing the value adds neighboring colors in OKLab perceptual color space, even across color categories. Expansion is measured against the original seeds (no runaway chaining). Use From → Selected colors and Preview auto recolor, or filter the manual mapping list to sampled/similar colors.
- **Edit palette color categories**: change any ordinary index to another category; reset one or all. Categories apply to both source and destination family ramps. Apply recolor commits these settings for the current palette (browser storage permitting), and exported recipes preserve them. Cancel discards draft changes.
- Selection and tolerance work with both 8-bit and 32-bit outputs; automatic rules still protect index 0, shadow and palette-cycling effects. Manual whole-frame replacements can explicitly change visible protected indices.

All sprite processing happens in your browser. Imported files are not uploaded. The included ZIP files contain mask data only; keep them intact.

This is an unofficial fan tool. The vendored fingerprint fallback notices are in frame-fingerprint.js.

## NMGRCH (Midget) masks
Open your own NMGRCH ZIP with **Open ZIP, FRMs or list**, then select NMGRCH and use **Fitted masks (Auto or choose)** → **Choose mask references** → **Midget mask (NMGRCH)** for the base or each donor (Auto uses exact native masks when available). The dedicated **NMGRCH Midget · hand-fitted** mode remains available for exact-only use. All 39 animations and 1,746 native poses were individually visually fitted and checked against the supplied source, with exact duplicate pixel arrays reusing their checked outline. 1700 poses have editable anatomy and 46 contain only protected material. Each native pose must match dimensions, origin, FPS, CRC and SHA-256; mismatched sprites stay unchanged. These are editable first-pass hand-fitted masks; complex overlaps may still need seam refinement in the editor. Held gear, blood, detached effects and ground shadows are protected rather than recolored. No game sprites or source FRM files are included.

In v0.54 Midget masks can also serve as shape-only fitted references for other imported critters, without the NMGRCH sprites loaded. Projected masks are estimates; review seams. Missing reference poses and unverified exact Midget frames retain original pixels.

### v0.54 — Midget bandana
The Midget (NMGRCH) Hair region is the red bandana and its visible ties only. No other mask banks or unrelated body regions were changed.

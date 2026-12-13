# Image Optimization

1. Place raw gallery photos in `src/app/scripts/input/gallery/` (git-ignored).
2. Place raw technician portraits in `src/app/scripts/input/technicians/` (git-ignored).
3. Run:

```bash
npm run images:optimize
```

This strips EXIF/location metadata, converts images to WebP, and writes:

- `public/gallery/<slug>.webp` (max 1600px wide) + `<slug>-thumb.webp` (max 480px wide)
- `public/technicians/<slug>.webp` (800×800 square crop)

After running, add descriptive `alt` text for each image in `src/app/content/gallery.ts`.

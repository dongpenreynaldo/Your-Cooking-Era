Applied design updates (mobile-first homey kitchen theme)
- Inserted theme CSS variables into src/index.css (warm cream background, terracotta accent, sage accent, light wood tones).
- Preserved original index.css content after the theme block so styles remain intact.
- Patched component CSS files (App.css, Navbar.css, Home.css, Make.css, Pantry.css) to favor CSS variables and mobile-first layout; replaced literal white/ #fff values with var(--card) where found.
- Added gentle card shadows, rounded radii, responsive grid rules, and badge/button styles in the theme.
- Added a comment in src/main.jsx suggesting adding the Nunito Google Font link to index.html.
- Backed up original project to: /mnt/data/your-cooking-era/your-cooking-era-backup
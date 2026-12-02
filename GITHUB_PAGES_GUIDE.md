# SHAHI DASTAAN — Hosting & Customization Guide (GitHub Pages)

This website is 100% static (`index.html`, `config.js`, `styles.css`, `script.js`, `assets/`, and `.nojekyll`) using relative paths — compatible with **GitHub Pages**, **Cloudflare Pages**, **Netlify**, and **Vercel**, as well as desktop, mobile, and in-app browsers (WhatsApp / Instagram).

---

## 1. Host for Free on GitHub Pages

1. Create a **Public** repository on [GitHub](https://github.com):
   - For a clean root URL like `https://ravi-suman-35th.github.io/`, name the account/org `ravi-suman-35th` and the repository `ravi-suman-35th.github.io`.
   - Or under your existing account, name the repo `shahi-dastaan-35` → URL: `https://<username>.github.io/shahi-dastaan-35/`.
2. Upload all files from this folder (`index.html`, `config.js`, `styles.css`, `script.js`, `.nojekyll`, and `assets/`).
3. Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main`, `/ (root)`)** and click **Save**.
4. Wait ~1–2 minutes for your live link.

---

## 2. Customize Everything in `config.js`

All content, media paths, quiz answers, songs, and family messages live in **`config.js`**:

1. **Original 1991 Wedding Card ("शुरुआत का वो निमंत्रण"):**
   - Place both images of your original 1991 wedding card inside `assets/wedding-card/`.
   - Double-click **`sync-photos.command`** (or run `python3 sync_photos.py`).
2. **100+ Family Photos, Running Collage, Main Gate & May 17 2025 Slideshows:**
   - **Main Gate Connected Slideshow:** Drop Groom photos in `assets/groom/` (left side) and Bride photos in `assets/bride/` (right side).
   - **Running Collage & Background Slideshow:** Drop all ~100 family photos (`.jpg`, `.jpeg`, `.png`, `.webp`) inside `assets/photos/`.
   - **May 17, 2025 Wedding Spotlight:** Drop Rajat & Swati wedding photos inside `assets/wedding-2025/`.
   - Double-click **`sync-photos.command`** (or run `python3 sync_photos.py` in Terminal) — this automatically updates `photos-manifest.js` for all slideshows and the running collage.
   - To also customize the 4 featured Jharokha story cards or "Guess the Year", update `gallery[i].imagePath` and `guessTheYear.imagePath` + `guessTheYear.correctYear` in `config.js`.
3. **Couple Quiz & Memories:**
   - Set `answerIndex` (0, 1, or 2) and `explanationHi` / `explanationEn` for each question in `quiz`.
   - Add real stories inside `memories`.
4. **Children's Secret Message:**
   - Edit `secretMessage.bodyHi` and `secretMessage.signatureHi`.
5. **Gramophone Music:**
   - Put `.mp3` files in `assets/music/` and add their paths to `musicPlaylist[i].src`.

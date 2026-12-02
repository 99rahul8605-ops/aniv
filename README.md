# Our Little Universe

A mobile-first anniversary website personalised around the story beginning with a cat picture.

## Before deployment
1. Replace `assets/photos/photo-01.jpg` through `photo-06.jpg` with your own images. Keep the same filenames, or update the image paths in `index.html`.
2. Add an audio file you have permission to use at `assets/music/our-song.mp3`. The site does not include a copy of "Prem Ki Leela".
3. Review and edit the text in `index.html` and `script.js`.

## Deploy with Cloudflare Pages
1. Create a GitHub repository and upload the contents of this folder (not the parent folder).
2. In Cloudflare, create a Pages project connected to that repository.
3. Framework preset: None. Build command: leave blank. Build output directory: `/`.
4. In Pages project Settings > Variables and Secrets, add:
   - `ANNIVERSARY_PASSWORD`: the password she will use.
   - `COOKIE_SECRET`: a long, random secret (at least 32 random characters).
5. Deploy and test the password gate.

## Important
- Never put the password or COOKIE_SECRET in HTML, JavaScript, or GitHub.
- Keep the GitHub repository private while preparing the site.
- The browser will not autoplay music. The visitor must tap "Play our song".
- Use screenshots only if you are comfortable sharing them; crop or blur private details first.
- The password gate is implemented in a Cloudflare Pages Function. Test it on the deployed Pages site, not by opening `index.html` directly on your phone.

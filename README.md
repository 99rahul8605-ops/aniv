Our Little Universe

A mobile-first, password-protected anniversary website personalised around a love story that began with a cat picture.

Project Structure

our_little_universe/
│
├── index.html
├── home.html
├── styles.css
├── script.js
├── _routes.json
├── README.md
│
├── assets/
│   ├── photos/
│   │   ├── photo-01.jpg
│   │   ├── photo-02.jpg
│   │   ├── photo-03.jpg
│   │   ├── photo-04.jpg
│   │   ├── photo-05.jpg
│   │   └── photo-06.jpg
│   │
│   └── music/
│       └── our-song.mp3
│
└── functions/
    └── _middleware.js

Before Deployment

1. Photos

Replace the six images in "assets/photos/" with your own photographs.

Keep the filenames unchanged:

- photo-01.jpg
- photo-02.jpg
- photo-03.jpg
- photo-04.jpg
- photo-05.jpg
- photo-06.jpg

The image paths are defined in "home.html".

2. Background Music

Add your audio file at:

"assets/music/our-song.mp3"

Use audio that you have permission to use. The project does not include a copy of "Prem Ki Leela".

The browser will not autoplay music. The visitor must tap the play button.

3. Website Content

- "index.html" contains the password login page.
- "home.html" contains the actual anniversary website, including the hero section, timeline, photographs and final letter.
- "script.js" contains the six Open When letters and music-player functionality.
- "styles.css" controls the website's visual design.

Review and edit the content in the appropriate files before deployment.

Password Protection

Password protection is implemented using a Cloudflare Pages Function:

"functions/_middleware.js"

The login page sends the entered password to the "/__unlock" endpoint.

After successful verification, the server creates a signed authentication cookie. The visitor is then redirected to "home.html".

Unauthenticated visitors cannot directly access the protected website files, photographs or music.

The authentication cookie expires after 30 days.

Deploy with Cloudflare Pages

Step 1: GitHub

1. Create a GitHub repository.
2. Keep the repository private while preparing the website.
3. Upload the contents of this project folder, not its parent folder.

Step 2: Cloudflare Pages

1. Create a Pages project connected to your GitHub repository.
2. Select Framework preset: "None".
3. Leave the Build command blank.
4. Set the Build output directory to "/", as specified in the original project setup.

Step 3: Environment Variables

In Cloudflare Pages, open:

"Settings → Variables and Secrets"

Add these two variables:

Variable| Value
"ANNIVERSARY_PASSWORD"| The password she will use
"COOKIE_SECRET"| A long, randomly generated secret of at least 32 random characters

Keep both values private.

Never put the password or COOKIE_SECRET in HTML, JavaScript, or GitHub.

Step 4: Deploy and Test

Deploy the project and test the following:

- The website initially displays the password page.
- An incorrect password is rejected.
- The correct password opens the anniversary website.
- Refreshing the website preserves authenticated access.
- Direct access to protected files without authentication is rejected.
- Photographs and background music load correctly.

Test on the deployed Cloudflare Pages website, not by opening "index.html" directly on your phone.

Important Notes

- Keep the GitHub repository private while preparing the website.
- Never expose authentication secrets in public files.
- Keep all asset filenames and folder paths consistent.
- Do not remove "functions/_middleware.js" or "_routes.json"; they are part of the password-protection setup.
- Keep a backup of the project before making major changes.

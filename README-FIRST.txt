A LITTLE ARCHIVE OF US — START HERE
===================================

This is a completely fresh website project. It uses a BLUE / RED / YELLOW primary-colour palette and a scrapbook-inspired visual style: layered paper, tape, stickers, handwriting, tilted photo prints, doodles and collage layouts.

WHAT'S INCLUDED
---------------
index.html       Landing page
scrapbook.html   20-photo scrapbook with clickable photos and a lightbox
map.html         Illustrated Pakistan map with clickable starter pins
soundtrack.html  Mixtape page
styles.css       All website styling
memories.js      Photo captions, dates, notes and image paths
script.js        Scrapbook photo rendering and click-to-open behaviour
map.js           Map pin interactions
songs.js         Song titles, artists, notes and links
soundtrack.js    Soundtrack page rendering

FIRST: CREATE THE PROJECT ON GITHUB
-----------------------------------
1. Go to github.com and sign in.
2. Click the + button (top right) → New repository.
3. Name it: little-archive-of-us-blue
4. Choose Private, then click Create repository.
5. On the empty repository page, choose "uploading an existing file".
6. Extract this ZIP on your computer.
7. Drag ALL the files and the "photos" folder (if you create it later) into the GitHub upload area.
8. Scroll down and click Commit changes.

IMPORTANT: Upload the files themselves, not the ZIP file.

SECOND: DEPLOY WITH VERCEL
--------------------------
1. Go to vercel.com and sign in.
2. Click Add New → Project.
3. Import the GitHub repository little-archive-of-us-blue.
4. Leave the framework preset as Other (or let Vercel detect it).
5. Click Deploy.
6. When it says Ready, click Visit to open the website.

Every time you commit an edit to GitHub's main branch, Vercel will redeploy automatically.

HOW TO ADD YOUR PHOTOS
----------------------
1. In the GitHub repository, click Add file → Create new file.
2. Name the file: photos/.gitkeep and commit it. (This creates the folder.)
3. Open the photos folder → Add file → Upload files.
4. Upload your photos, for example: isb-dinner.jpg, trip-01.jpg, silly-selfie.png.
5. Open memories.js and click the pencil icon.
6. Change one memory's image field from:
      image: ""
   to:
      image: "photos/isb-dinner.jpg"
7. You can also change caption, date and note in that same memory.
8. Commit changes. Vercel will update the live site.

The image filename and extension must match exactly, including capital letters.

HOW TO EDIT THE MAP
-------------------
Open map.html to rename the visible pin labels. Open map.js to change the note that appears when a pin is clicked. The starter pins are examples only: keep only places that are genuinely part of your story.

HOW TO EDIT THE SONGS
--------------------
Open songs.js. Change title, artist, note and link. Use a full Spotify, Apple Music or YouTube URL. Leave link as "#" until you have a real link.

HOW TO EDIT WORDS
-----------------
Landing page text is in index.html.
Scrapbook heading and spread decorations are in scrapbook.html.
Map heading is in map.html.
Soundtrack heading is in soundtrack.html.
Styling and colours are in styles.css.

COLOUR PALETTE
--------------
Primary blue: #2455d6
Deep blue:    #173b9c
Sky blue:     #a9d8f2
Red:          #ed5549
Yellow:       #ffd34e
Paper white:  #f7f5eb

PRIVACY
-------
A private GitHub repository does NOT make a deployed Vercel website private. Anyone with the website URL may be able to visit it. Avoid putting anything on the site that you would not want someone with the link to see.

TIP
---
Start by uploading the project exactly as it is. Once the new site is live, replace the placeholders and edit the text gradually. You do not need to add all 20 photos at once.

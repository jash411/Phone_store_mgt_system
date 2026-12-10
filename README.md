# Starcore Phone Management System (React + Vite)
By Starcore System Technologies, +251 915 618 227

Login (change these passwords after first login: Users & Settings):
- Admin / Manager: `admin` / `admin123`
- Cashier: `cashier` / `cashier123`

## Run on your computer
1. Install Node.js (LTS) from https://nodejs.org
2. Open this folder in VS Code, then Terminal > New Terminal
3. `npm install`
4. `npm run dev`  -> open the link shown (http://localhost:5173)

## Build and upload to Yegara Host
1. `npm run build`  -> creates a `dist` folder
2. Log in to your Yegara Host control panel (cPanel) > File Manager > `public_html`
   (or a sub-folder such as `public_html/shop`)
3. Upload the CONTENTS of `dist` (index.html and the assets folder), not the dist folder itself
4. Open your domain in the browser

## Where is the data stored?
In the browser (localStorage) of the computer you use. Use Users & Settings > "Download full backup"
every day, and Reports > CSV downloads for daily / weekly / monthly sales and stock reports.

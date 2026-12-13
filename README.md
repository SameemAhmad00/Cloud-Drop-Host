# 🚀 CloudDrop Host — Instant Static Web Hosting Platform

**CloudDrop Host** ek lightweight, zero-dependency static web hosting portal aur live code studio hai jo seedha browser mein chalta hai. Iske zariye users apna HTML, CSS, aur JavaScript code likhkar ya `.html` file upload karke turant live preview dekh sakte hain, sites save kar sakte hain, aur single-file production bundle export kar sakte hain.

## ✨ Key Features

- **Live Deployment Studio:** Built-in `index.html`, `style.css`, aur `script.js` code editor with instant `iframe` rendering.
- **One-Click File Upload:** Apni local `.html` ya `.htm` files upload karke turant preview aur host karein.
- **Custom Subdomain Preview:** Har project ke liye clean subdomain URL simulation (`https://project-name.clouddrop.app`).
- **Persistent Dashboard:** Deployed sites browser ke `localStorage` mein automatically save hoti hain—jinhe aap kabhi bhi visit, edit, ya delete kar sakte hain.
- **Single-File Production Export:** Apne HTML, CSS, aur JS code ko ek single standalone `.html` file mein combine karke download karein.
- **Sandboxed Execution:** Live previews isolated `iframe` sandbox environment mein run hote hain.

## 📁 Project Structure

```text
clouddrop-host/
├── index.html      # Main landing page, deployment studio & dashboard UI
├── style.css       # Dark glassmorphism styling & responsive grid layout
├── script.js       # Live Blob URL rendering, file upload, localStorage & export logic
└── README.md       # Project documentation

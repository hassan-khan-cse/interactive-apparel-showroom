# Interactive 3D Apparel Showroom

A responsive, front-end digital catalogue for A.I. Enterprises, a jacket manufacturer and wholesaler in Delhi. The project uses real product photography to create an interactive retail showroom and streamline wholesale enquiries.

## Features

- Interactive CSS 3D-style product carousel with drag/swipe, keyboard controls and autoplay.
- Immersive spotlight showroom, scroll reveal, parallax and reduced-motion support.
- Searchable and filterable catalogue with 125 enquiry references.
- Product details, size and quantity selection, and a browser-local quotation list.
- WhatsApp enquiry drafts, business contact links and responsive layouts.

## Tech stack

HTML5, CSS3 (3D transforms, responsive layouts, animations), vanilla JavaScript (DOM events, Pointer Events, IntersectionObserver, LocalStorage), WebP assets. No backend, payment processing, database, or runtime package dependencies.

## Run in VS Code

1. Open this folder in Visual Studio Code.
2. Install Python 3 if it is not installed.
3. Run `python app.py` in the integrated terminal. The browser opens automatically at http://127.0.0.1:8000.
4. Stop the server with Ctrl+C. Alternatively, open `index.html` directly.

## Structure

- `index.html` — page structure and dialogs
- `styles.css` — responsive design, 3D effects and animations
- `app.js` — showroom and catalogue interaction
- `products.js` — catalogue reference data
- `assets/` — optimized business-supplied product photography
- `app.py` — optional local preview server

## Notes

Catalogue references are generated for enquiries and are not official inventory identifiers. Stock, pricing and order details are confirmed directly by A.I. Enterprises. Product photos and business branding are not licensed for unrelated reuse. This project was developed with AI assistance as a portfolio and business website project.

## Live demo
https://aienterprises.pages.dev/

# High Market

A static storefront web app for **High Market**, a trading card game shop offering Pokémon, Magic: The Gathering, Lorcana, and Riftbound singles, sealed packs and boxes, accessories, pre-orders, card trade-ins, and store events.

Built with plain HTML, CSS, and JavaScript — no build tools or frameworks required.

## Live Site

https://redesign-highmarket.vercel.app/

## Features

- **Storefront & Catalog** — Browse featured deals on the Home page or explore Products, Singles, Packs & Boxes, Accessories, and Pre-Orders with instant search, sorting, game/finish filters, and Favorites.
- **Product Overview** — Dedicated product pages with pricing, sale badges, rarity tags, contents breakdown, quantity controls, and quick Add to Cart or Buy Now actions.
- **Pre-Orders** — Queue upcoming releases, choose between a 20% reservation deposit or full payment, and generate a printable Pre-Order Reservation Pass.
- **Cart & Checkout** — Select specific items to check out, choose between **Delivery** or **Pick Up in Store (High Market Cubao)**, pick a payment method, and receive a digital **Store Pickup Ticket** with a barcode, copy button, and print layout.
- **Accounts & Order History** — Sign up or log in to manage saved delivery addresses, preferred payment details, dark mode, and past orders with one-click reorder.
- **Sell Your Cards & Store Events** — Submit card trade-in lists with photo previews and check upcoming store tournaments on an interactive monthly calendar.

## Running Locally

No installation or build step is needed:

1. Open `index.html` directly in your browser, **or**
2. Serve the folder with any static server (for example, VS Code Live Server or `npx serve`).

## Project Overview

```text
High-Market-Redesign-Copy/
├── index.html        # App shell and page views
├── vercel.json       # SPA routing rewrites for Vercel
├── assets/           # Brand logos, UI icons, and product images
├── css/
│   ├── base/         # Design tokens (light & dark), reset, shared controls
│   ├── layout/       # Header, search/nav command bar, and footer
│   ├── components/   # Product cards, receipt summary, pickup tickets, overlays
│   ├── pages/        # One stylesheet per page with co-located responsive rules
│   └── themes/       # Dark mode polish and single-page ticket print styles
└── js/
    ├── data/         # Supported games, product catalog, and events
    ├── core/         # App state, localStorage persistence, and utilities
    ├── components/   # Product card and pickup ticket renderers
    ├── pages/        # Page-level rendering and event handlers
    ├── router.js     # Client-side navigation and URL sync
    └── main.js       # Entry point
```

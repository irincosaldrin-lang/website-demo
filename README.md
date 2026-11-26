# GameXpress

A game shop website for PS4, PS5 and Nintendo Switch 2 games, built with plain HTML, CSS and JavaScript (no frameworks, no build step).

## Files

```
index.html      Page structure (header, footer, popups)
styles.css      All styling, desktop and mobile
app.js          Game catalog, pages, cart, wishlist, checkout
favicon.svg     Browser tab icon
images/         Game artwork (neon, warrior, forest, car, space, fantasy)
.nojekyll       Tells GitHub Pages to serve the files as they are
```

## Publish on GitHub Pages

1. Create a new public repository on GitHub (for example `gamexpress`).
2. Click **Add file → Upload files** and drag in everything from this folder, including the `images` folder. Make sure `index.html` sits at the top level of the repository, not inside another folder.
3. Click **Commit changes**.
4. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose the **main** branch and the **/ (root)** folder, then click **Save**.
5. Wait a minute or two. Your site will be live at `https://YOUR-USERNAME.github.io/gamexpress/`.

## Run it on your computer

Double-click `index.html` to open it in your browser. Everything works offline except the fonts, which load from Google Fonts.

## Customize

- **Games, prices and sale prices:** edit the `GAMES` list near the top of `app.js`.
- **Cover art:** replace the files in `images/`, or add new images and point each game's image name to them in `app.js`.
- **Colors and fonts:** edit the variables at the top of `styles.css`.
- **Promo code:** change `PROMO_CODE` and `PROMO_VALUE` in `app.js` (default is LEVELUP10 for $10 off).

## Notes

- The cart and wishlist are saved in the visitor's browser (localStorage).
- Checkout is a front-end demo: no payment is taken. To accept real payments, connect a provider such as Stripe or PayPal.

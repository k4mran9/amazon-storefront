# Amazon Storefront Clone (HTML + CSS + JavaScript)

A frontend-only e-commerce storefront built with plain HTML, CSS and vanilla JavaScript.
No frameworks, no build step, no server. It is a learning/demo project and is not affiliated with Amazon.

## Features

- Home page with hero slider and featured product tabs
- Search with department dropdown
- Filters: department, price, rating, Prime only, Today's Deals; sorting
- Product page with style variants, quantity, Add to Cart, Buy Now, wish list
- Cart with quantity controls, free-shipping rule (free if order is $35+ or all items are Prime) and 8.25% tax
- Checkout with form validation, order confirmation and order history
- Cart, wish list and orders saved in the browser (`localStorage`)
- Responsive layout for phones and desktops

## Run it

1. Download or clone this repository.
2. Open `index.html` in any modern browser.

Optional local server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publish with GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings -> Pages**.
3. Under **Branch**, choose `main` and `/ (root)`, then **Save**.
4. Your site appears at `https://<your-username>.github.io/<repo-name>/`.

## Project structure

```
.
├── index.html        # page skeleton (header, footer, #app container)
├── index.html
├── style.css
├── app.js
├── data.js
├── *.jpg  (product and hero photos)
├── README.md
├── LICENSE
└── .gitignore
```

## How the code works

- **State**: variables such as `cart`, `wish`, `orders` and `filters` hold the app's data.
- **Views**: the `views` object has one function per page; each returns an HTML string.
- **render()**: puts the current view's HTML into `#app`.
- **Events**: one click listener reads each element's `data-action` attribute and runs the matching action.
- **Storage**: `save()` / `load()` use `localStorage` so data survives a page refresh.

## Customize

- Add or edit products in `js/data.js`. Use `img: 'images/your-photo.jpg'`, or `emoji` and `color` for a placeholder.
- Change the free-shipping limit or tax rate in `totals()` inside `js/app.js`.
- Change colors in the `:root` variables at the top of `css/style.css`.

## License

MIT. See [LICENSE](LICENSE).

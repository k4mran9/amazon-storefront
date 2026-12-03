//  HELPERS 
const $ = s => document.querySelector(s);

const money = n => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
}).format(n);

const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

const find = id => PRODUCTS.find(p => p.id === id);
const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

const arrive = d => {
    const x = new Date();
    x.setDate(x.getDate() + d);
    return x.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
};

// localStorage = small storage inside the browser (survives page refresh)
const load = (k, d) => {
    try {
        return JSON.parse(localStorage.getItem('amz_' + k)) ?? d;
    } catch {
        return d;
    }
};

const save = (k, v) => {
    try {
        localStorage.setItem('amz_' + k, JSON.stringify(v));
    } catch { }
};

//  STATE (the app's memory) 
let cart = load('cart', []); // [{id, variant, qty}]
let wish = load('wish', []); // [productId]
let orders = load('orders', SAMPLE_ORDERS);
let view = { name: 'home' }; // which page is showing

const DEFAULT_FILTERS = {
    query: '',
    category: 'All',
    prime: false,
    deals: false,
    minRating: 0,
    price: 'all',
    sort: 'featured'
};

let filters = { ...DEFAULT_FILTERS };
let slide = 0, tab = 'All';

let pd = {
    variant: '',
    qty: 1
}; // product-page choices

let form = {
    name: '',
    phone: '',
    addr: '',
    city: 'Seattle',
    state: 'WA',
    zip: '98101',
    pay: 'card'
};

let errors = {};

//  BUSINESS LOGIC 
function filtered() {
    const words = filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const [lo, hi] = PRICE[filters.price];
    const list = PRODUCTS.filter(p => {
        if (filters.category !== 'All' && p.cat !== filters.category) {
            return false;
        }
        if (filters.prime && !p.prime) {
            return false;
        }
        if (filters.deals && !p.deal) {
            return false;
        }
        if (p.rating < filters.minRating) {
            return false;
        }
        if (p.price < lo || p.price > hi) {
            return false;
        }
        const text = (p.name + p.brand + p.cat + p.desc).toLowerCase();
        return words.every(w => text.includes(w));
    });
    const s = filters.sort;
    if (s === 'low') {
        list.sort((a, b) => a.price - b.price);
    }
    if (s === 'high') {
        list.sort((a, b) => b.price - a.price);
    }
    if (s === 'rating') {
        list.sort((a, b) => b.rating - a.rating);
    }
    if (s === 'reviews') {
        list.sort((a, b) => b.reviews - a.reviews);
    }
    return list;
}

function totals() {
    let count = 0, subtotal = 0, allPrime = cart.length > 0;
    cart.forEach(i => {
        const p = find(i.id);
        count += i.qty;
        subtotal += p.price * i.qty;
        if (!p.prime) {
            allPrime = false;
        }
    });
    subtotal = +subtotal.toFixed(2);
    const free = count === 0 || allPrime || subtotal >= 35; // free shipping rule
    const shipping = free ? 0 : 5.99;
    const tax = +(subtotal * 0.0825).toFixed(2); // 8.25% tax
    return {
        count,
        subtotal,
        shipping,
        tax,
        total: +(subtotal + shipping + tax).toFixed(2),
        free,
        need: +Math.max(0, 35 - subtotal).toFixed(2)
    };
}

function addToCart(id, variant, qty = 1) {
    const item = cart.find(i => i.id === id && i.variant === variant);
    if (item) {
        item.qty = Math.min(20, item.qty + qty);
    } else {
        cart.push({
            id,
            variant,
            qty
        });
    }
    save('cart', cart);
    toast('Added ' + find(id).name + ' to Cart');
}

function validate(f) {
    const e = {};
    if (f.name.trim().length < 2) {
        e.name = 'Please enter your full name.';
    }
    if (f.phone.replace(/\D/g, '').length < 7) {
        e.phone = 'Enter a valid phone number (7+ digits).';
    }
    if (f.addr.trim().length < 5) {
        e.addr = 'Please enter a street address.';
    }
    if (!f.city.trim()) {
        e.city = 'City is required.';
    }
    if (f.state.trim().length < 2) {
        e.state = 'State is required.';
    }
    if (!/^\d{5}(-\d{4})?$/.test(f.zip.trim())) {
        e.zip = 'Enter a 5-digit ZIP code.';
    }
    return e;
}

function placeOrder() {
    const t = totals();
    const rand = () => Math.floor(1000000 + Math.random() * 8999999);
    const pay = {
        card: 'Visa ending in 4242',
        amazon: 'Amazon Pay Balance',
        cod: 'Cash on Delivery'
    }[form.pay];
    const order = {
        id: `114-${rand()}-${rand()}`,
        date: new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        }),
        status: 'Confirmed',
        eta: arrive(2),
        name: form.name.trim(),
        address: `${form.addr.trim()}, ${form.city.trim()}, ${form.state.trim()} ${form.zip.trim()}`,
        payment: pay,
        total: t.total,
        items: cart.map(i => ({
            id: i.id,
            variant: i.variant,
            qty: i.qty,
            price: find(i.id).price
        }))
    };
    orders.unshift(order);
    cart = [];
    save('orders', orders);
    save('cart', cart);
    go('done', { id: order.id });
}

//  SMALL HTML PIECES 
const pic = p => p.img
    ? `<div class="pic"><img src="${p.img}" alt="${p.name}"></div>`
    : `<div class="pic emoji" style="background:${p.color}">${p.emoji}</div>`;

function card(p) {
    const off = p.list ? Math.round((p.list - p.price) / p.list * 100) : 0;
    return `<article class="card">
    <a data-action="product" data-id="${p.id}">${pic(p)}</a>
    <button class="heart ${wish.includes(p.id) ? 'on' : ''}" data-action="wish" data-id="${p.id}" title="Wish list">♥</button>
    <div class="info">
      <small>${p.brand} ${off ? `<b class="red">${off}% off</b>` : ''}</small>
      <h3><a data-action="product" data-id="${p.id}">${p.name}</a></h3>
      <div class="stars">${stars(p.rating)} <small>${p.reviews.toLocaleString()}</small></div>
      <div class="price">${money(p.price)} ${p.list ? `<s>${money(p.list)}</s>` : ''}</div>
      <small>${p.prime ? '<span class="prime">prime</span> ' : ''}FREE delivery <b>${arrive(p.days)}
        </b></small>
      <button class="btn" data-action="add" data-id="${p.id}">Add to Cart</button>
    </div></article>`;
}

const options = (list, sel) => list.map(([v, l]) => `<option value="${v}" ${v == sel ? 'selected' : ''}>
  ${l}</option>`).join('');

//  VIEWS (one function per page) 
const views = {
    home() {
        const s = SLIDES[slide];
        const tabs = ['All', 'Deals', 'Audio', 'Computers', 'Home & Kitchen'];
        const list = PRODUCTS.filter(p => tab === 'All' || (tab === 'Deals' ? p.deal : p.cat === tab));
        return `<section class="hero" style="background-image:url(${s.img})">
        <button class="arrow l" data-action="slide" data-dir="-1">‹</button>
        <div><small style="color:#FEBD69">${s.tag}</small><h1>${s.head}</h1>
          <button class="btn" data-action="category" data-cat="${s.cat}" data-deals="${s.deals ? 1 : 0}">
            ${s.cta}</button></div>
        <button class="arrow r" data-action="slide" data-dir="1">›</button>
      </section>
      <div class="wrap"><div class="box">
        <h2>Featured Products &amp; Bestsellers</h2>
        <div class="tabs" style="margin-bottom:14px">
          ${tabs.map(t => `<button class="${t === tab ? 'on' : ''}" data-action="tab" data-tab="${t}">${t}
          </button>`).join('')}</div>
        <div class="grid">${list.map(card).join('')}</div>
      </div></div>`;
    },
    search() {
        const list = filtered();
        return `<div class="wrap search">
      <aside class="side box">
        <label>Department</label><select data-filter="category">
          ${options(CATEGORY_OPTIONS, filters.category)}</select>
        <label>Price</label><select data-filter="price">${options(PRICE_OPTIONS, filters.price)}</select>
        <label>Customer reviews</label><select data-filter="minRating">
          ${options(RATING_OPTIONS, filters.minRating)}</select>
        <label class="check">
          <input type="checkbox" data-filter="prime" ${filters.prime ? 'checked' : ''}> Prime only</label>
        <label class="check">
          <input type="checkbox" data-filter="deals" ${filters.deals ? 'checked' : ''}> Today's Deals only</label>
        <button class="link" data-action="reset" style="margin-top:12px">Clear all filters</button>
      </aside>
      <div>
        <div class="box" style="display:flex;justify-content:space-between;align-items:center;padding:10px 18px">
          <span><b>${list.length}</b> result${list.length === 1 ? '' : 's'}
            ${filters.query ? ` for “${esc(filters.query)}”` : ''}</span>
          <span>Sort by <select data-filter="sort">${options(SORT_OPTIONS, filters.sort)}</select></span>
        </div>
        ${list.length ? `<div class="grid">${list.map(card).join('')}</div>`
            : `<div class="box empty"><h2>No matching products</h2>
              <button class="btn inline" data-action="reset">Reset filters</button></div>`}
      </div></div>`;
    },
    product() {
        const p = find(view.id), off = p.list ? Math.round((p.list - p.price) / p.list * 100) : 0;
        return `<div class="wrap"><div class="box">
      <small><a data-action="home">Home</a> › <a data-action="category" data-cat="${p.cat}">${p.cat}
        </a></small>
      <div class="detail" style="margin-top:12px">
        <div>${pic(p)}</div>
        <div>
          <small>Brand: ${p.brand}</small><h1>${p.name}</h1>
          <div class="stars">${stars(p.rating)} <small>
            ${p.rating} · ${p.reviews.toLocaleString()} ratings</small></div>
          <hr>${p.deal ? '<b class="red">Limited time deal</b>' : ''}
          <div class="price big">
            ${off ? `<span class="red" style="font-weight:300">-${off}%</span> ` : ''}${money(p.price)}</div>
          ${p.list ? `<small>List Price: <s>${money(p.list)}</s></small>` : ''}
          <p>Style: <b>${esc(pd.variant)}</b></p>
          <div>
            ${p.vars.map(v => `<button class="chip ${v === pd.variant ? 'on' : ''}" data-action="variant" data-v="${esc(v)}">
            ${v}</button>`).join('')}</div>
          <h3>About this item</h3><p>${p.desc}</p>
        </div>
        <aside class="buybox">
          <div class="price">${money(p.price)}</div>
          <p>${p.prime ? '<span class="prime">prime</span> ' : ''}FREE delivery <b>${arrive(p.days)}</b></p>
          <p style="color:var(--green);font-weight:700">In Stock</p>
          <p>Quantity: <select data-pd="qty">${options(QTY_OPTIONS, pd.qty)}</select></p>
          <button class="btn" data-action="addpd">Add to Cart</button>
          <button class="btn orange" data-action="buynow">Buy Now</button>
          <button class="btn light" data-action="wish" data-id="${p.id}">
            ${wish.includes(p.id) ? '♥ Saved in Wish List' : '♡ Add to Wish List'}</button>
        </aside>
      </div></div></div>`;
    },
    cart() {
        const t = totals();
        const rows = cart.map(i => {
            const p = find(i.id);
            return `<div class="row">${pic(p)}
        <div class="grow"><b>${p.name}</b><br><small>Style: ${i.variant}</small><br>
          <span class="qty">
            <button data-action="qty" data-id="${i.id}" data-v="${esc(i.variant)}" data-d="-1">
            ${i.qty === 1 ? '🗑' : '−'}</button><span>${i.qty}</span>
            <button data-action="qty" data-id="${i.id}" data-v="${esc(i.variant)}" data-d="1">+</button></span>
          &nbsp; <button class="link" data-action="remove" data-id="${i.id}" data-v="${esc(i.variant)}">Delete</button>
            </div>
        <b>${money(p.price * i.qty)}</b></div>`;
        }).join('');
        return `<div class="wrap cols">
      <div class="box"><h1>Shopping Cart</h1>
        ${cart.length ? rows : '<div class="empty"><h2>Your Amazon Cart is empty</h2><button class="btn inline" data-action="home">Continue shopping</button></div>'}
        ${cart.length ? `<p style="text-align:right;font-size:18px">Subtotal (${t.count} items): <b>
          ${money(t.subtotal)}</b></p>` : ''}</div>
      <aside class="box">
        ${cart.length ? (t.free ? '<p style="color:var(--green)">✔ Your order qualifies for FREE Shipping.</p>' : `<p>Add <b>
          ${money(t.need)}</b> more for FREE Shipping.</p>`) : ''}
        <p>Subtotal (${t.count} items): <b>${money(t.subtotal)}</b></p>
        <button class="btn" data-action="checkout" ${cart.length ? '' : 'disabled'}>Proceed to checkout</button>
      </aside></div>`;
    },
    checkout() {
        if (!cart.length) {
            return `<div class="wrap"><div class="box empty"><h2>Your cart is empty</h2>
              <button class="btn inline" data-action="cart">Return to Cart</button></div></div>`;
        }
        const t = totals();
        const field = (key, label, ph = '') => `<div class="field"><label>${label}</label>
      <input data-field="${key}" value="${esc(form[key])}" placeholder="${ph}" class="${errors[key] ? 'bad' : ''}">
      ${errors[key] ? `<p class="err">${errors[key]}</p>` : ''}</div>`;
        return `<div class="wrap"><h1>Checkout (${t.count} items)</h1>
      <form id="checkoutForm" class="cols" novalidate>
        <div>
          <div class="box"><h2>1. Shipping address</h2>
            ${field('name', 'Full name', 'Alex Morgan')}
              ${field('phone', 'Phone number', '206-555-0199')}
              ${field('addr', 'Street address', '410 Terry Ave N')}
            <div class="two">${field('city', 'City')}<div class="two">${field('state', 'State')}
              ${field('zip', 'ZIP')}</div></div></div>
          <div class="box"><h2>2. Payment method</h2>
            ${PAY_METHODS.map(([v, l]) => `<label style="display:block;padding:6px 0">
              <input type="radio" name="pay" data-field="pay" value="${v}" ${form.pay === v ? 'checked' : ''}> ${l}
              </label>`).join('')}</div>
          <div class="box"><h2>3. Review items</h2>
            <small style="color:var(--green)">Arriving ${arrive(2)}</small>
            ${cart.map(i => {
            const p = find(i.id);
            return `<div class="row"><b class="grow">${p.name}<br><small>${i.variant} · Qty ${i.qty}
              </small></b><b>${money(p.price * i.qty)}</b></div>`;
        }).join('')}</div>
        </div>
        <aside class="box"><button class="btn">Place your order</button>
          <small>Demo only: no payment is processed.</small>
          <h3 style="margin-top:12px">Order Summary</h3>
          <div class="sum"><span>Items (${t.count}):</span><span>${money(t.subtotal)}</span></div>
          <div class="sum"><span>Shipping:</span><span>${t.shipping ? money(t.shipping) : 'FREE'}</span></div>
          <div class="sum"><span>Estimated tax:</span><span>${money(t.tax)}</span></div>
          <div class="sum total"><span>Order total:</span><span>${money(t.total)}</span></div>
          <button type="button" class="link" data-action="cart">Back to cart</button></aside>
      </form></div>`;
    },
    done() {
        const o = orders.find(x => x.id === view.id);
        return `<div class="wrap"><div class="box">
          <h1 style="color:var(--green)">Order placed, thank you!</h1>
      <p>Order <b>#${o.id}</b> · Shipping to <b>${esc(o.name)}</b>, ${esc(o.address)}</p>
      <p>Estimated delivery: <b>${o.eta}</b> · Total: <b>${money(o.total)}</b></p>
      <button class="btn inline" data-action="orders" data-tab="orders">View Your Orders</button>
      <button class="btn inline light" data-action="home">Continue Shopping</button></div></div>`;
    },
    orders() {
        const isOrders = view.tab === 'orders';
        const wl = wish.map(find);
        const body = isOrders
            ? (orders.length ? orders.map(o => `<div class="box">
          <div class="orderhead"><span>ORDER PLACED<br><b>${o.date}</b></span><span>TOTAL<br><b>
            ${money(o.total)}</b></span><span>SHIP TO<br><b>${esc(o.name)}</b></span><span>ORDER #<br><b>${o.id}
            </b></span></div>
          <h3>${o.status === 'Delivered' ? o.eta : 'Confirmed — Est. delivery ' + o.eta}</h3>
          <small>${esc(o.address)} · ${o.payment}</small>
          ${o.items.map(i => {
                const p = find(i.id);
                return `<div class="row"><b class="grow"><a data-action="product" data-id="${p.id}">
                  ${p.name}</a><br><small>${i.variant} · Qty ${i.qty} · ${money(i.price)}</small></b>
            <button class="btn inline" data-action="add" data-id="${p.id}" data-v="${esc(i.variant)}">Buy it again</button>
              </div>`;
            }).join('')}</div>`).join('')
                : '<div class="box empty"><h2>No orders yet</h2></div>')
            : (wl.length ? `<div class="grid">${wl.map(card).join('')}
              </div>` : '<div class="box empty"><h2>Your Wish List is empty</h2><p>Tap the ♥ on any product.</p></div>');
        return `<div class="wrap"><h1>${isOrders ? 'Your Orders' : 'Your Wish List'}</h1>
      <div class="tabs" style="margin-bottom:14px">
        <button class="${isOrders ? 'on' : ''}" data-action="orders" data-tab="orders">Orders (${orders.length})</button>
      <button class="${isOrders ? '' : 'on'}" data-action="orders" data-tab="wishlist">Wish List (${wl.length})</button>
        </div>${body}</div>`;
    }
};

//  RENDER 
function render() {
    $('#app').innerHTML = views[view.name]();
    $('#cartCount').textContent = totals().count;
    $('#wishCount').textContent = 'Lists' + (wish.length ? ` (${wish.length})` : '');
}

function go(name, extra = {}) {
    view = {
        name,
        ...extra
    };
    if (name === 'product') {
        pd = {
            variant: find(extra.id).vars[0],
            qty: 1
        };
    }
    render();
    window.scrollTo(0, 0);
}

function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('show'), 2200);
}

function showCategory(cat, deals = false) {
    filters = {
        ...DEFAULT_FILTERS,
        category: cat,
        deals
    };
    go('search');
}

//  EVENTS 
// One click listener for the whole page: buttons say what to do with data-action="..."
document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) {
        return;
    }
    const d = el.dataset;
    switch (d.action) {
        case 'home':
            filters = { ...DEFAULT_FILTERS };
            go('home');
            break;
        case 'cart':
            go('cart');
            break;
        case 'checkout':
            errors = {};
            go('checkout');
            break;
        case 'orders':
            go('orders', { tab: d.tab });
            break;
        case 'product':
            go('product', { id: d.id });
            break;
        case 'category':
            showCategory(d.cat, d.deals === '1');
            break;
        case 'reset':
            filters = { ...DEFAULT_FILTERS };
            render();
            break;
        case 'tab':
            tab = d.tab;
            render();
            break;
        case 'slide':
            slide = (slide + +d.dir + SLIDES.length) % SLIDES.length;
            render();
            break;
        case 'variant':
            pd.variant = d.v;
            render();
            break;
        case 'add':
            addToCart(d.id, d.v || find(d.id).vars[0]);
            render();
            break;
        case 'addpd':
            addToCart(view.id, pd.variant, pd.qty);
            render();
            break;
        case 'buynow':
            addToCart(view.id, pd.variant, pd.qty);
            errors = {};
            go('checkout');
            break;
        case 'wish':
            wish = wish.includes(d.id) ? wish.filter(x => x !== d.id) : [d.id, ...wish];
            save('wish', wish);
            toast(wish.includes(d.id) ? 'Saved to Wish List' : 'Removed from Wish List');
            render();
            break;
        case 'qty': {
            const item = cart.find(i => i.id === d.id && i.variant === d.v);
            item.qty = Math.min(20, item.qty + +d.d);
            if (item.qty <= 0) {
                cart = cart.filter(i => i !== item);
            }
            save('cart', cart);
            render();
            break;
        }
        case 'remove':
            cart = cart.filter(i => !(i.id === d.id && i.variant === d.v));
            save('cart', cart);
            render();
            break;
    }
});

// Dropdowns / checkboxes on the search page and product page
document.addEventListener('change', e => {
    const f = e.target.dataset.filter;
    if (f) {
        const t = e.target;
        filters[f] = t.type === 'checkbox' ? t.checked : (f === 'minRating' ? +t.value : t.value);
        render();
    }
    if (e.target.dataset.pd) {
        pd.qty = +e.target.value;
    }
});

// Remember what the user types in the checkout form
document.addEventListener('input', e => {
    const k = e.target.dataset.field;
    if (k) {
        form[k] = e.target.value;
    }
});

// Checkout form: validate, then place order
document.addEventListener('submit', e => {
    if (e.target.id !== 'checkoutForm') {
        return;
    }
    e.preventDefault();
    errors = validate(form);
    if (Object.keys(errors).length) {
        render();
    } else {
        placeOrder();
    }
});

// Header search box
$('#searchForm').addEventListener('submit', e => {
    e.preventDefault();
    filters = {
        ...DEFAULT_FILTERS,
        query: $('#q').value,
        category: $('#dept').value
    };
    go('search');
});

//  START 
$('#dept').innerHTML = options(CATEGORY_OPTIONS, 'All');

$('#subnav').innerHTML = `<a data-action="category" data-cat="All" data-deals="1">Today's Deals</a>` +
    CATEGORIES.slice(1).map(c => `<a data-action="category" data-cat="${c}">${c}</a>`).join('');

render();

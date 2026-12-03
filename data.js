//  DATA: all products live here (like a small database table) 
const CATEGORIES = [
    'All',
    'Electronics',
    'Computers',
    'Audio',
    'Home & Kitchen',
    'Wearables',
    'Books',
    'Fashion'
];

// Dropdown lists are written as [value, label] pairs
const CATEGORY_OPTIONS = CATEGORIES.map(c => [c, c]);
const PRICE_OPTIONS = [
    ['all', 'Any price'],
    ['u50', 'Under $50'],
    ['mid', '$50 to $150'],
    ['high', '$150 to $400'],
    ['top', '$400 & above']
];
const RATING_OPTIONS = [
    [0, 'Any'],
    [3, '3+ stars'],
    [4, '4+ stars'],
    [4.5, '4.5+ stars']
];
const SORT_OPTIONS = [
    ['featured', 'Featured'],
    ['low', 'Price: Low to High'],
    ['high', 'Price: High to Low'],
    ['rating', 'Avg. Review'],
    ['reviews', 'Most Reviewed']
];
const QTY_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [n, n]);
const PAY_METHODS = [
    ['card', 'Credit/Debit Card (Demo Visa 4242)'],
    ['amazon', 'Amazon Pay Balance'],
    ['cod', 'Cash on Delivery']
];

// Price filter ranges: [min, max]
const PRICE = {
    all: [0, 1e9],
    u50: [0, 49.99],
    mid: [50, 150],
    high: [150.01, 400],
    top: [400.01, 1e9]
};

const SLIDES = [
    {
        img: 'hero.jpg',
        tag: 'Holiday Tech & Living Event',
        head: 'Upgrade every corner of your workspace',
        cta: 'Shop Deals',
        cat: 'All',
        deals: true
    },
    {
        img: 'headphones.jpg',
        tag: 'Studio Acoustics',
        head: 'Silence the noise. Hear every detail.',
        cta: 'Explore Audio',
        cat: 'Audio'
    },
    {
        img: 'espresso.jpg',
        tag: 'Home & Kitchen Bestsellers',
        head: 'Barista-grade mornings at home',
        cta: 'Shop Kitchen',
        cat: 'Home & Kitchen'
    }
];

// img = photo file; otherwise emoji + color is shown instead
const PRODUCTS = [
    {
        id: 'hd',
        name: 'SoundCraft Studio Pro ANC Headphones',
        brand: 'SoundCraft',
        cat: 'Audio',
        price: 249.99,
        list: 349.99,
        rating: 4.8,
        reviews: 4218,
        prime: true,
        deal: true,
        days: 1,
        img: 'headphones.jpg',
        vars: ['Obsidian Black', 'Brushed Silver', 'Warm Sandstone'],
        desc: 'Adaptive noise cancellation, 45-hour battery, multipoint Bluetooth 5.4 and a foldable travel case.'
    },
    {
        id: 'es',
        name: 'Breva Barista Stainless Espresso Machine',
        brand: 'Breva Home',
        cat: 'Home & Kitchen',
        price: 389,
        list: 499,
        rating: 4.7,
        reviews: 1864,
        prime: true,
        deal: true,
        days: 2,
        img: 'espresso.jpg',
        vars: ['Brushed Steel / Walnut', 'Matte Slate / Oak'],
        desc: '15-bar pump, PID temperature control, pressure gauge and a microfoam steam wand.'
    },
    {
        id: 'lp',
        name: 'AeroBook 14 Pro Aluminum Ultrabook',
        brand: 'AeroBook',
        cat: 'Computers',
        price: 1099,
        list: 1299,
        rating: 4.9,
        reviews: 952,
        prime: true,
        deal: true,
        days: 1,
        img: 'laptop.jpg',
        vars: ['16GB / 512GB Silver', '32GB / 1TB Silver'],
        desc: '14-inch 2.8K 120Hz display, 2.7 lb aluminum body and 18 hours of battery life.'
    },
    {
        id: 'wt',
        name: 'Apex Chrono Titanium GPS Smartwatch',
        brand: 'Apex Wear',
        cat: 'Wearables',
        price: 329,
        list: 399,
        rating: 4.6,
        reviews: 1403,
        prime: true,
        deal: true,
        days: 1,
        img: 'watch.jpg',
        vars: ['Slate Alpine Loop', 'Summit Orange Loop'],
        desc: '47mm titanium case, sapphire glass, dual-band GPS and up to 14 days of battery.'
    },
    {
        id: 'kb',
        name: 'KeyForm 75% Wireless Mechanical Keyboard',
        brand: 'KeyForm',
        cat: 'Computers',
        price: 149.99,
        list: 189.99,
        rating: 4.8,
        reviews: 2745,
        prime: true,
        deal: true,
        days: 2,
        img: 'keyboard.jpg',
        vars: ['Charcoal / Amber', 'Chalk / Slate'],
        desc: 'Gasket-mount aluminum frame, hot-swappable tactile switches and a brass volume knob.'
    },
    {
        id: 'mn',
        name: 'LuminaView 27" 4K USB-C Monitor',
        brand: 'LuminaView',
        cat: 'Electronics',
        price: 429.99,
        list: 529.99,
        rating: 4.7,
        reviews: 891,
        prime: true,
        deal: true,
        days: 2,
        emoji: '🖥️',
        color: '#1E3A5F',
        vars: ['27-inch 4K', '32-inch 4K'],
        desc: '99% DCI-P3, 90W USB-C charging and a height-adjustable stand.'
    },
    {
        id: 'sp',
        name: 'EchoField 360 Smart Wi-Fi Speaker',
        brand: 'EchoField',
        cat: 'Audio',
        price: 129,
        list: 159,
        rating: 4.5,
        reviews: 3120,
        prime: true,
        deal: false,
        days: 1,
        emoji: '🔊',
        color: '#2A343D',
        vars: ['Charcoal', 'Oatmeal'],
        desc: 'Room-filling sound that tunes itself to your room, with AirPlay 2 and a mic mute switch.'
    },
    {
        id: 'kt',
        name: 'StaggFlow Gooseneck Electric Kettle',
        brand: 'StaggFlow',
        cat: 'Home & Kitchen',
        price: 119.5,
        list: 149,
        rating: 4.8,
        reviews: 2054,
        prime: true,
        deal: false,
        days: 2,
        emoji: '☕',
        color: '#374151',
        vars: ['Matte Black / Walnut', 'Matte Stone / Maple'],
        desc: 'Precise temperature control and a built-in brew timer for pour-over coffee and tea.'
    },
    {
        id: 'bk',
        name: 'Designing Industrial Interfaces (Hardcover)',
        brand: 'Monograph Press',
        cat: 'Books',
        price: 38,
        list: 48,
        rating: 4.9,
        reviews: 412,
        prime: true,
        deal: false,
        days: 2,
        emoji: '📘',
        color: '#B45309',
        vars: ['Hardcover', 'Paperback'],
        desc: '384 pages and 220+ diagrams on grids, hardware and modern software craft.'
    },
    {
        id: 'bg',
        name: 'NomadPack 22L Weatherproof Backpack',
        brand: 'NomadPack',
        cat: 'Fashion',
        price: 138,
        list: 165,
        rating: 4.6,
        reviews: 1185,
        prime: true,
        deal: false,
        days: 2,
        emoji: '🎒',
        color: '#2C3E50',
        vars: ['Deep Slate', 'Olive Drab', 'Jet Black'],
        desc: 'Recycled ballistic nylon, padded 16-inch laptop sleeve and luggage pass-through.'
    },
    {
        id: 'lm',
        name: 'HaloDesk Architectural LED Task Lamp',
        brand: 'HaloDesk',
        cat: 'Home & Kitchen',
        price: 89,
        list: 115,
        rating: 4.7,
        reviews: 734,
        prime: true,
        deal: true,
        days: 2,
        emoji: '💡',
        color: '#D97706',
        vars: ['Matte Black / Brass', 'Silver'],
        desc: 'CRI 97+ light, touch dimming and adjustable color temperature from 2700K to 5000K.'
    },
    {
        id: 'ch',
        name: 'VoltCore 100W GaN 4-Port USB-C Charger',
        brand: 'VoltCore',
        cat: 'Electronics',
        price: 44.99,
        list: 59.99,
        rating: 4.7,
        reviews: 5490,
        prime: false,
        deal: true,
        days: 3,
        emoji: '🔌',
        color: '#1F2937',
        vars: ['Graphite', 'White'],
        desc: 'Charges a laptop and phone together from one pocket-size block with foldable prongs.'
    }
];

// One sample past order so the Orders page is not empty
const SAMPLE_ORDERS = [
    {
        id: '114-8924103-4421908',
        date: 'November 10, 2026',
        status: 'Delivered',
        eta: 'Delivered Nov 12',
        name: 'Alex Morgan',
        address: '410 Terry Ave N, Seattle, WA 98109',
        payment: 'Visa ending in 4242',
        total: 162.36,
        items: [
            {
                id: 'kb',
                variant: 'Charcoal / Amber',
                qty: 1,
                price: 149.99
            }
        ]
    }
];

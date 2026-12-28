/* ============================================================
   SWEET SNOW — WEBSITE SETTINGS  (the easy file)
   ------------------------------------------------------------
   Change something here, save, and the website rebuilds itself.

   Menu names, recipes and prices still live in
   menu-2026-august.js. This file sits on top of it:
   the website reads the menu first, then applies what is here.

   Rules:
     - Keep the quote marks "" around every piece of text.
     - Keep the commas at the end of each line.
     - Anything after //  is a private note; it never shows.
     - Item names must match the menu exactly, for example
       "Mango" or "Mango Jelly Cup".
   ============================================================ */

window.SITE_SETTINGS = {

  /* ---- THE LOOK --------------------------------------------
     "milk-snow"  (light and airy)                              */
  look: "milk-snow",

  /* ---- THE BIG ITEM AT THE TOP OF THE HOME PAGE -------------
     To feature a different item, change `item` to its menu name.
     `label`, `title` and `text` are the words next to the photo.
     Leave `title` or `text` as "" to use the menu name and
     ingredients instead.                                        */
  hero: {
    item: "Shine Muscat Aloe Bingsu",
    label: "New at Sweet Snow",
    title: "Shine Muscat Aloe",
    text: "Juicy Korean Shine Muscats, aloe vera, and green grape yogurt syrup over our premium milk snow. Finished with premium vanilla ice cream."
  },

  /* ---- PRICES ------------------------------------------------
     false = the website shows no prices.
     true  = show the price next to each item.                   */
  showPrices: true,
  plainCroffleAddOn: 3.99,
  showStrawberrySeason: false,

  /* ---- QUICK MENU EDITS (website only) ------------------------
     One line per change. Remove the // at the start to switch a
     line on. TV menus and Square keep their own prices.

     Change a price:        "Mango": { price: 15.99 },
     Change the recipe:     "Mango": { ing: "Fresh Mango · Mochi" },
     Change the name:       "Mango": { name: "Mango Bingsu" },
     Mark coming soon:      "Mango": { comingSoon: true },
     Hide from the website: "Mango": { hidden: true },           */
  menuEdits: {
    "Dark Chocolate Strawberry Mochi": { price: 5.99 },
    "Cookies and Cream": { price: 14.99 },
    "Matcha Red Bean Cup": { price: 10.99 },
    "Injeolmi Jollypong Cup": { price: 9.99 },
    "Mango Jelly Cup": { price: 9.99 },
    "Cookies and Cream Cup": { price: 9.99 },
    "Cookies and Cream Croffle": { price: 7.99 },
    "Biscoff Caramel Cup": { price: 10.99 },
    "Plain Croffle": { hidden: true },
    "Injeolmi Croffle": { price: 7.99 },
    "Biscoff Caramel Croffle": { price: 7.99 },
    "Dubai Strawberry Croffle": { hidden: true },
    "Matcha Strawberry": { name: "Matcha Strawberry Biscoff", price: 16.99 },
    "Lychee Heaven": { price: 17.99, bestseller: true, ing: "Milk base · Lychee · Lychee syrup · Lychee popping boba · Toasted coconut flakes · Coconut jelly · Mochi · Premium vanilla ice cream" },
    "Mango": { bestseller: true },
    "Mango & Strawberry": { bestseller: true },
    "Shine Muscat Aloe Bingsu": { price: 17.99, isNew: true, ing: "Milk base · Korean Shine Muscats · Green grape yogurt syrup · Aloe vera · Premium vanilla ice cream" },
    "Sweet Potato Cream Bingsu": { hidden: true, price: 15.99, comingSoon: true, ing: "Milk base · Corn flakes and condensed milk in the middle · Japanese baked sweet potato cream on top · Crushed almonds · Finished with powdered sugar" },
    "Lychee & Shine Muscat": { price: 19.99, ing: "Milk base · Lychee · Korean Shine Muscats · Green grape yogurt syrup · Aloe vera · Coconut jelly and lychee popping boba on the lychee side · Premium vanilla ice cream" },
    "Mango & Lychee": { price: 17.99, ing: "Milk base · Fresh mango · Lychee · Fruit syrups · Coconut jelly and lychee popping boba on the lychee side · Premium vanilla ice cream" },
    "Strawberry & Shine Muscat": { price: 17.99, ing: "Milk base · Fresh strawberries · Korean Shine Muscats · Green grape yogurt syrup · Aloe vera · Premium vanilla ice cream" },
    // Off the menu for now (owner, 2026-11-22). Delete these lines to bring them back.
    "Viet Coffee Cup": { name: "Viet Toffee Cup", hidden: true },
    "Strawberry Mango Popping Candy Cup": { hidden: true },
    "Strawberry Cheesecake Cup": { hidden: true },
    "Strawnana Pie": { hidden: true },
    "Matcha Banana Cream": { hidden: true },
    "Hojicha Tiramisu": { hidden: true },
    // Mini taiyaki off the website (2026-11-24). Delete these lines to bring them back.
    "Red Bean": { hidden: true },
    "Custard": { hidden: true },
    "Cheese": { hidden: true },
    "Sweet Potato": { hidden: true },
    "Nutella": { hidden: true },
    "Dubai Chocolate": { hidden: true },
  },

  /* ---- THE BOWL THAT BUILDS ITSELF AS YOU SCROLL --------------
     Uses your drawing from menu-art.js. Any flavor drawn there
     works: "Mango", "Strawberry", "Mango & Strawberry",
     "Matcha Strawberry", "Injeolmi", "Black Sesame" ...
     `buildBowlLeaveOut` hides parts of the drawing that are not
     in today's recipe. The drawing file itself is not changed.
     To show them again, make it:  buildBowlLeaveOut: [],        */
  buildBowl: "Mango",
  buildBowlLeaveOut: ["coconut flakes"],
  /* WHICH VERSION SHOWS. One word switches it:
       "drawing"  your mango drawing, layers drop in (what shows now)
       "photo"    the real photo named in buildBowlPhoto, uncovered bottom to top
       "stages"   the Lychee Heaven pictures and clips in buildBowlStages      */
  buildBowlMode: "drawing",
  /* For "photo": a menu item's name. Its photo is uncovered as you scroll. */
  buildBowlPhoto: "Lychee Heaven",
  /* Or build the bowl in stages, one picture per step. While this list has
     pictures, it is what the home page shows. `title` and `text` are the words
     next to each step. To switch it off, make it:  buildBowlStages: [],
     The pictures were made with Runway from the real Lychee Heaven photo.
     A step can also have `clip`: a short silent video that plays once when
     the step is reached (the jelly and syrup going in, the scoop, the
     drizzle). Take `clip: "…"` out of a line to switch that video off.     */
  buildBowlStagesName: "Lychee Heaven",
  buildBowlStages: [
    { title: "Milk snow", text: "Real milk shaved into soft snow — creamy, never watery.", photo: "/assets/build-lychee-heaven/1-milk-snow-half.webp" },
    { title: "Coconut jelly", text: "In the middle, with the syrup.", photo: "/assets/build-lychee-heaven/2-jelly-syrup-middle.webp", clip: "/assets/build-lychee-heaven/2-jelly-syrup-added.mp4" },
    { title: "More milk snow", text: "Piled high on top.", photo: "/assets/build-lychee-heaven/3-milk-snow-full.webp" },
    { title: "Fruit & toppings", text: "Real fruit · Cut fresh daily · Made to order", photo: "/assets/build-lychee-heaven/4-lychee-boba.webp" },
    { title: "Ice cream", text: "A scoop on top.", photo: "/assets/build-lychee-heaven/5-yogurt-ice-cream.webp", clip: "/assets/build-lychee-heaven/5-ice-cream-scoop.mp4" },
    { title: "House-made syrup", text: "Flavor in layers.", photo: "/assets/build-lychee-heaven/6-lychee-yogurt-syrup.webp", clip: "/assets/build-lychee-heaven/6-syrup-drizzle.mp4" },
    { title: "The finish", text: "Each flavor has its own finish.", photo: "/assets/build-lychee-heaven/7-coconut-flakes-mochi.webp" }
  ],

  /* ---- TAGLINE AND LINKS -------------------------------------- */
  tagline: "Authentic Korean Bingsu",
  homeHeading: "Korean Bingsu in Garden Grove",
  links: {
    order: "https://cash.app/$sweetsnowus",
    delivery: "https://www.doordash.com/store/sweet-snow-garden-grove-52186263/122031760/",
    maps: "https://www.google.com/maps/search/?api=1&query=Sweet%20Snow%209772%20Garden%20Grove%20Blvd%20Garden%20Grove%2C%20CA%2092844",
    instagram: "https://www.instagram.com/sweetsnowusa/"
  },

  /* ---- HOME PAGE FEATURES -------------------------------------
     The croffles and cups shown on the home page.               */
  bowlOrder: ["Mango", "Injeolmi", "Strawberry", "Black Sesame", "Cinnamon Toast Crunch",
    "Lychee Heaven", "Matcha Strawberry Biscoff", "Shine Muscat Aloe Bingsu", "Cookies and Cream", "Sweet Potato Cream Bingsu", "Honeycomb x2",
    "Mango & Strawberry", "Mango & Lychee", "Strawberry & Shine Muscat", "Lychee & Shine Muscat"],
  cupOrder: ["Cookies and Cream Cup", "Mango Jelly Cup", "Injeolmi Jollypong Cup", "Matcha Red Bean Cup", "Viet Toffee Cup", "Biscoff Caramel Cup"],
  homeCroffles: ["Injeolmi Croffle", "Biscoff Caramel Croffle"],
  homeCups: ["Mango Jelly Cup", "Injeolmi Jollypong Cup", "Cookies and Cream Cup"],
  /* Three waffles shown on the home page, by their names in wafflesSoon below.
     To take the waffles off the home page, make it:  homeWaffles: [],          */
  homeWaffles: ["House Cream", "Nutella Strawberry", "Shine Muscat Yogurt Cream Mochi"],

  /* ---- COMING SOON, NOT IN THE MENU FILE YET -------------------- */
  mochiIceCream: {
    show: false,
    badge: "Coming Soon",
    name: "Matcha Mochi Ice Cream",
    text: "Served with fresh strawberries.",
    options: "One or two scoops",
    photo: "/assets/mochi-20261108/white-bowl-v3.webp",
    alt: "Matcha mochi ice cream in a white bowl with glazed fresh strawberries"
  },

  houseMochi: [
    { name: "Dark Chocolate Strawberry Mochi", price: 6.99, photo: "/assets/strawberry-season/dark-mochi.webp",
      ing: "Soft mochi wrapped around a dark chocolate–covered strawberry" },
    { name: "Dubai Chocolate Strawberry Mochi", price: 7.99, photo: "/assets/strawberry-season/dubai-mochi.webp",
      ing: "Soft mochi wrapped around a strawberry with chocolate, pistachio cream and crisp kataifi" }
  ],

  /* ---- STUFFED WAFFLES ------------------------------------
     Shown on the menu page under "Waffles". One full-size waffle,
     folded in half around the filling. Change a name or the words
     here. To hide the whole section, make it:  show: false       */
  wafflesSoon: {
    show: true,
    badge: "Coming Soon",
    title: "Full Size Belgian Waffles",
    blurb: "A full-size waffle, freshly baked, folded and stuffed with cream.",
    items: [
      {"group": "Classic", "name": "House Cream", "price": "From $8.99", "text": "Mascarpone cream", "photo": "/assets/waffles/house-cream-flat.webp", "alt": "House Cream served on an open Belgian waffle"},
      {"group": "Classic", "name": "Apple Cinnamon", "price": "$9.99", "text": "Smooth apple jam · house-made cream · cinnamon powder", "photo": "/assets/waffles/apple-jam-cream-cinnamon-flat.webp", "alt": "Apple Cinnamon served on an open Belgian waffle"},
      {"group": "Classic", "name": "Nutella Cookies & Cream", "price": "$9.99", "text": "Nutella · fine Oreo crumbs · cream", "photo": "/assets/waffles/cookies-fine-crumb-flat.webp", "alt": "Nutella Cookies & Cream served on an open Belgian waffle"},
      {"group": "Classic", "name": "Nutella Strawberry", "price": "$10.99", "text": "Nutella spread · house cream · fresh strawberries · powdered sugar", "photo": "/assets/waffles/nutella-strawberry-flat.webp", "alt": "Nutella Strawberry served on an open Belgian waffle"},
      {"group": "Classic", "name": "Nutella Banana", "price": "$10.99", "text": "Nutella spread · house cream · fresh banana · powdered sugar", "photo": "/assets/waffles/nutella-banana-flat.webp", "alt": "Nutella Banana served on an open Belgian waffle"},
      {"group": "Special", "name": "Mango Yogurt Cream Mochi", "price": "$12.99", "text": "Yogurt cream · powdered mochi sheet triangles · mango", "photo": "/assets/waffles/mango-yogurt-cream-mochi-flat.webp", "alt": "Mango Yogurt Cream Mochi served on an open Belgian waffle"},
      {"group": "Special", "name": "Shine Muscat Yogurt Cream Mochi", "price": "$13.99", "text": "Yogurt cream · powdered mochi sheet triangles · Shine Muscat grapes", "photo": "/assets/waffles/shine-muscat-yogurt-mochi-triangles-flat.webp", "alt": "Shine Muscat Yogurt Cream Mochi served on an open Belgian waffle"},
      {"group": "Special", "name": "Nutella Chocolate Banana Fudge", "price": "$13.99", "text": "Nutella spread · house cream · bananas · brownie bites · Heath toffee · chocolate drizzle", "photo": "/assets/waffles/banana-fudge-heath-flat.webp", "alt": "Nutella Chocolate Banana Fudge served on an open Belgian waffle"},
      {"group": "Special", "name": "Dubai Chocolate Strawberry", "price": "$14.99", "text": "Nutella spread · pistachio kataifi spread · strawberries · vanilla ice cream · chocolate drizzle · crushed pistachios", "photo": "/assets/waffles/dubai-chocolate-strawberry-flat.webp", "alt": "Dubai Chocolate Strawberry served on an open Belgian waffle"}
    ]
  },

  /* ---- DRINKS, COMING SOON -------------------------------------
     Shown on the menu page under "Drinks". No prices yet.
     Change a name or the words here. To hide the whole section,
     make it:  show: false                                        */
  drinksSoon: {
    show: true,
    badge: "Coming Soon",
    title: "Drinks",
    blurb: "",
    items: [
      { name: "Single-Origin Hand Dripped Iced Coffee", price: "$5.99", badge: "Available now", text: "Single-origin beans picked and hand dripped by the owner. Served over ice, 16 oz.", photo: "/assets/drinks/iced-cold-brew-20261021.png", alt: "Black iced coffee in a clear cup" },
      { name: "Japanese Melon Float", price: "$6.99", text: "Melon syrup, Perrier and premium vanilla ice cream.", photo: "/assets/drinks/melon-float-20261021.png", alt: "Melon soda topped with vanilla ice cream" },
      {
        name: "Strawberry Coconut Cloud",
        text: "Pink coconut water · house-made strawberry cream",
        photo: "/assets/drinks/strawberry-coconut-cloud-20261123.png",
        alt: "Pink coconut water with a pink strawberry cream top in a clear cup"
      },
      {
        name: "Mango Coconut Cloud",
        text: "Pink coconut water · house-made mango cream",
        photo: "/assets/drinks/mango-coconut-cloud-20261123.png",
        alt: "Pink coconut water with a pale mango cream top in a clear cup"
      }
    ]
  },

  /* ---- PHOTOS -------------------------------------------------
     Which picture goes with which item. Cups and mini taiyaki
     already name their picture in menu-2026-august.js.
     For a new bowl or croffle, add a line here.                 */
  photos: {
    "Cookies and Cream Cup": "/assets/bingsu-tv/cookies-cream.webp",
    "Mango Jelly Cup": "/assets/bingsu-tv/mango-jelly.webp",
    "Matcha Red Bean Cup": "/assets/bingsu-tv/matcha-red-bean-crunch.webp",
    "Injeolmi Jollypong Cup": "/assets/bingsu-tv/injeolmi-jollypong.webp",
    "Viet Coffee Cup": "/assets/bingsu-tv/cups-viet-coffee-20261101.webp",
    "Biscoff Caramel Cup": "/assets/bingsu-tv/cups-biscoff-caramel-20261101.webp",
    // Basic
    "Cinnamon Toast Crunch": "/assets/glass-bowls/cinnamon-toast-crunch.webp",
    "Black Sesame": "/assets/glass-bowls/black-sesame.webp",
    "Injeolmi": "/assets/glass-bowls/injeolmi.webp",
    "Mango": "/assets/glass-bowls/mango.webp",
    "Strawberry": "/assets/glass-bowls/strawberry.webp",
    "Cookies and Cream": "/assets/glass-bowls/cookies-and-cream.webp",
    // Special
    "Matcha Strawberry": "/assets/glass-bowls/matcha-strawberry-biscoff.webp",
    "Lychee Heaven": "/assets/glass-bowls/lychee-heaven.webp",
    "Hojicha Tiramisu": "/assets/bowl-hojicha-syrup-natural.png",
    "Matcha Banana Cream": "/assets/bowl-matcha-banana-natural.png",
    "Strawnana Pie": "/assets/bowl-strawnana-natural.png",
    "Shine Muscat Aloe Bingsu": "/assets/glass-bowls/shine-muscat-aloe-bingsu.webp",
    "Honeycomb x2": "/assets/glass-bowls/honeycomb-x2.webp",
    "Sweet Potato Cream Bingsu": "/assets/glass-bowls/sweet-potato-cream.webp",
    // Fruit Half & Half
    "Mango & Strawberry": "/assets/glass-bowls/mango-strawberry.webp",
    "Lychee & Shine Muscat": "/assets/glass-bowls/lychee-shine-muscat.webp",
    "Mango & Lychee": "/assets/glass-bowls/mango-lychee.webp",
    "Strawberry & Shine Muscat": "/assets/glass-bowls/strawberry-shine-muscat.webp",
    // Croffles
    "Injeolmi Croffle": "/assets/croffles/injeolmi.png",
    "Biscoff Caramel Croffle": "/assets/croffles/biscoff.png",
    "Cookies and Cream Croffle": "/assets/croffles/oreo-tiramisu.png",
    "Dubai Strawberry Croffle": "/assets/croffles/dubai-strawberry-icecream-20261023.png",
    "Plain Croffle": "/assets/croffles/plain-powdered-sugar-20261025.png"
  }
};

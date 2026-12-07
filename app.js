/* ==========================================================================
   Piper's Petals — Interactive Website Application (v2 — Post-Founder Review)
   Client-side routing, on-site lightbox gallery, and interactive inquiry form
   ========================================================================== */

(() => {
  const USE_HASH_ROUTING = window.location.protocol === 'file:';
  const STAND_MAP_URL = 'https://maps.app.goo.gl/ZpjkivodPdZALpiy5';
  const CONTACT_EMAIL = 'info@piperspetals.com';
  const INSTAGRAM_URL = 'https://www.instagram.com/pipers.petals.or/';
  const ONESTAND_URL = 'https://onestandapp.com/farm/3hobYvhYqXWy17dfLPai';

  /* ------------------------------------------------------------------------
     Shopify (Storefront Web Components via the Headless channel)
     The /shop page lists every collection published to the store's
     "piperspetals.com" Headless storefront, one tab per collection, so
     collections are managed entirely in Shopify admin. The token is the
     Headless storefront's PUBLIC access token: read-only and meant to be
     embedded in client code. Never put the private token here.
     ------------------------------------------------------------------------ */
  const SHOPIFY = {
    storeDomain: 'https://aqxkqd-vc.myshopify.com',
    publicAccessToken: 'a86765dd8584e9204b06af1fa0cafe83',
    allCollectionHandle: 'frontpage', // shown first, labeled "All"
    componentsUrl: 'https://cdn.shopify.com/storefront/web-components.js'
  };

  /* ------------------------------------------------------------------------
     Base Path Resolution (Supports GitHub Pages subpath /pipers-petals/
     as well as root domains and local dev server)
     ------------------------------------------------------------------------ */
  function detectBasePath() {
    if (USE_HASH_ROUTING) return '.';
    const rawPath = window.location.pathname.replace(/\/index\.html$/, '');
    const stripped = rawPath.replace(/\/(custom|farmstand|press|shop)\/?$/, '').replace(/\/$/, '');
    return stripped;
  }

  const BASE_PATH = detectBasePath();
  const ASSET_PREFIX = USE_HASH_ROUTING ? './assets/images/' : `${BASE_PATH}/assets/images/`;

  // Restore SPA route if redirected from GitHub Pages 404.html
  if (!USE_HASH_ROUTING) {
    const savedRedirect = sessionStorage.getItem('pp_redirect');
    if (savedRedirect) {
      sessionStorage.removeItem('pp_redirect');
      try {
        window.history.replaceState(null, '', savedRedirect);
      } catch {
        // Ignore if cross-origin or malformed
      }
    }
  }

  /* ------------------------------------------------------------------------
     Curated Photo Catalog (All lightbox-enabled on-site; never bounces to IG)
     ------------------------------------------------------------------------ */
  const PHOTOS = {
    heroHarvest: {
      src: `${ASSET_PREFIX}piper/pond-wide.jpg`,
      mobileSrc: `${ASSET_PREFIX}piper/pond-portrait.jpg`,
      alt: 'Piper the golden retriever resting beside a garden pond among daisies at Piper’s Petals',
      category: 'Our Farm',
      title: 'Piper by the Garden Pond',
      caption: 'Piper, the farm dog, enjoying the pond and flowers at Piper’s Petals in Coos Bay.'
    },
    growerPortrait: {
      src: `${ASSET_PREFIX}piper/with-bouquet.jpg`,
      alt: 'Piper the golden retriever sitting among colorful seasonal flowers',
      category: 'Farm Dog Piper',
      title: 'Piper Among the Flowers',
      caption: 'Named for Piper, the golden retriever who keeps the farm company.'
    },
    pillarFlorals: {
      src: `${ASSET_PREFIX}florals/bouquet-zinnia-dahlia-crock.jpg`,
      alt: 'A colorful seasonal bouquet of zinnias and dahlias',
      category: 'Grown by Seed',
      title: 'Zinnia & Dahlia Bouquet',
      caption: 'Seasonal zinnias and dahlias gathered from the cutting patch.'
    },
    pillarPottery: {
      src: `${ASSET_PREFIX}pottery/tree-luminaries.jpg`,
      alt: 'Handmade ceramic tree luminaries with glowing cutout details',
      category: 'Made by Hand',
      title: 'Seasonal Ceramic Luminaries',
      caption: 'Handmade ceramic luminaries offered as finished seasonal pieces.'
    },
    pillarHomestead: {
      src: `${ASSET_PREFIX}homestead/jam-crate-display.jpg`,
      alt: 'Small-batch jars of plum, pear, and blackberry preserves arranged in wooden crates',
      category: 'Orchard & Homestead',
      title: 'Small-Batch Orchard Preserves',
      caption: 'A selection of small-batch jams and preserves made with seasonal orchard fruit.'
    },
    shippableWreath: {
      src: `${ASSET_PREFIX}dried/wreath-purple.jpg`,
      alt: 'A handmade dried-flower wreath with purple blooms, grasses, and feathers on a wooden fence',
      category: 'Available to Ship',
      title: 'Everlasting Dried Floral Wreath',
      caption: 'Handmade dried wreaths are available seasonally for local pickup or shipping.'
    },
    eventFlowerBuckets: {
      src: `${ASSET_PREFIX}florals/bucket-bouquet-seasonal.jpg`,
      alt: 'A seasonal bucket bouquet of freshly gathered garden flowers',
      category: 'Local Gatherings',
      title: 'Seasonal Event Flowers',
      caption: 'Seasonal stems gathered for smaller coastal events and gatherings.'
    },
    customDriedFlorals: {
      src: `${ASSET_PREFIX}dried/wreath-pink.jpg`,
      alt: 'A handmade dried-flower wreath with soft pink blooms and natural grasses',
      category: 'Custom Dried Florals',
      title: 'Pink Dried-Flower Wreath',
      caption: 'An example of the colors and textures available in handmade dried pieces.'
    },
    roadsideStand: {
      src: `${ASSET_PREFIX}stand/stocked-wreaths-and-preserves.jpg`,
      alt: 'The Piper’s Petals roadside stand stocked with wreaths, flower magnets, fruit, and preserves',
      category: 'Roadside Honor Stand',
      title: 'A Weekend at the Stand',
      caption: 'Seasonal flowers and small-batch farm goods at the neighborhood stand in Coos Bay.'
    },
    miniBouquet: {
      src: `${ASSET_PREFIX}dried/mini-bouquet-tray.jpg`,
      alt: 'A tray of handmade dried mini bouquets ready for the farmstand',
      category: 'Dried Florals',
      title: 'Mini Bouquet Magnets',
      caption: 'Small dried-flower keepsakes made by hand and offered seasonally.'
    },
  };

  /* More farm photos. Paths are relative to assets/images/: one folder per subject (see README). */
  function addGalleryPhoto(key, file, category, title, caption, alt = caption) {
    PHOTOS[key] = { src: `${ASSET_PREFIX}${file}.jpg`, alt, category, title, caption };
  }

  // Fresh flowers: bouquets & arrangements
  addGalleryPhoto('bqSunflowerJar', 'florals/bouquet-sunflower-mason-jar', 'Fresh Florals', 'Sunflower Mason Jar', 'A mason jar of sunflowers, zinnias, and statice held up in the driveway.');
  addGalleryPhoto('bqZinniaBells', 'florals/bouquet-zinnia-bells-of-ireland', 'Fresh Florals', 'Zinnias & Bells of Ireland', 'Pink zinnias, snapdragons, and green bells of Ireland in a glass vase.');
  addGalleryPhoto('bqCoralCrock', 'florals/bouquet-coral-zinnia-dahlia-crock', 'Fresh Florals', 'Coral Zinnias & Dahlias', 'Coral zinnias, dahlias, and statice in a handmade stoneware crock.');
  addGalleryPhoto('bqPinkZinnia', 'florals/bouquet-pink-zinnia-cosmos', 'Fresh Florals', 'Pink Zinnias & Cosmos', 'A bright mix of pink zinnias, cosmos, and bells of Ireland.');
  addGalleryPhoto('bqDahliaStatice', 'florals/bouquet-dahlia-statice-jar', 'Fresh Florals', 'Dahlias & Statice', 'Magenta and white dahlias with purple statice in a mason jar.');
  addGalleryPhoto('bqRudbeckia', 'florals/bouquet-rudbeckia-celosia-jar', 'Fresh Florals', 'Late-Summer Jewel Tones', 'Rudbeckia, celosia, zinnias, and strawflowers in deep autumn reds.');
  addGalleryPhoto('bqBellsHandheld', 'florals/bouquet-bells-of-ireland-handheld', 'Fresh Florals', 'Garden Bouquet', 'Dahlias, zinnias, statice, and bells of Ireland fresh from the cutting patch.');
  addGalleryPhoto('bqWithPiper', 'florals/bouquet-handheld-with-piper', 'Fresh Florals', 'Bouquet, with Piper Supervising', 'A freshly gathered bouquet, with Piper keeping an eye on things.');
  addGalleryPhoto('bqYellowDahlia', 'florals/bouquet-yellow-dahlia-snapdragon', 'Fresh Florals', 'Dahlias & Snapdragons', 'Soft yellow and blush dahlias with pink snapdragons.');
  addGalleryPhoto('bqCoralMeadow', 'florals/bouquet-coral-dahlias-meadow', 'Fresh Florals', 'Coral Dahlias', 'A handheld bouquet of coral and pink dahlias with dusty miller.');
  addGalleryPhoto('bqPinkWhiteMeadow', 'florals/bouquet-pink-white-dahlias-meadow', 'Fresh Florals', 'Pink & White Dahlias', 'Pink and white dahlias gathered by hand in front of the meadow.');
  addGalleryPhoto('bqCosmosVase', 'florals/bouquet-cosmos-wildflower-vase', 'Fresh Florals', 'Early-Season Mix', 'Cosmos, daisies, and columbine in a small stoneware vase.');
  addGalleryPhoto('bqDelphiniumFern', 'florals/bouquet-delphinium-fern-flatlay', 'Fresh Florals', 'Delphinium & Fern', 'Delphinium, daisies, and fern fronds laid out for a market bouquet.');
  addGalleryPhoto('bqDaisyRibbon', 'florals/bouquet-daisy-ribbon-handheld', 'Fresh Florals', 'Ribbon-Tied Bouquet', 'Daisies and delphinium tied with a pale blue ribbon.');
  addGalleryPhoto('bqBorageCrock', 'florals/bouquet-borage-dahlia-crock', 'Fresh Florals', 'Borage & Dahlia', 'Borage, dahlias, and variegated foliage in a striped crock.');
  addGalleryPhoto('bqZinniaStove', 'florals/bouquet-zinnia-cosmos-stove', 'Fresh Florals', 'Zinnias & Cosmos', 'A full arrangement of zinnias, cosmos, and delphinium at home.');
  addGalleryPhoto('bqWhiteDahliaStatice', 'florals/bouquet-white-dahlia-statice', 'Fresh Florals', 'White Dahlia & Strawflower', 'A white dahlia with strawflowers and purple statice.');
  addGalleryPhoto('bqMiniDahlia', 'florals/bouquet-dahlia-snapdragon-mini', 'Fresh Florals', 'Mini Bud Vase Bouquet', 'A small bouquet of dahlia, snapdragon, and larkspur.');
  addGalleryPhoto('bqZinniaStraw', 'florals/bouquet-zinnia-strawflower-vase', 'Fresh Florals', 'Zinnias & Strawflowers', 'Coral and burgundy zinnias with pale strawflowers.');
  addGalleryPhoto('bqWrappedFlatlay', 'florals/bouquet-wrapped-dahlia-flatlay', 'Fresh Florals', 'Handwrapped Market Bouquet', 'A paper-wrapped market bouquet of dahlias, zinnias, and snapdragons.');
  addGalleryPhoto('bqWrappedGroup', 'florals/bouquets-wrapped-sunflower-group', 'Fresh Florals', 'Handwrapped Market Bouquets', 'Four paper-wrapped market bouquets with sunflowers and strawflowers.');
  addGalleryPhoto('bqDahliaZinniaClose', 'florals/bouquet-dahlia-zinnia-closeup', 'Fresh Florals', 'Dahlias & Zinnias Up Close', 'A close look at magenta dahlias, red zinnias, and craspedia.');
  addGalleryPhoto('bqZinniaRudbeckiaClose', 'florals/bouquet-zinnia-rudbeckia-closeup', 'Fresh Florals', 'Zinnias & Rudbeckia', 'Yellow and coral zinnias with rudbeckia and statice.');
  addGalleryPhoto('bqZinniaStrawStand', 'florals/bouquet-zinnia-strawflower-stand', 'Fresh Florals', 'Zinnias & Bells of Ireland', 'Zinnias, strawflowers, and bells of Ireland at the stand.');
  addGalleryPhoto('arPairVases', 'florals/arrangements-pair-pottery-vases', 'Fresh Florals', 'Arrangements in Handmade Vases', 'Two arrangements in handmade stoneware vases.');
  addGalleryPhoto('arWhiteDahlia', 'florals/arrangement-white-dahlia-yarrow', 'Fresh Florals', 'White Dahlia & Yarrow', 'A loose arrangement of white dahlia, yarrow, and zinnias.');
  addGalleryPhoto('arDelphHydrangea', 'florals/arrangement-delphinium-hydrangea', 'Fresh Florals', 'Delphinium & Hydrangea', 'Delphinium, hydrangea, and statice in cool purples.');
  addGalleryPhoto('bucketHomegrown', 'florals/bucket-homegrown-dahlias', 'Local Gatherings', 'Homegrown Dahlia Tub', 'A tub of homegrown dahlias, zinnias, and rudbeckia.');
  addGalleryPhoto('truckBedDahlias', 'florals/bouquets-truck-bed-dahlias', 'Local Gatherings', 'Dahlias on the Way', 'Jars of dahlias and zinnias loaded up for delivery.');

  // Single blooms from the cutting patch
  addGalleryPhoto('blDahliaOrange', 'garden/dahlia-orange-dinnerplate', 'In the Cutting Patch', 'Dinnerplate Dahlia', 'A large orange dinnerplate dahlia in the garden.');
  addGalleryPhoto('blDahliaSpeckled', 'garden/dahlia-speckled-magenta', 'In the Cutting Patch', 'Speckled Dahlia', 'A magenta dahlia with white speckled petals.');
  addGalleryPhoto('blDahliaLavender', 'garden/dahlia-lavender-cactus', 'In the Cutting Patch', 'Lavender Dahlia', 'A lavender-pink cactus dahlia in full bloom.');
  addGalleryPhoto('blDahliaPinkCactus', 'garden/dahlia-pink-cactus', 'In the Cutting Patch', 'Pink Cactus Dahlia', 'A spiky peach-and-pink cactus dahlia.');
  addGalleryPhoto('blDahliaCoralBall', 'garden/dahlia-coral-ball', 'In the Cutting Patch', 'Coral Ball Dahlia', 'A coral ball dahlia among green foliage.');
  addGalleryPhoto('blDahliaCoral', 'garden/dahlia-coral', 'In the Cutting Patch', 'Coral Dahlia', 'A coral dahlia blooming in the garden rows.');
  addGalleryPhoto('blDahliaPeach', 'garden/dahlia-peach-single', 'In the Cutting Patch', 'Peach Dahlia', 'A soft peach single dahlia.');
  addGalleryPhoto('blDahliaPeachOpen', 'garden/dahlia-peach-open', 'In the Cutting Patch', 'Open-Faced Dahlia', 'An open-faced peach dahlia with a golden center.');
  addGalleryPhoto('blDahliaWhite', 'garden/dahlia-white-lavender', 'In the Cutting Patch', 'White & Lavender Dahlia', 'A white dahlia with a lavender center.');
  addGalleryPhoto('blPoppy', 'garden/poppy-pink-edge', 'In the Cutting Patch', 'Pink-Edged Poppy', 'A white poppy with ruffled pink edges.');
  addGalleryPhoto('blSunflower', 'garden/sunflower', 'In the Cutting Patch', 'Sunflower', 'A sunflower opening in the garden.');
  addGalleryPhoto('fieldStrawflowers', 'garden/strawflowers', 'In the Cutting Patch', 'Strawflowers', 'Strawflowers in the field, ready for drying.');

  // Handmade pottery
  addGalleryPhoto('potBudVaseCobalt', 'pottery/bud-vase-cobalt', 'Handmade Pottery', 'Cobalt Bud Vase', 'A small handmade bud vase in cobalt blue glaze.');
  addGalleryPhoto('potVaseDrip', 'pottery/vase-drip-glaze', 'Handmade Pottery', 'Drip-Glaze Vase', 'A tall handmade vase with pink, blue, and yellow drip glaze.');
  addGalleryPhoto('potVaseTealGold', 'pottery/vase-teal-gold', 'Handmade Pottery', 'Teal & Gold Vase', 'A round handmade vase in teal and speckled gold glaze.');
  addGalleryPhoto('potVaseSage', 'pottery/vase-sage-wide', 'Handmade Pottery', 'Sage Vase', 'A wide handmade vase in sage green glaze.');
  addGalleryPhoto('potTumbler', 'pottery/vase-pink-blue', 'Handmade Pottery', 'Pink & Blue Vase', 'A tall handmade vessel in soft blue and pink glaze.');
  addGalleryPhoto('potCandleCobalt', 'pottery/candle-cobalt-white', 'Handmade Pottery', 'Cobalt Candle', 'A candle poured into a handmade cobalt and white pot.');
  addGalleryPhoto('potCandleTeal', 'pottery/candle-textured-teal', 'Handmade Pottery', 'Textured Teal Candle', 'A candle in a textured teal handmade cup.');
  addGalleryPhoto('potCandleCeladon', 'pottery/candle-celadon', 'Handmade Pottery', 'Celadon Candle', 'A candle in a soft celadon handmade pot.');

  // Stand & homestead goods
  addGalleryPhoto('standDahlias', 'stand/dahlia-bouquets', 'Roadside Honor Stand', 'Dahlia Weekend', 'The stand stocked with dahlia bouquets, jams, and apple juice.');
  addGalleryPhoto('standSunflowers', 'stand/sunflowers-and-zinnias', 'Roadside Honor Stand', 'Sunflowers & Zinnias', 'Sunflowers, zinnias, jams, and Asian pears at the stand.');
  addGalleryPhoto('standAutumn', 'stand/autumn-statice', 'Roadside Honor Stand', 'Autumn at the Stand', 'Autumn bouquets and statice beside jars of preserves.');
  addGalleryPhoto('standJarsBouquets', 'stand/jars-and-bouquets', 'Roadside Honor Stand', 'Jars & Bouquets', 'Preserves and juice on crates above buckets of wrapped bouquets.');
  addGalleryPhoto('standJamCrate', 'stand/jam-crate-and-bouquets', 'Roadside Honor Stand', 'Stocked for the Weekend', 'Jam crates, juice, and fresh bouquets ready for the weekend.');
  addGalleryPhoto('standDahliasCider', 'stand/dahlias-and-apple-juice', 'Roadside Honor Stand', 'Dahlias & Apple Juice', 'Bright dahlia bouquets next to bottles of apple juice and bags of Asian pears.');
  addGalleryPhoto('standJamJuice', 'homestead/jams-and-apple-juice', 'Orchard & Homestead', 'Jams & Apple Juice', 'Assorted jams and jars of apple juice on the stand shelf.');
  addGalleryPhoto('preservesPlum', 'homestead/jams-plum-pear-blackberry', 'Orchard & Homestead', 'Small-Batch Preserves', 'Jars of plum jam, pear jam, and blackberry jam.');

  // Piper
  addGalleryPhoto('piperAutumn', 'piper/autumn-bouquet', 'Farm Dog Piper', 'Piper & the Autumn Bouquets', 'Piper sitting behind a bucket of autumn bouquets.');
  addGalleryPhoto('piperArrangement', 'piper/with-arrangement', 'Farm Dog Piper', 'Piper on Duty', 'Piper grinning beside a fresh arrangement.');
  addGalleryPhoto('piperNose', 'piper/nose-through-fence', 'Farm Dog Piper', 'Checking on the Berries', 'Piper poking a nose through the berry fence.');

  // Gallery groupings reused across pages
  const GALLERIES = {
    florals: ['pillarFlorals', 'bqSunflowerJar', 'bqZinniaBells', 'bqCoralCrock', 'bqPinkZinnia', 'bqDahliaStatice', 'bqRudbeckia', 'bqBellsHandheld', 'bqWithPiper', 'bqYellowDahlia', 'bqCoralMeadow', 'bqPinkWhiteMeadow', 'bqCosmosVase', 'bqDelphiniumFern', 'bqDaisyRibbon', 'bqBorageCrock', 'bqZinniaStove', 'bqWhiteDahliaStatice', 'bqMiniDahlia', 'bqZinniaStraw', 'bqZinniaStrawStand', 'bqZinniaRudbeckiaClose', 'bqDahliaZinniaClose', 'arPairVases', 'arWhiteDahlia', 'arDelphHydrangea'],
    blooms: ['blDahliaOrange', 'blDahliaSpeckled', 'blDahliaLavender', 'blDahliaPinkCactus', 'blDahliaCoralBall', 'blDahliaCoral', 'blDahliaPeach', 'blDahliaPeachOpen', 'blDahliaWhite', 'blPoppy', 'blSunflower', 'fieldStrawflowers'],
    market: ['bqWrappedGroup', 'bqWrappedFlatlay', 'bqSunflowerJar', 'bqDahliaStatice', 'bqRudbeckia', 'bqZinniaBells'],
    dried: ['customDriedFlorals', 'shippableWreath', 'miniBouquet', 'fieldStrawflowers'],
    pottery: ['potVaseDrip', 'potBudVaseCobalt', 'potVaseTealGold', 'potVaseSage', 'potTumbler', 'potCandleCobalt', 'potCandleTeal', 'potCandleCeladon', 'pillarPottery', 'arPairVases'],
    homestead: ['pillarHomestead', 'preservesPlum', 'standJamJuice', 'standDahliasCider', 'roadsideStand'],
    stand: ['roadsideStand', 'standDahlias', 'standSunflowers', 'standAutumn', 'standJarsBouquets', 'standJamCrate', 'standDahliasCider'],
    events: ['eventFlowerBuckets', 'bucketHomegrown', 'truckBedDahlias', 'bqWrappedGroup', 'arPairVases', 'arWhiteDahlia', 'bqCoralMeadow', 'pillarFlorals'],
    piper: ['growerPortrait', 'piperAutumn', 'piperArrangement', 'bqWithPiper', 'piperNose']
  };

  /* ------------------------------------------------------------------------
     SVG Helpers (Icons, Map Embed, Circular Stamp)
     ------------------------------------------------------------------------ */
  const ICONS = {
    pin: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
    clock: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    box: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12V8H4v4"></path><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"></path><path d="M10 12h4"></path><path d="M2 8l2-4h16l2 4"></path></svg>`,
    spark: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`,
    zoom: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>`,
    external: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`
  };

  function renderLocationMapEmbed() {
    return `
      <iframe
        class="map-card__embed"
        title="Map showing Piper's Petals roadside stand at the corner of Norby Ln and Olive Barber Rd, Coos Bay, OR"
        src="https://maps.google.com/maps?q=43.325332,-124.192731&t=&z=18&ie=UTF8&iwloc=&output=embed"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        allowfullscreen
      ></iframe>
    `;
  }

  function renderStandVisitSection(id, includeFarmstandLink = false) {
    return `
      <section class="section section--${id === 'visit' ? 'tight' : 'alt'}" id="${id}">
        <div class="container">
          ${id === 'visit' ? `
            <div class="section-header">
              <span class="eyebrow">Plan Your Visit</span>
              <h2>Find the Weekend Honor Stand</h2>
              <p>Seasonal flowers, handmade pottery, and small-batch farm goods in Coos Bay.</p>
            </div>
          ` : ''}
          <div class="visit-box">
            <div>
              <span class="eyebrow">Visit the Stand</span>
              <h2>Weekend Honor-Box Pickup</h2>
              <ul class="logistics-list">
                <li class="logistics-item">
                  <span class="logistics-item__icon">${ICONS.pin}</span>
                  <div>
                    <strong>Where</strong>
                    <p>Corner of Norby Ln &amp; Olive Barber Rd, Coos Bay, OR</p>
                  </div>
                </li>
                <li class="logistics-item">
                  <span class="logistics-item__icon">${ICONS.clock}</span>
                  <div>
                    <strong>When</strong>
                    <p>Friday &ndash; Sunday, 9:00 AM until Dusk (or until sold out). Fair-weather weekends only&mdash;closed during heavy rain to protect fresh blooms and goods.</p>
                  </div>
                </li>
                <li class="logistics-item">
                  <span class="logistics-item__icon">${ICONS.box}</span>
                  <div>
                    <strong>How It Works</strong>
                    <p>Self-serve locked honor box. Pay with cash in the lockbox or scan the Venmo QR code posted right on the box.</p>
                  </div>
                </li>
                <li class="logistics-item">
                  <span class="logistics-item__icon">${ICONS.spark}</span>
                  <div>
                    <strong>Live Stock &amp; Weather Updates</strong>
                    <p>
                      Check
                      <a href="https://www.instagram.com/pipers.petals.or/" target="_blank" rel="noopener noreferrer">@pipers.petals.or</a>
                      on Instagram Stories for the most up-to-date weekend weather calls and restocks, or check stand listings on
                      <a href="${ONESTAND_URL}" target="_blank" rel="noopener noreferrer">OneStand</a>.
                    </p>
                  </div>
                </li>
              </ul>
              ${includeFarmstandLink ? `
                <a href="/farmstand" class="btn btn--primary btn--sm visit-box__farmstand-link" data-route="/farmstand">Check Out the Stand</a>
              ` : ''}
            </div>

            <div class="map-card">
              ${renderLocationMapEmbed()}
              <div class="map-card__footer">
                <span class="map-card__coords">Norby Ln &amp; Olive Barber Rd &bull; Coos Bay</span>
                <a
                  href="${STAND_MAP_URL}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn--primary btn--sm"
                >
                  <span>Open in Google Maps</span>
                  ${ICONS.external}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderStampPreviewSvg() {
    return `
      <svg width="144" height="144" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Piper's Petals Coos Bay Oregon circular botanical stamp">
        <defs>
          <path id="epkStampPath" d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0" />
        </defs>
        <circle cx="70" cy="70" r="65" fill="#FAF8F4" stroke="#5A3344" stroke-width="1.4" />
        <circle cx="70" cy="70" r="36" fill="none" stroke="#5C6F5B" stroke-width="1" stroke-dasharray="2.5 3" />
        <text fill="#5A3344" font-family="'Plus Jakarta Sans', sans-serif" font-size="9.2" font-weight="600" letter-spacing="2.4">
          <textPath href="#epkStampPath" startOffset="2%">
            PIPER'S PETALS &bull; COOS BAY, OR &bull;
          </textPath>
        </text>
        <g transform="translate(70,70)">
          <g fill="#D89A8E">
            <ellipse cx="0" cy="-14" rx="4.2" ry="8" />
            <ellipse cx="0" cy="14" rx="4.2" ry="8" />
            <ellipse cx="-14" cy="0" rx="8" ry="4.2" />
            <ellipse cx="14" cy="0" rx="8" ry="4.2" />
            <ellipse cx="0" cy="-14" rx="4.2" ry="8" transform="rotate(45)" />
            <ellipse cx="0" cy="14" rx="4.2" ry="8" transform="rotate(45)" />
            <ellipse cx="-14" cy="0" rx="8" ry="4.2" transform="rotate(45)" />
            <ellipse cx="14" cy="0" rx="8" ry="4.2" transform="rotate(45)" />
          </g>
          <circle cx="0" cy="0" r="6.5" fill="#5C6F5B" />
          <circle cx="0" cy="0" r="3" fill="#FAF8F4" />
        </g>
      </svg>
    `;
  }

  function renderPhotoImage(photoKey, loading = 'lazy', decorative = false) {
    const p = PHOTOS[photoKey];
    const alt = decorative ? '' : p.alt;
    const img = `<img src="${p.src}" alt="${alt}" loading="${loading}" ${loading === 'eager' ? 'fetchpriority="high"' : ''} />`;
    return p.mobileSrc
      ? `<picture><source media="(max-width: 768px)" srcset="${p.mobileSrc}" />${img}</picture>`
      : img;
  }

  function renderPhotoButton(photoKey, aspectClass, extraClass = '', loading = 'lazy', galleryKeys = null, galleryLabel = 'category') {
    const p = PHOTOS[photoKey];
    const galleryAttributes = galleryKeys
      ? `data-lightbox-gallery="${galleryKeys.join(' ')}" aria-label="View ${galleryLabel} gallery, starting with ${p.title}"`
      : `aria-label="Inspect larger photo: ${p.title}"`;
    return `
      <button
        type="button"
        class="photo-trigger ${aspectClass} ${extraClass}"
        data-lightbox-key="${photoKey}"
        ${galleryAttributes}
      >
        ${renderPhotoImage(photoKey, loading)}
        <span class="photo-trigger__badge">${ICONS.zoom} ${galleryKeys ? `View ${galleryLabel} gallery` : 'View'}</span>
      </button>
    `;
  }

  function renderGalleryCard(photoKey, galleryKeys, extraClass, content) {
    const p = PHOTOS[photoKey];
    return `
      <article class="offering-card offering-card--gallery ${extraClass}">
        <button
          type="button"
          class="offering-card__gallery-image"
          data-lightbox-key="${photoKey}"
          data-lightbox-gallery="${galleryKeys.join(' ')}"
          aria-label="View ${p.category} gallery, starting with ${p.title}"
        >
          ${renderPhotoImage(photoKey, 'lazy', true)}
          <span class="offering-card__gallery-prompt">${ICONS.zoom}<span>View category gallery</span></span>
        </button>
        ${content}
      </article>
    `;
  }

  function renderTextGalleryCard(photoKey, galleryKeys, extraClass, content, galleryLabel) {
    const p = PHOTOS[photoKey];
    return `
      <button
        type="button"
        class="offering-card offering-card--gallery offering-card--text-gallery ${extraClass}"
        data-lightbox-key="${photoKey}"
        data-lightbox-gallery="${galleryKeys.join(' ')}"
        aria-label="View ${galleryLabel} gallery, starting with ${p.title}"
      >
        ${content}
        <span class="offering-card__gallery-prompt">${ICONS.zoom}<span>View ${galleryLabel} gallery</span></span>
      </button>
    `;
  }

  /* ------------------------------------------------------------------------
     Page Templates
     ------------------------------------------------------------------------ */
  function renderHomePage() {
    return `
      <!-- Section 1: Full-Bleed Harvest Hero -->
      <section class="hero">
        <div class="container hero__grid">
          <div class="hero__content">
            <span class="eyebrow">Coos Bay &bull; Southern Oregon Coast</span>
            <h1>Piper's Petals</h1>
            <p class="hero__subcopy">
              Grown from Seed, Made by Hand, Shared Locally
            </p>
            <div class="cta-group">
              <a href="/#visit" class="btn btn--primary" data-route="/" data-anchor="visit">Plan a Stand Visit</a>
              <a href="/custom" class="btn btn--outline" data-route="/custom">Custom &amp; Event Orders</a>
            </div>
          </div>
          <div class="hero__media">
            ${renderPhotoButton('heroHarvest', '', 'hero__frame', 'eager')}
          </div>
        </div>
      </section>

      <!-- Section 2: Grower Bio & "Follow the Farm" Strip -->
      <section class="section section--tight" id="story">
        <div class="container">
          <div class="bio-card">
            <figure class="bio-card__figure">
              ${renderPhotoButton('growerPortrait', 'aspect-4-5', '', 'lazy', GALLERIES.piper, 'Piper')}
              <figcaption class="bio-card__caption">
                Piper among the flowers at home on the Southern Oregon Coast
              </figcaption>
            </figure>

            <div class="bio-card__body">
              <span class="eyebrow">Our lil farm</span>
              <h2>Rooted in slow coastal mornings and handmade craft</h2>
              <p>
                Piper's Petals is a small-scale cut flower farm and orchard with handmade pottery located on the Southern Oregon Coast in Coos Bay. Named after our farm dog Piper and tended alongside our flock of laying ducks and chickens, our weekend neighborhood stand brings together seasonal bouquets, handmade ceramics, orchard fruit preserves and juice, small-batch jams, and local honey.
              </p>
              <p>
                Started in 2026 after retiring from the Coast Guard, Piper&rsquo;s Petals has been a way to reconnect with the land and our community. Tending the farm from seed to harvest and sharing our abundance with others has been just the medicine my heart craved. Thank you for being a part of our journey!
              </p>
            </div>
          </div>

          <!-- Inline Sage Follow Strip (No Email List) -->
          <div class="follow-strip">
            <div>
              <p class="follow-strip__lead">Want to see what's freshly stocked before you drive out?</p>
              <p class="follow-strip__sub">Instagram Stories is the best spot for real-time weekend restocks and rain closures (with occasional updates on OneStand).</p>
            </div>
            <div class="follow-strip__actions">
              <a
                href="${INSTAGRAM_URL}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--primary btn--sm"
              >
                ${ICONS.spark}
                <span>Follow @pipers.petals.or</span>
              </a>
              <a class="sage-pill" href="${ONESTAND_URL}" target="_blank" rel="noopener noreferrer">Also on OneStand ${ICONS.external}</a>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 3: The Three Pillars — What's at the Stand -->
      <section class="section">
        <div class="container">
          <div class="section-header section-header--center">
            <span class="eyebrow">At the Roadside Stand</span>
            <h2>Grown from Seed, Made by Hand, Shared Locally</h2>
            <p>
              Offerings shift with the coastal weather and what is in bloom or harvested each weekend. Tap any photo for a closer look.
            </p>
          </div>

          <div class="pillars-grid">
            <article class="pillar-card">
              <div>
                ${renderPhotoButton('pillarFlorals', 'aspect-1-1', '', 'lazy', [...GALLERIES.florals, ...GALLERIES.blooms, ...GALLERIES.dried], 'floral')}
              </div>
              <div>
                <h3 class="pillar-card__title">Fresh &amp; Dried Florals</h3>
                <p class="pillar-card__desc">
                  Harvested in the cool morning sun and dependent on what&rsquo;s in season&mdash;featuring seasonal stems from anemones to zinnias and everlasting dried pieces.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Typical Farm Stand Offerings</span>
                <p class="pillar-card__menu-items">
                  Handwrapped Market Bouquets &bull; Mason Jar Arrangements &bull; Dried Flower Wreaths &bull; Mini Bouquet Magnets
                </p>
              </div>
            </article>

            <article class="pillar-card">
              <div>
                ${renderPhotoButton('potVaseDrip', 'aspect-1-1', '', 'lazy', GALLERIES.pottery, 'pottery')}
              </div>
              <div>
                <h3 class="pillar-card__title">Handmade Pottery &amp; Seasonal Luminaries</h3>
                <p class="pillar-card__desc">
                  Handmade bud vases, candles, vases, and seasonal ceramic tree luminaries may be available at the stand.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Small-Batch &amp; Seasonal Drops</span>
                <p class="pillar-card__menu-items">
                  Bud Vases &bull; Candles &bull; Vases &bull; Seasonal Ceramic Tree Luminaries
                </p>
              </div>
            </article>

            <article class="pillar-card">
              <div>
                ${renderPhotoButton('pillarHomestead', 'aspect-1-1', '', 'lazy', GALLERIES.homestead, 'homestead')}
              </div>
              <div>
                <h3 class="pillar-card__title">Orchard &amp; Homestead Goods</h3>
                <p class="pillar-card__desc">
                  Seasonal harvests from our orchard, pond-raised flock, and neighboring hives&mdash;preserved and bottled in small batches.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Typical Farm Stand Offerings</span>
                <p class="pillar-card__menu-items">
                  Assorted Jams &bull; Apple Juice &bull; Farm Fresh Duck and Chicken Eggs &bull; Seasonal Apples, Asian Pears &amp; Plums &bull; Local Honey
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Section 4: Unified Custom Orders, Small Events & Shippable Goods -->
      <section class="section section--tight">
        <div class="container">
          <div class="shippable-band">
            <div class="shippable-band__top">
              <div class="shippable-band__copy">
                <span class="eyebrow">Beyond the Weekend Stand</span>
                <h2>Events and Custom Orders</h2>
                <p>
                  Beyond the weekend roadside stand, we put together seasonal flower buckets for smaller coastal gatherings and craft dried floral pieces. Fresh stems stay local to Coos Bay, while dried arrangements can be packed and shipped directly to your door.
                </p>
                <div class="cta-group">
                  <a href="/custom" class="btn btn--primary" data-route="/custom">Start a Custom Floral or Event Inquiry</a>
                  <a href="/shop" class="btn btn--outline" data-route="/shop">Shop Dried Florals &amp; Pottery</a>
                  <a
                    href="${INSTAGRAM_URL}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-link"
                  >
                    Browse Recent Drops on Instagram &rarr;
                  </a>
                </div>
              </div>

              <div class="collab-collage">
                <div class="collab-collage__item">
                  ${renderPhotoButton('shippableWreath', 'aspect-1-1')}
                  <p class="collab-collage__caption">Everlasting dried floral wreath</p>
                </div>
                <div class="collab-collage__item">
                  ${renderPhotoButton('pillarPottery', 'aspect-1-1')}
                  <p class="collab-collage__caption">Seasonal ceramic tree luminaries</p>
                </div>
              </div>
            </div>

            <div class="shippable-band__cards">
              <div class="offerings-grid">
                ${renderTextGalleryCard('eventFlowerBuckets', GALLERIES.events, 'home-offering-card', `
                  <span class="offering-card__num">Local only</span>
                  <h3>Event Flower Buckets</h3>
                  <p>
                    DIY bulk bloom buckets for smaller gatherings, tailored to what's blooming in our cutting patch. Please reach out 2&ndash;4 weeks ahead.
                  </p>
                `, 'event flower')}

                ${renderTextGalleryCard('customDriedFlorals', GALLERIES.dried, 'home-offering-card', `
                  <span class="offering-card__num">Pickup or ship</span>
                  <h3>Custom Dried Florals</h3>
                  <p>
                    Everlasting wreaths, mini bouquet magnets, and custom color-palette arrangements&mdash;usually ready within a few days.
                  </p>
                `, 'dried floral')}

                ${renderTextGalleryCard('pillarPottery', GALLERIES.pottery, 'home-offering-card', `
                  <span class="offering-card__num">Pickup or ship</span>
                  <h3>Handmade Pottery &amp; Seasonal Luminaries</h3>
                  <p>
                    Handmade bud vases, candles, vases, and seasonal ceramic tree luminaries may be available at the stand.
                  </p>
                `, 'pottery')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 5: Stand Summary, Logistics & Map -->
      ${renderStandVisitSection('visit', true)}
    `;
  }

  function renderCustomPage() {
    return `
      <!-- Section 1: Page Header -->
      <section class="page-hero">
        <div class="container">
          <div class="page-hero__inner">
            <span class="eyebrow">Custom Work &amp; Events</span>
            <h1>Seasonal Flower Buckets &amp; Dried Pieces</h1>
            <p class="page-hero__sub">
              Whether you're planning an intimate coastal gathering or ordering a custom dried arrangement, share what you have in mind below.
            </p>
          </div>
        </div>
      </section>

      <!-- Section 2: Offering Galleries -->
      <section class="section section--tight">
        <div class="container">
          <div class="offerings-grid custom-offerings-grid">
            ${renderGalleryCard('eventFlowerBuckets', GALLERIES.events, 'custom-offering-card', `
              <span class="offering-card__num">Local only</span>
              <h3>Event Flower Buckets &amp; Small Gatherings</h3>
              <p>
                DIY bulk bloom buckets and seasonal stems tailored to what's blooming in our Coos Bay cutting patch. Please reach out 2 to 4 weeks ahead of your event date.
              </p>
              <span class="offering-card__examples">Seasonal bucket and fresh bouquet examples</span>
            `)}

            ${renderGalleryCard('customDriedFlorals', GALLERIES.dried, 'custom-offering-card', `
              <span class="offering-card__num">Pickup or ship</span>
              <h3>Custom Dried Florals</h3>
              <p>
                Everlasting wreaths, mini bouquet magnets, and custom dried arrangements made to your color palette&mdash;typically ready within a few days depending on order size, and available for pickup or shipping.
              </p>
              <span class="offering-card__examples">Wreath and mini-bouquet examples</span>
              <a href="/shop" class="offering-card__inquiry-link" data-route="/shop">Shop ready-made dried pieces &rarr;</a>
            `)}
          </div>
        </div>
      </section>

      <!-- Section 3: Interactive Inquiry Form -->
      <section class="section">
        <div class="container">
          <div class="inquiry-panel" id="inquiry-panel">
            <div class="inquiry-panel__header">
              <span class="eyebrow">Start a Conversation</span>
              <h2>Custom Order &amp; Event Inquiry</h2>
              <p>
                Tell us a bit about your date, palette, or piece ideas. You can also reach out directly at
                <a class="text-link" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.
              </p>
            </div>

            <form id="custom-inquiry-form" novalidate>
              <div class="form-grid">
                <div class="form-field">
                  <label for="inq-name">Your Name *</label>
                  <input id="inq-name" name="name" type="text" placeholder="Jane Doe" required autocomplete="name" />
                  <span class="form-field__error" data-error-for="name"></span>
                </div>

                <div class="form-field">
                  <label for="inq-email">Email Address *</label>
                  <input id="inq-email" name="email" type="email" placeholder="jane@example.com" required autocomplete="email" />
                  <span class="form-field__error" data-error-for="email"></span>
                </div>

                <div class="form-field">
                  <label for="inq-phone">Phone (Optional)</label>
                  <input id="inq-phone" name="phone" type="tel" placeholder="(541) 555-0192" autocomplete="tel" />
                  <span class="form-field__error" data-error-for="phone"></span>
                </div>

                <div class="form-field">
                  <label for="inq-type">Inquiry Type *</label>
                  <select id="inq-type" name="type" required>
                    <option value="">Select an option...</option>
                    <option value="Event Flower Buckets / Small Gathering">Event Flower Buckets / Small Gathering</option>
                    <option value="Custom Fresh Bouquet (Local Pickup)">Custom Fresh Bouquet (Local Pickup)</option>
                    <option value="Custom Dried Arrangement (Pickup or Ship)">Custom Dried Florals (Pickup or Shipping)</option>
                    <option value="Other">Other</option>
                  </select>
                  <span class="form-field__error" data-error-for="type"></span>
                </div>

                <div class="form-field">
                  <label for="inq-date">Target Date / Season</label>
                  <input id="inq-date" name="date" type="text" placeholder="e.g., Late August or Holiday Season" />
                </div>

                <div class="form-field">
                  <label for="inq-budget">Budget (Optional)</label>
                  <input id="inq-budget" name="budget" type="text" placeholder="A rough idea helps us plan" />
                </div>

                <div class="form-field form-field--full">
                  <label for="inq-details">Project Details *</label>
                  <textarea
                    id="inq-details"
                    name="details"
                    placeholder="Share your color palette, bucket or piece count, pickup vs. shipping preference, or any inspiration..."
                    required
                  ></textarea>
                  <span class="form-field__error" data-error-for="details"></span>
                </div>
              </div>

              <div class="form-actions">
                <span class="form-note">Sending opens a pre-filled email to ${CONTACT_EMAIL} in your mail app.</span>
                <button type="submit" class="btn btn--primary">Send Inquiry</button>
              </div>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  function renderFarmstandPage() {
    return `
      <section class="page-hero farmstand-page-hero">
        <div class="container">
          <div class="farmstand-page-hero__grid">
            <div class="page-hero__inner">
              <span class="eyebrow">Weekend Farmstand</span>
              <h1>Seasonal Finds, Grown &amp; Made Here</h1>
              <p class="page-hero__sub">
                Browse examples of what we bring to the self-serve stand. Flowers, pottery, and homestead goods change with the season and weekend harvest.
              </p>
              <div class="cta-group">
                <a href="/farmstand#farmstand-visit" class="btn btn--primary" data-route="/farmstand" data-anchor="farmstand-visit">Hours &amp; Directions</a>
                <a href="${ONESTAND_URL}" target="_blank" rel="noopener noreferrer" class="text-link">See this weekend's stand on OneStand &rarr;</a>
              </div>
            </div>
            <div class="farmstand-page-hero__photo">
              ${renderPhotoButton('roadsideStand', 'aspect-4-3', '', 'lazy', GALLERIES.stand, 'stand')}
              <p class="farmstand-page-hero__caption">The Piper's Petals neighborhood honor stand in Coos Bay</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">Browse by Category</span>
            <h2>Farmstand Menu &amp; Examples</h2>
            <p>Open a category card to browse its related photos. Selection and availability vary with the season and may sell out.</p>
          </div>

          <div class="offerings-grid farmstand-grid">
            ${renderGalleryCard('bqWrappedGroup', [...GALLERIES.market, ...GALLERIES.florals.filter((k) => !GALLERIES.market.includes(k))], 'farmstand-card', `
              <span class="offering-card__num">Fresh florals</span>
              <h3>Seasonal Bouquets</h3>
              <p>Fresh-cut stems gathered from the cutting patch, with arrangements shaped by what's blooming.</p>
              <span class="farmstand-card__inventory-label">Typical examples</span>
              <ul class="farmstand-card__inventory">
                <li>Handwrapped market bouquets</li>
                <li>Mason jar arrangements</li>
              </ul>
              <a href="/custom#inquiry-panel" class="offering-card__inquiry-link" data-route="/custom" data-anchor="inquiry-panel" data-inquiry-type="Custom Fresh Bouquet (Local Pickup)">Ask about a local custom bouquet &rarr;</a>
            `)}

            ${renderGalleryCard('customDriedFlorals', GALLERIES.dried, 'farmstand-card', `
              <span class="offering-card__num">Everlasting florals</span>
              <h3>Dried Wreaths &amp; Mini Bouquets</h3>
              <p>Handmade dried pieces in seasonal colors and natural textures.</p>
              <span class="farmstand-card__inventory-label">Typical examples</span>
              <ul class="farmstand-card__inventory">
                <li>Dried flower wreaths</li>
                <li>Mini bouquet magnets</li>
              </ul>
              <a href="/shop" class="offering-card__inquiry-link" data-route="/shop">Shop dried florals online &rarr;</a>
            `)}

            ${renderGalleryCard('potVaseDrip', GALLERIES.pottery, 'farmstand-card', `
              <span class="offering-card__num">Handmade pottery</span>
              <h3>Small-Batch Ceramics</h3>
              <p>Handmade bud vases, candles, vases, and seasonal ceramic tree luminaries may be available at the stand.</p>
              <span class="farmstand-card__inventory-label">Examples</span>
              <ul class="farmstand-card__inventory">
                <li>Bud vases, candles, and vases</li>
                <li>Seasonal ceramic tree luminaries</li>
              </ul>
              <a href="/shop" class="offering-card__inquiry-link" data-route="/shop">Shop pottery online &rarr;</a>
            `)}

            ${renderGalleryCard('pillarHomestead', GALLERIES.homestead, 'farmstand-card', `
              <span class="offering-card__num">Orchard &amp; homestead</span>
              <h3>Preserves &amp; Seasonal Harvests</h3>
              <p>Small-batch goods from our orchard, flock, and neighboring hives.</p>
              <span class="farmstand-card__inventory-label">Typical examples</span>
              <ul class="farmstand-card__inventory">
                <li>Assorted jams and apple juice</li>
                <li>Farm fresh duck and chicken eggs</li>
                <li>Seasonal apples, Asian pears, and plums</li>
                <li>Local honey</li>
              </ul>
            `)}
          </div>
        </div>
      </section>

      ${renderStandVisitSection('farmstand-visit')}
    `;
  }

  function renderPressPage() {
    const shortBio = `Piper's Petals is a small-scale cut flower farm and orchard with handmade pottery located on the Southern Oregon Coast in Coos Bay. Named after farm dog Piper and tended alongside a flock of laying ducks and chickens, the weekend neighborhood stand brings together seasonal bouquets, handmade ceramics, orchard fruit preserves and juice, small-batch jams, and local honey. Faith Neff founded Piper's Petals in 2026 after retiring from the Coast Guard, and was named Volunteer of the Year by Wild Rivers Land Trust.`;
    const extendedBio = `Located at the corner of Norby Lane and Olive Barber Road in Coos Bay, Oregon, Piper's Petals brings together seasonal cut-flower growing, handmade pottery, and small-batch homestead goods. Faith Neff started the farm in 2026 after retiring from the Coast Guard, as a way to reconnect with the land and her community. Open Friday through Sunday on fair-weather weekends, the self-serve honor stand offers handwrapped market bouquets, mason jar arrangements, dried flower wreaths, mini bouquet magnets, assorted jams, apple juice, farm fresh duck and chicken eggs, and local honey, alongside handmade pottery and seasonal ceramic tree luminaries. Named after farm dog Piper and tended alongside a flock of laying ducks and chickens, Piper's Petals celebrates stewardship, seasonal craft, and neighborly South Coast living.`;

    return `
      <!-- Section 1: EPK Header & Quick Fact Sheet -->
      <section class="page-hero">
        <div class="container epk-header-grid">
          <div>
            <span class="eyebrow">Electronic Press Kit</span>
            <h1>Piper's Petals &mdash; Coos Bay, Oregon</h1>
            <p class="page-hero__sub">
              Story angles, brand facts, conservation recognition, and press assets for media, tourism features, and community profiles.
            </p>
            <div class="cta-group">
              <button type="button" class="btn btn--primary btn--sm" id="print-epk-btn">Print / Save EPK as PDF</button>
              <a href="mailto:${CONTACT_EMAIL}" class="btn btn--outline btn--sm">Press Contact: ${CONTACT_EMAIL}</a>
            </div>
          </div>

          <aside class="fact-box" aria-label="At-a-Glance Fact Sheet">
            <h2 class="fact-box__title">At-a-Glance Facts</h2>
            <dl class="fact-list">
              <div>
                <dt>Founder</dt>
                <dd>Faith Neff</dd>
              </div>
              <div>
                <dt>Founded</dt>
                <dd>2026, after Faith's retirement from the U.S. Coast Guard</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>Coos Bay, Oregon (Southern Oregon Coast)</dd>
              </div>
              <div>
                <dt>Recognition &amp; Training</dt>
                <dd>Named Volunteer of the Year by Wild Rivers Land Trust (featured in their newsletter); starting local Master Gardener course in January</dd>
              </div>
              <div>
                <dt>Offerings</dt>
                <dd>Seasonal cut flowers, dried florals, handmade pottery &amp; luminaries, orchard fruit &amp; apple juice, assorted jams, duck &amp; chicken eggs, and local honey</dd>
              </div>
              <div>
                <dt>Stand Location</dt>
                <dd>Corner of Norby Ln &amp; Olive Barber Rd (Fri&ndash;Sun, fair weather)</dd>
              </div>
              <div>
                <dt>Social &amp; Contact</dt>
                <dd>
                  <a class="text-link" href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer">@pipers.petals.or</a>
                  &nbsp;|&nbsp;
                  <a class="text-link" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
                  &nbsp;|&nbsp;
                  <a class="text-link" href="${ONESTAND_URL}" target="_blank" rel="noopener noreferrer">OneStand</a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <!-- Section 2: Story Angles & Copy-Ready Brand Bios -->
      <section class="section section--tight">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">Copy-Ready Press Bios</span>
            <h2>Brand Story &amp; Editorial Angles</h2>
          </div>

          <div class="press-bios-grid">
            <article class="press-bio-card">
              <div class="press-bio-card__top">
                <h3>Short Bio (50 Words)</h3>
                <button type="button" class="btn btn--outline btn--sm" data-copy-text="${shortBio.replace(/"/g, '&quot;')}">Copy</button>
              </div>
              <p>${shortBio}</p>
            </article>

            <article class="press-bio-card">
              <div class="press-bio-card__top">
                <h3>Extended Farm Story (150 Words)</h3>
                <button type="button" class="btn btn--outline btn--sm" data-copy-text="${extendedBio.replace(/"/g, '&quot;')}">Copy</button>
              </div>
              <p>${extendedBio}</p>
              <blockquote class="press-bio-card__quote">&ldquo;Tending the farm from seed to harvest and sharing our abundance with others has been just the medicine my heart craved.&rdquo; &mdash; Faith Neff</blockquote>
            </article>
          </div>

          <div class="angles-grid">
            <article class="angle-card">
              <span class="eyebrow">Stewardship</span>
              <h3>Stewardship &amp; Community Roots</h3>
              <p>How Wild Rivers Land Trust's Volunteer of the Year brings conservation-minded growing to a neighborhood roadside stand in Coos Bay.</p>
            </article>
            <article class="angle-card">
              <span class="eyebrow">Honor stand</span>
              <h3>The Modern Coastal Honor Stand</h3>
              <p>Reviving neighborly self-serve farmstands on the Southern Oregon Coast with Venmo QR honor-box pickup and fair-weather seasonal harvests.</p>
            </article>
            <article class="angle-card">
              <span class="eyebrow">Second chapter</span>
              <h3>From Coast Guard to Cutting Garden</h3>
              <p>After retiring from the Coast Guard in 2026, Faith turned to growing from seed as a way to reconnect with the land and her South Coast neighbors.</p>
            </article>
            <article class="angle-card">
              <span class="eyebrow">Craft</span>
              <h3>Soil to Stoneware</h3>
              <p>Growing heirloom blooms from seed and crafting handmade stoneware bud vases and seasonal luminaries on the South Coast.</p>
            </article>
          </div>
        </div>
      </section>

      <!-- Section 3: Community & Conservation Highlights -->
      <section class="section section--alt">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">Community &amp; Stewardship</span>
            <h2>Recognition &amp; Conservation Highlights</h2>
          </div>

          <div class="collabs-grid">
            <article class="collab-card">
              <span class="collab-card__tag">Conservation Award</span>
              <h3>Wild Rivers Land Trust &mdash; Volunteer of the Year</h3>
              <p>Recognized by Wild Rivers Land Trust for local stewardship and featured in their newsletter for running the neighborhood farmstand.</p>
            </article>

            <article class="collab-card">
              <span class="collab-card__tag">Horticulture</span>
              <h3>Master Gardener Training</h3>
              <p>Starting the local Master Gardener course this January to deepen coastal horticulture and sustainable growing practices.</p>
            </article>

            <article class="collab-card">
              <span class="collab-card__tag">Press &amp; Profiles</span>
              <h3>Media &amp; Local Features</h3>
              <p>Available for South Coast profiles, gardening features, and community stories&mdash;reach out directly by email.</p>
              <a href="mailto:${CONTACT_EMAIL}" class="text-link">${CONTACT_EMAIL} &rarr;</a>
            </article>
          </div>
        </div>
      </section>

      <!-- Section 4: Press Photo Grid & Brand Marks -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">Media Assets</span>
            <h2>Press Photo Grid &amp; Brand Marks</h2>
            <p>Click any thumbnail to inspect full-size in the on-site viewer. High-resolution print files will be bundled in the downloadable kit.</p>
          </div>

          <div class="press-assets-layout">
            <div class="press-photo-grid">
              <div class="press-photo-card">
                ${renderPhotoButton('roadsideStand', 'aspect-4-3')}
                <p class="press-photo-card__label">Roadside Stand &amp; Seasonal Goods</p>
                <p class="press-photo-card__meta">Landscape photo</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('pillarFlorals', 'aspect-4-3')}
                <p class="press-photo-card__label">Seasonal Flowers</p>
                <p class="press-photo-card__meta">Landscape photo</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('potVaseDrip', 'aspect-4-3')}
                <p class="press-photo-card__label">Handmade Pottery</p>
                <p class="press-photo-card__meta">Landscape photo</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('pillarHomestead', 'aspect-4-3')}
                <p class="press-photo-card__label">Orchard Preserves</p>
                <p class="press-photo-card__meta">Landscape photo</p>
              </div>
            </div>

            <aside class="brand-kit-card">
              <span class="eyebrow">Official Brand Mark</span>
              ${renderStampPreviewSvg()}
              <h3>Circular Brand Stamp</h3>
              <p>Logo and brand mark files for press and partner use.</p>
              <button type="button" class="btn btn--primary" id="download-kit-btn">
                Download Media Kit (.zip placeholder)
              </button>
              <span class="founder-note founder-note--compact">[Note: Replace with final logo/stamp artwork &amp; attach a real .zip media kit when ready.]</span>
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  function renderShopPage() {
    return `
      <section class="page-hero">
        <div class="container">
          <div class="page-hero__inner">
            <span class="eyebrow">Shop Online</span>
            <h1>Dried Florals &amp; Handmade Goods</h1>
            <p class="page-hero__sub">
              A small selection of pieces available to ship or pick up. Fresh flowers stay at the weekend stand.
            </p>
          </div>
        </div>
      </section>

      <section class="section section--tight shop">
        <div class="container">
          <div class="shop__toolbar">
            <div class="shop-tabs" role="tablist" aria-label="Shop collections"></div>
            <button type="button" class="btn btn--outline btn--sm shop__cart-btn" data-open-cart>View Cart</button>
          </div>

          <p class="shop__status form-note" role="status">Loading the shop&hellip;</p>

          <!-- Hidden index: which products are in which collection. Cards are
               built separately (see buildShopGrid) so option pickers work.
               Hidden via a wrapper: Shopify forces its own elements to
               display: contents, which overrides the hidden attribute. -->
          <div class="shop__index-wrap" hidden>
          <shopify-list-context class="shop__index" type="collection" query="collections" first="20">
            <template>
              <div data-shop-collection shopify-attr--data-handle="collection.handle">
                <span data-shop-collection-title><shopify-data query="collection.title"></shopify-data></span>
                <shopify-list-context type="product" query="collection.products" first="50">
                  <template>
                    <span data-shop-product shopify-attr--data-handle="product.handle"></span>
                  </template>
                </shopify-list-context>
              </div>
            </template>
          </shopify-list-context>
          </div>

          <div class="shop-grid" role="tabpanel" aria-live="polite"></div>
        </div>
      </section>
    `;
  }

  /* One product card. The outer <div> is the card the site styles and hides
     (Shopify forces <shopify-context> to display: contents, so it can't be
     hidden or given a box itself). Each card is its own product context,
     so choosing a size or color updates only that card: price, sold-out
     state, and photo (when the variant has its own image in Shopify).
     Inside a shared list, Shopify refetches the whole list on every
     choice and resets it, which is why cards aren't rendered there. */
  function renderShopCard(handle) {
    return `
      <div class="shop-card" data-product="${escapeHtml(handle)}">
      <shopify-context type="product" handle="${escapeHtml(handle)}">
        <template>
          <article class="shop-card__inner">
            <div class="shop-card__media">
              <shopify-media query="product.selectedOrFirstAvailableVariant.image" width="600" height="600"></shopify-media>
            </div>
            <div class="shop-card__body">
              <h3 class="shop-card__title"><shopify-data query="product.title"></shopify-data></h3>
              <p class="shop-card__price"><shopify-money query="product.selectedOrFirstAvailableVariant.price"></shopify-money></p>
              <shopify-variant-selector class="shop-card__options"></shopify-variant-selector>
              <button type="button" class="btn btn--primary btn--sm shop-card__add" data-add-to-cart
                shopify-attr--disabled="!product.selectedOrFirstAvailableVariant.availableForSale">Add to Cart</button>
            </div>
          </article>
        </template>
        <div class="shop-card__placeholder" shopify-loading-placeholder></div>
      </shopify-context>
      </div>
    `;
  }

  /* Shopify components load once, the first time the shop is visited, and
     the store + cart elements then stay in <body> so the cart survives
     navigating between pages. */
  function ensureShopifyLoaded() {
    if (document.querySelector('shopify-store')) return;
    const store = document.createElement('shopify-store');
    store.setAttribute('store-domain', SHOPIFY.storeDomain);
    store.setAttribute('public-access-token', SHOPIFY.publicAccessToken);
    store.setAttribute('country', 'US');
    store.setAttribute('language', 'en');
    const cart = document.createElement('shopify-cart');
    cart.id = 'shop-cart';
    document.body.append(store, cart);
    const script = document.createElement('script');
    script.type = 'module';
    script.src = SHOPIFY.componentsUrl;
    script.onerror = () => setShopStatus('error');
    document.head.appendChild(script);
  }

  function setShopStatus(state) {
    const status = document.querySelector('.shop__status');
    if (!status) return;
    if (state === 'ready') {
      status.hidden = true;
      return;
    }
    status.hidden = false;
    status.innerHTML = state === 'error'
      ? `The shop couldn't load right now. Please try again in a moment, or email <a class="text-link" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.`
      : 'Loading the shop&hellip;';
  }

  /* Read the hidden index into [{ handle, title, products: [handles] }],
     "all" collection first, empty collections dropped. */
  function readShopIndex() {
    const collections = Array.from(document.querySelectorAll('.shop__index [data-shop-collection]'))
      .map((el) => ({
        handle: el.getAttribute('data-handle') || '',
        title: (el.querySelector('[data-shop-collection-title]') || {}).textContent || '',
        products: Array.from(el.querySelectorAll('[data-shop-product]'))
          .map((p) => p.getAttribute('data-handle'))
          .filter(Boolean)
      }))
      .filter((c) => c.handle && c.products.length);
    const isAll = (c) => c.handle === SHOPIFY.allCollectionHandle;
    return [...collections.filter(isAll), ...collections.filter((c) => !isAll(c))];
  }

  /* Build the grid once: one card per unique product, tagged with the
     collections it belongs to, so tabs filter without refetching. */
  function buildShopGrid(collections) {
    const grid = document.querySelector('.shop-grid');
    const tabsEl = document.querySelector('.shop-tabs');
    if (!grid || !tabsEl || !collections.length) return false;

    const membership = new Map();
    collections.forEach((c) => c.products.forEach((handle) => {
      if (!membership.has(handle)) membership.set(handle, []);
      membership.get(handle).push(c.handle);
    }));

    grid.innerHTML = Array.from(membership.keys()).map(renderShopCard).join('');
    grid.querySelectorAll('.shop-card').forEach((card) => {
      card.setAttribute('data-collections', membership.get(card.getAttribute('data-product')).join(' '));
    });

    tabsEl.innerHTML = '';
    collections.forEach((c) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'shop-tabs__tab';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('data-handle', c.handle);
      tab.textContent = c.handle === SHOPIFY.allCollectionHandle ? 'All' : c.title.trim() || c.handle;
      tab.addEventListener('click', () => selectShopTab(c.handle));
      tabsEl.appendChild(tab);
    });
    tabsEl.hidden = collections.length < 2;
    selectShopTab(collections[0].handle);
    return true;
  }

  function selectShopTab(handle) {
    document.querySelectorAll('.shop-tabs__tab').forEach((tab) => {
      const on = tab.getAttribute('data-handle') === handle;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll('.shop-grid .shop-card').forEach((card) => {
      card.hidden = !card.getAttribute('data-collections').split(' ').includes(handle);
    });
  }

  function mountShop() {
    const index = document.querySelector('.shop__index');
    if (!index) return;
    ensureShopifyLoaded();
    setShopStatus('loading');

    // The index renders asynchronously; once it settles, build the grid once.
    let built = false;
    let timer = null;
    const observer = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (built) return;
        const collections = readShopIndex();
        if (collections.length && buildShopGrid(collections)) {
          built = true;
          observer.disconnect();
          setShopStatus('ready');
        }
      }, 200);
    });
    observer.observe(index, { childList: true, subtree: true, attributes: true });

    // If nothing has rendered after a while, say so instead of spinning forever.
    setTimeout(() => {
      if (document.querySelector('.shop__index') === index && !built) setShopStatus('error');
    }, 12000);

    index.closest('.shop').addEventListener('click', (event) => {
      const cart = document.getElementById('shop-cart');
      if (!cart) return;
      if (event.target.closest('[data-add-to-cart]')) {
        cart.addLine(event).showModal();
      } else if (event.target.closest('[data-open-cart]')) {
        cart.showModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Router & Navigation
     ------------------------------------------------------------------------ */
  const ROUTES = {
    '/': {
      title: "Piper's Petals — Coos Bay Micro-Flower Farm, Pottery & Roadside Stand",
      render: renderHomePage
    },
    '/custom': {
      title: "Custom Orders & Events — Piper's Petals (Coos Bay, OR)",
      render: renderCustomPage
    },
    '/farmstand': {
      title: "Farmstand Menu & Seasonal Finds — Piper's Petals (Coos Bay, OR)",
      render: renderFarmstandPage
    },
    '/press': {
      title: "Press & Recognition (EPK) — Piper's Petals (Coos Bay, OR)",
      render: renderPressPage
    },
    '/shop': {
      title: "Shop Dried Florals & Pottery — Piper's Petals (Coos Bay, OR)",
      render: renderShopPage
    }
  };


  function getCurrentRoutePath() {
    if (USE_HASH_ROUTING) {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash.startsWith('/custom')) return '/custom';
      if (hash.startsWith('/farmstand')) return '/farmstand';
      if (hash.startsWith('/press')) return '/press';
      if (hash.startsWith('/shop')) return '/shop';
      return '/';
    }
    const p = window.location.pathname.replace(/\/$/, '');
    if (p.endsWith('/custom')) return '/custom';
    if (p.endsWith('/farmstand')) return '/farmstand';
    if (p.endsWith('/press')) return '/press';
    if (p.endsWith('/shop')) return '/shop';
    return '/';
  }

  function buildRouteUrl(routePath, anchor = '') {
    const pathPart = routePath === '/' ? `${BASE_PATH}/` : `${BASE_PATH}${routePath}`;
    return anchor ? `${pathPart}#${anchor}` : pathPart;
  }

  function updateActiveNav(routePath, anchor = '') {
    document.querySelectorAll('.site-nav__link').forEach((link) => {
      const linkRoute = link.getAttribute('data-route');
      const linkAnchor = link.getAttribute('data-anchor') || '';
      const isMatch = linkRoute === routePath && linkAnchor === anchor;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function navigateTo(routePath, anchor = '', push = true) {
    const normalized = ROUTES[routePath] ? routePath : '/';
    const app = document.getElementById('app');

    if (push) {
      if (USE_HASH_ROUTING) {
        window.location.hash = anchor ? `${normalized}#${anchor}` : normalized;
      } else {
        const targetUrl = buildRouteUrl(normalized, anchor);
        window.history.pushState({ routePath: normalized, anchor }, '', targetUrl);
      }
    }

    document.title = ROUTES[normalized].title;
    app.innerHTML = ROUTES[normalized].render();
    updateActiveNav(normalized, anchor);
    bindPageInteractions();
    closeMobileNav();

    if (anchor) {
      requestAnimationFrame(() => {
        const targetEl = document.getElementById(anchor);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Nav
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  function closeMobileNav() {
    if (!navToggle || !primaryNav) return;
    primaryNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* ------------------------------------------------------------------------
     On-Site Lightbox Gallery
     ------------------------------------------------------------------------ */
  const lightboxEl = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCategory = document.getElementById('lightbox-category');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeGalleryKeys = [];
  let activeGalleryIndex = 0;
  let lastFocusedEl = null;

  function renderLightboxItem() {
    const key = activeGalleryKeys[activeGalleryIndex];
    const photo = PHOTOS[key];
    if (!photo) return;
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt;
    lightboxCategory.textContent = photo.category;
    lightboxTitle.textContent = photo.title;
    lightboxCaption.textContent = photo.caption;
    lightboxCounter.textContent = `${activeGalleryIndex + 1} / ${activeGalleryKeys.length}`;
    lightboxPrev.disabled = activeGalleryKeys.length <= 1;
    lightboxNext.disabled = activeGalleryKeys.length <= 1;
  }

  function openLightbox(photoKey, triggerEl) {
    const pageTriggers = Array.from(document.querySelectorAll('#app [data-lightbox-key]'));
    const uniqueKeys = [...new Set(pageTriggers.map((el) => el.getAttribute('data-lightbox-key')))];
    const galleryAttribute = triggerEl && triggerEl.getAttribute('data-lightbox-gallery');
    const groupedKeys = galleryAttribute
      ? galleryAttribute.split(/\s+/).filter((key) => PHOTOS[key])
      : [];
    activeGalleryKeys = groupedKeys.length ? groupedKeys : uniqueKeys.length ? uniqueKeys : [photoKey];
    activeGalleryIndex = Math.max(0, activeGalleryKeys.indexOf(photoKey));
    lastFocusedEl = triggerEl || document.activeElement;

    renderLightboxItem();
    lightboxEl.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = lightboxEl.querySelector('.lightbox__close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (lightboxEl.hidden) return;
    lightboxEl.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  lightboxEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-lightbox-close]')) {
      closeLightbox();
    }
  });

  lightboxPrev.addEventListener('click', () => {
    if (!activeGalleryKeys.length) return;
    activeGalleryIndex = (activeGalleryIndex - 1 + activeGalleryKeys.length) % activeGalleryKeys.length;
    renderLightboxItem();
  });

  lightboxNext.addEventListener('click', () => {
    if (!activeGalleryKeys.length) return;
    activeGalleryIndex = (activeGalleryIndex + 1) % activeGalleryKeys.length;
    renderLightboxItem();
  });

  document.addEventListener('keydown', (e) => {
    if (lightboxEl.hidden) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      lightboxPrev.click();
    } else if (e.key === 'ArrowRight') {
      lightboxNext.click();
    }
  });

  /* ------------------------------------------------------------------------
     Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('demo-toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     Interactive Custom Inquiry Form
     ------------------------------------------------------------------------ */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function bindCustomInquiryForm() {
    const form = document.getElementById('custom-inquiry-form');
    const panel = document.getElementById('inquiry-panel');
    if (!form || !panel) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const type = String(data.get('type') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const date = String(data.get('date') || '').trim();
      const budget = String(data.get('budget') || '').trim();
      const details = String(data.get('details') || '').trim();

      form.querySelectorAll('.form-field__error').forEach((el) => {
        el.textContent = '';
      });

      let hasError = false;
      if (!name) {
        form.querySelector('[data-error-for="name"]').textContent = 'Please enter your name.';
        hasError = true;
      }
      if (!isValidEmail(email)) {
        form.querySelector('[data-error-for="email"]').textContent = 'Please enter a valid email address.';
        hasError = true;
      }
      if (!type) {
        form.querySelector('[data-error-for="type"]').textContent = 'Please choose an inquiry type.';
        hasError = true;
      }
      if (details.length < 10) {
        form.querySelector('[data-error-for="details"]').textContent = 'Please share a few details about your project.';
        hasError = true;
      }

      if (hasError) return;

      const subject = `${type} inquiry from ${name}`;
      const body = [
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone: ${phone}` : '',
        `Inquiry type: ${type}`,
        date ? `Target date / season: ${date}` : '',
        budget ? `Budget: ${budget}` : '',
        '',
        details
      ].filter((line, i, arr) => line !== '' || arr[i - 1] !== '').join('\n');
      const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoHref;

      panel.innerHTML = `
        <div class="confirmation-box">
          <span class="eyebrow">Almost there</span>
          <h3>Thank you, ${escapeHtml(name)}</h3>
          <p>
            Your <strong>${escapeHtml(type)}</strong> inquiry${date ? ` for <strong>${escapeHtml(date)}</strong>` : ''} should now be open in your email app, addressed to <strong>${CONTACT_EMAIL}</strong>. Press send there and we'll reply to <strong>${escapeHtml(email)}</strong>.
          </p>
          <p>
            Didn't open? <a class="text-link" href="${mailtoHref.replace(/"/g, '&quot;')}">Try again</a> or email us directly at
            <a class="text-link" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.
          </p>
          <button type="button" class="btn btn--outline btn--sm" id="reset-inquiry-btn">Start a New Inquiry</button>
        </div>
      `;

      const resetBtn = document.getElementById('reset-inquiry-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          navigateTo('/custom', '', false);
        });
      }
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function bindPageInteractions() {
    // Lightbox triggers
    document.querySelectorAll('#app [data-lightbox-key]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        openLightbox(btn.getAttribute('data-lightbox-key'), btn);
      });
    });

    // Custom inquiry form
    bindCustomInquiryForm();

    // Shopify shop (only on /shop)
    mountShop();

    // Press / EPK buttons
    document.querySelectorAll('[data-copy-text]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.getAttribute('data-copy-text');
        try {
          await navigator.clipboard.writeText(text);
          showToast('Copied press bio to clipboard.');
        } catch {
          showToast('Bio ready to copy from the card.');
        }
      });
    });

    const printBtn = document.getElementById('print-epk-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    const kitBtn = document.getElementById('download-kit-btn');
    if (kitBtn) {
      kitBtn.addEventListener('click', () => {
        showToast('Media Kit (.zip) is a placeholder in this demo — final high-res photos & logos will attach here.');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Global Click Delegation for Client-Side Routing
     ------------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-route]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    const targetRoute = link.getAttribute('data-route');
    const targetAnchor = link.getAttribute('data-anchor') || '';
    navigateTo(targetRoute, targetAnchor, true);
    const inquiryType = link.getAttribute('data-inquiry-type');
    if (inquiryType) {
      const inquiryTypeField = document.getElementById('inq-type');
      if (inquiryTypeField) inquiryTypeField.value = inquiryType;
    }
  });

  window.addEventListener('popstate', () => {
    const path = getCurrentRoutePath();
    const anchor = window.location.hash.replace(/^#/, '');
    navigateTo(path, anchor && !anchor.startsWith('/') ? anchor : '', false);
  });

  if (USE_HASH_ROUTING) {
    window.addEventListener('hashchange', () => {
      const raw = window.location.hash.replace(/^#/, '');
      const [routePart, anchorPart] = raw.split('#');
      navigateTo(routePart || '/', anchorPart || '', false);
    });
  }

  /* ------------------------------------------------------------------------
     Initialize App
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const initialPath = getCurrentRoutePath();
  const initialHash = window.location.hash.replace(/^#/, '');
  const initialAnchor = initialHash && !initialHash.startsWith('/') ? initialHash : '';
  navigateTo(initialPath, initialAnchor, false);
})();

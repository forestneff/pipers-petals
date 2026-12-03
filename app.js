/* ==========================================================================
   Piper's Petals — Interactive Website Application (v2 — Post-Founder Review)
   Client-side routing, on-site lightbox gallery, and interactive inquiry form
   ========================================================================== */

(() => {
  const USE_HASH_ROUTING = window.location.protocol === 'file:';
  const STAND_MAP_URL = 'https://maps.app.goo.gl/ZpjkivodPdZALpiy5';
  const CONTACT_EMAIL = 'info@piperspetals.com';

  /* ------------------------------------------------------------------------
     Base Path Resolution (Supports GitHub Pages subpath /pipers-petals/
     as well as root domains and local dev server)
     ------------------------------------------------------------------------ */
  function detectBasePath() {
    if (USE_HASH_ROUTING) return '.';
    const rawPath = window.location.pathname.replace(/\/index\.html$/, '');
    const stripped = rawPath.replace(/\/(custom|press)\/?$/, '').replace(/\/$/, '');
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
      src: `${ASSET_PREFIX}hero-harvest.jpg`,
      alt: 'Morning harvest buckets of Queeny Lime zinnias, blush dahlias, and snapdragons on a rustic cedar roadside stand in Coos Bay',
      category: 'Roadside Honor Stand',
      title: 'Morning Harvest at Norby Ln & Olive Barber Rd',
      caption: 'Freshly cut seasonal blooms stocked in galvanized buckets on fair-weather weekends at our honor-box roadside stand in Coos Bay, Oregon.'
    },
    growerPortrait: {
      src: `${ASSET_PREFIX}grower-portrait.jpg`,
      alt: 'Cutting garden harvest of seasonal zinnias and dahlias on the Southern Oregon Coast',
      category: 'Our Lil Farm',
      title: 'Coastal Cutting Patch & Micro-Farm',
      caption: 'Growing seasonal blooms from seed alongside our orchard and flock of laying ducks in Coos Bay, Oregon.'
    },
    pillarFlorals: {
      src: `${ASSET_PREFIX}pillar-florals.jpg`,
      alt: 'Kraft-paper wrapped bouquets and mason jar floral arrangement featuring Queeny Lime zinnias, dahlias, and strawflowers',
      category: 'Grown by Seed',
      title: 'Fresh & Dried Seasonal Florals',
      caption: 'Wrapped bouquets ($25), mason jar arrangements ($15), statice bunches ($8), dried wreaths ($50), and mini bouquet magnets ($5) — dependent on what is in bloom.'
    },
    pillarPottery: {
      src: `${ASSET_PREFIX}pillar-pottery.jpg`,
      alt: 'Wheel-thrown stoneware bud vases and textured ceramic stem vessels on a sunlit wooden shelf',
      category: 'Made by Hand',
      title: 'Small-Batch Stoneware Pottery',
      caption: 'Wheel-thrown bud vases, textured stem vessels, and seasonal ceramic pieces like Christmas tree luminaries crafted in small batches.'
    },
    pillarHomestead: {
      src: `${ASSET_PREFIX}pillar-homestead.jpg`,
      alt: 'Duck eggs in a ceramic bowl, bottled unsprayed apple juice, and small-batch jams on a farm table',
      category: 'Orchard & Homestead',
      title: 'Orchard Fruit, Apple Juice, Eggs & Local Honey',
      caption: 'Duck & chicken eggs ($5/doz), unsprayed apple juice ($10), seasonal 5 lb bags of apples & Asian pears, quart baskets of plums, assorted jams, Plum BBQ sauce, and local honey (Katie\'s Bees).'
    },
    shippableWreath: {
      src: `${ASSET_PREFIX}collab-wreath.jpg`,
      alt: 'Handcrafted everlasting dried strawflower and coastal grass wreath hanging on weathered cedar wood',
      category: 'Available to Ship',
      title: 'Everlasting Dried Floral Wreath ($50)',
      caption: 'Long-lasting dried floral wreath crafted from summer-harvested strawflowers, statice, and coastal botanicals. Available for local pickup or shipping.'
    }
  };

  /* ------------------------------------------------------------------------
     SVG Helpers (Icons, Map Embed, Circular Stamp)
     ------------------------------------------------------------------------ */
  const ICONS = {
    pin: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
    clock: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    box: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12V8H4v4"></path><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"></path><path d="M10 12h4"></path><path d="M2 8l2-4h16l2 4"></path></svg>`,
    spark: `<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`,
    zoom: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>`,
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

  function renderPhotoButton(photoKey, aspectClass, extraClass = '') {
    const p = PHOTOS[photoKey];
    return `
      <button
        type="button"
        class="photo-trigger ${aspectClass} ${extraClass}"
        data-lightbox-key="${photoKey}"
        aria-label="Inspect larger photo: ${p.title}"
      >
        <img src="${p.src}" alt="${p.alt}" loading="lazy" />
        <span class="photo-trigger__badge">${ICONS.zoom} View</span>
      </button>
    `;
  }

  /* ------------------------------------------------------------------------
     Page Templates
     ------------------------------------------------------------------------ */
  function renderHomePage() {
    return `
      <!-- Section 1: Location-Anchored Hero -->
      <section class="hero">
        <div class="container hero__grid">
          <div class="hero__content">
            <span class="eyebrow">Coos Bay &bull; Southern Oregon Coast</span>
            <h1>Seasonal Flowers, Handmade Pottery &amp; Small-Batch Preserves</h1>
            <p class="hero__subcopy">
              Grown from seed, thrown by hand, and stocked on fair-weather weekends at our honor-box roadside stand on the corner of Norby Lane and Olive Barber Road.
            </p>
            <div class="cta-group">
              <a href="/#visit" class="btn btn--primary" data-route="/" data-anchor="visit">Plan a Stand Visit</a>
              <a href="/custom" class="btn btn--outline" data-route="/custom">Custom &amp; Event Orders</a>
            </div>
          </div>

          <div class="hero__media">
            ${renderPhotoButton('heroHarvest', 'aspect-4-3', 'hero__frame')}
            <div class="hero__caption">
              <span>Morning harvest buckets &amp; roadside honor stand</span>
              <span>Click any photo to inspect</span>
            </div>
            <span class="founder-note founder-note--compact">[Note: Demo photo &mdash; swap with a real roadside stand / harvest photo.]</span>
          </div>
        </div>
      </section>

      <!-- Section 2: Grower Bio & "Follow the Farm" Strip -->
      <section class="section section--tight" id="story">
        <div class="container">
          <div class="bio-card">
            <figure class="bio-card__figure">
              ${renderPhotoButton('growerPortrait', 'aspect-4-5')}
              <figcaption class="bio-card__caption">
                Seasonal cutting patch &amp; orchard in Coos Bay.
              </figcaption>
              <span class="founder-note founder-note--compact">[Note: Demo photo &mdash; swap with a real garden/harvest photo.]</span>
            </figure>

            <div class="bio-card__body">
              <span class="eyebrow">Our Lil Farm</span>
              <h2>Rooted in slow coastal mornings and handmade craft</h2>
              <p>
                Welcome to Piper's Petals&mdash;a small-scale cutting patch, orchard, and handmade pottery venture in Coos Bay. Named after farm dog Piper and tended alongside our flock of laying ducks (including Rosie and Harley), our weekend neighborhood stand brings together seasonal bouquets, handmade ceramics, unsprayed orchard fruit and juice, small-batch jams, and local honey.
              </p>
              <p>
                <span class="founder-note">[Note: Optional 1&ndash;2 sentences on the year you started and what inspired Piper's Petals.]</span>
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
                href="https://www.instagram.com/pipers.petals.or/"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--primary btn--sm"
              >
                ${ICONS.spark}
                <span>Follow @pipers.petals.or</span>
              </a>
              <span class="sage-pill">Also on OneStand</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 3: The Three Pillars — What's at the Stand -->
      <section class="section">
        <div class="container">
          <div class="section-header section-header--center">
            <span class="eyebrow">At the Roadside Stand</span>
            <h2>Grown by Seed, Made by Hand, Shared Locally</h2>
            <p>
              Offerings shift with the coastal weather and what is in bloom or harvest each weekend. Tap any photo for a closer look.
            </p>
          </div>

          <div class="pillars-grid">
            <article class="pillar-card">
              <div>
                ${renderPhotoButton('pillarFlorals', 'aspect-1-1')}
                <span class="founder-note founder-note--compact">[Note: Demo photo &mdash; swap with real bouquet &amp; dried floral photos.]</span>
              </div>
              <div>
                <h3 class="pillar-card__title">Fresh &amp; Dried Florals</h3>
                <p class="pillar-card__desc">
                  Harvested in the cool morning sun and dependent on what's in bloom&mdash;featuring Queeny Lime zinnias, Eveline dahlias, snapdragons, strawflowers, and everlasting dried pieces.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Typical Stand Menu</span>
                <p class="pillar-card__menu-items">
                  Wrapped Bouquets ($25) &bull; Mason Jar Arrangements ($15) &bull; Statice Bunches ($8) &bull; Dried Wreaths ($50) &bull; Mini Bouquet Magnets ($5)
                </p>
              </div>
            </article>

            <article class="pillar-card">
              <div>
                ${renderPhotoButton('pillarPottery', 'aspect-1-1')}
                <span class="founder-note founder-note--compact">[Note: Demo photo &mdash; swap with real pottery &amp; luminary photos.]</span>
              </div>
              <div>
                <h3 class="pillar-card__title">Handmade Pottery</h3>
                <p class="pillar-card__desc">
                  Small-batch stoneware bud vases, stem vessels, and seasonal pieces like ceramic Christmas tree luminaries crafted by hand to pair with seasonal stems.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Small-Batch &amp; Seasonal Drops</span>
                <p class="pillar-card__menu-items">
                  Wheel-Thrown Bud Vases &amp; Stem Vessels (By Inquiry &amp; Upcoming Drops) &bull; Seasonal Ceramic Christmas Tree Luminaries
                </p>
              </div>
            </article>

            <article class="pillar-card">
              <div>
                ${renderPhotoButton('pillarHomestead', 'aspect-1-1')}
                <span class="founder-note founder-note--compact">[Note: Demo photo &mdash; swap with real orchard, egg, juice &amp; jam photos.]</span>
              </div>
              <div>
                <h3 class="pillar-card__title">Orchard &amp; Homestead Goods</h3>
                <p class="pillar-card__desc">
                  Seasonal harvests from our unsprayed orchard, pond-raised flock, and neighboring hives&mdash;preserved and bottled in small batches.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Typical Stand Menu</span>
                <p class="pillar-card__menu-items">
                  Duck &amp; Chicken Eggs ($5/doz) &bull; Unsprayed Apple Juice ($10) &bull; 5 lb Bags of Apples &amp; Asian Pears &bull; Quart Baskets of Plums (Seasonal) &bull; Assorted Small-Batch Jams &amp; Plum BBQ Sauce &bull; Local Honey (Katie's Bees)
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Section 4: Shippable Dried Arrangements & Pottery -->
      <section class="section section--tight">
        <div class="container">
          <div class="shippable-band">
            <div class="shippable-band__copy">
              <span class="eyebrow">Available to Ship</span>
              <h2>Everlasting Dried Florals &amp; Small-Batch Pottery</h2>
              <p>
                Not local to Coos Bay or missed the weekend stand? While fresh stems stay local to the South Coast, our dried floral wreaths ($50), custom dried arrangements, and select handmade pottery pieces can be packed and shipped directly to your door.
              </p>
              <div class="cta-group">
                <a href="/custom" class="btn btn--primary" data-route="/custom">Inquire About Current Pieces</a>
                <a
                  href="https://www.instagram.com/pipers.petals.or/"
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
                <p class="collab-collage__caption">Everlasting dried floral wreath ($50)</p>
              </div>
              <div class="collab-collage__item">
                ${renderPhotoButton('pillarPottery', 'aspect-1-1')}
                <p class="collab-collage__caption">Small-batch stoneware bud vases &amp; vessels</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 5: Roadside Stand Logistics & Honor-Box Guide -->
      <section class="section" id="visit">
        <div class="container">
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
                      on Instagram Stories for the most up-to-date weekend weather calls and restocks, or check occasional stand listings on the <strong>OneStand</strong> app.
                    </p>
                  </div>
                </li>
              </ul>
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

      <!-- Section 6: Custom Orders & Events Highlight -->
      <section class="section section--tight">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">Custom Work &amp; Small Events</span>
            <h2>Flower Buckets, Custom Dried Pieces &amp; Pottery</h2>
            <p>
              Planning a coastal gathering or looking for a custom dried arrangement or ceramic piece? Share what you have in mind and we'll build around what's in season in Coos Bay.
            </p>
          </div>

          <div class="offerings-grid">
            <article class="offering-card">
              <span class="offering-card__num">01 &bull; EVENT BUCKETS</span>
              <h3>Event Flower Buckets</h3>
              <p>
                DIY bulk bloom buckets for smaller gatherings, tailored to what's blooming in our cutting patch. Please reach out 2&ndash;4 weeks ahead.
              </p>
            </article>

            <article class="offering-card">
              <span class="offering-card__num">02 &bull; DRIED BOTANICALS</span>
              <h3>Custom Dried Florals</h3>
              <p>
                Everlasting wreaths ($50+), mini bouquet magnets ($5), and custom color-palette arrangements&mdash;usually ready within a few days, for pickup or shipping.
              </p>
            </article>

            <article class="offering-card">
              <span class="offering-card__num">03 &bull; CERAMICS</span>
              <h3>Pottery &amp; Seasonal Luminaries</h3>
              <p>
                Ask about currently available bud vases, stem vessels, or seasonal ceramic Christmas tree luminaries (local pickup or shipping).
              </p>
            </article>
          </div>

          <div class="cta-group">
            <a href="/custom" class="btn btn--primary" data-route="/custom">Start a Custom or Event Inquiry</a>
            <a href="mailto:${CONTACT_EMAIL}" class="text-link">Or email ${CONTACT_EMAIL} &rarr;</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderCustomPage() {
    return `
      <!-- Section 1: Page Header -->
      <section class="page-hero">
        <div class="container">
          <div class="page-hero__inner">
            <span class="eyebrow">Custom Work &amp; Events</span>
            <h1>Seasonal Flower Buckets, Dried Pieces &amp; Studio Pottery</h1>
            <p class="page-hero__sub">
              Whether you're planning an intimate coastal gathering, ordering a custom dried arrangement, or inquiring about shippable pottery, share what you have in mind below.
            </p>
          </div>
        </div>
      </section>

      <!-- Section 2: 3 Offering Cards -->
      <section class="section section--tight">
        <div class="container">
          <div class="offerings-grid">
            <article class="offering-card">
              <span class="offering-card__num">01 &bull; EVENT BUCKETS</span>
              <h3>Event Flower Buckets &amp; Small Gatherings</h3>
              <p>
                DIY bulk bloom buckets and seasonal stems tailored to what's blooming in our Coos Bay cutting patch. Please reach out 2 to 4 weeks ahead of your event date.
              </p>
            </article>

            <article class="offering-card">
              <span class="offering-card__num">02 &bull; DRIED BOTANICALS</span>
              <h3>Custom Dried Florals</h3>
              <p>
                Everlasting wreaths ($50+), mini bouquet magnets ($5), and custom dried arrangements made to your color palette&mdash;typically ready within a few days depending on order size, and available for pickup or shipping.
              </p>
            </article>

            <article class="offering-card">
              <span class="offering-card__num">03 &bull; CERAMICS</span>
              <h3>Handmade Pottery &amp; Seasonal Luminaries</h3>
              <p>
                Inquire about currently available bud vases, stem vessels, or seasonal pieces like ceramic Christmas tree luminaries (local pickup or shipping available).
              </p>
            </article>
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
                    <option value="Custom Dried Arrangement (Pickup or Ship)">Custom Dried Arrangement (Pickup or Ship)</option>
                    <option value="Available Pottery / Ceramic Piece">Available Pottery / Ceramic Piece</option>
                    <option value="Other">Other</option>
                  </select>
                  <span class="form-field__error" data-error-for="type"></span>
                </div>

                <div class="form-field">
                  <label for="inq-date">Target Date / Season</label>
                  <input id="inq-date" name="date" type="text" placeholder="e.g., Late August or Holiday Season" />
                </div>

                <div class="form-field">
                  <label for="inq-budget">Estimated Budget Range</label>
                  <select id="inq-budget" name="budget">
                    <option value="Not sure yet">Not sure yet</option>
                    <option value="Under $75">Under $75</option>
                    <option value="$75 – $150">$75 &ndash; $150</option>
                    <option value="$150 – $350">$150 &ndash; $350</option>
                    <option value="$350+">$350+</option>
                  </select>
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
                <span class="form-note">Demo mode: submissions display an on-page confirmation state.</span>
                <button type="submit" class="btn btn--primary">Send Inquiry</button>
              </div>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  function renderPressPage() {
    const shortBio = `Piper's Petals is a Coos Bay micro-flower farm, small-batch pottery maker, and fair-weather weekend honor-box roadside stand founded by Faith Neff on the Southern Oregon Coast. Named Volunteer of the Year by Wild Rivers Land Trust and starting local Master Gardener training in January, Faith pairs seasonal blooms with handmade ceramics, unsprayed orchard fruit, preserves, eggs, and local honey.`;
    const extendedBio = `Located at the corner of Norby Lane and Olive Barber Road in Coos Bay, Oregon, Piper's Petals brings together seasonal cut-flower growing, handmade stoneware pottery, and small-batch homestead goods. Open Friday through Sunday on fair-weather weekends, the self-serve locked honor stand offers wrapped bouquets ($25), mason jar arrangements ($15), statice bunches ($8), everlasting dried wreaths ($50), unsprayed orchard fruit and apple juice ($10), assorted small-batch jams, duck and chicken eggs ($5/doz), and local honey, alongside small-batch handmade pottery and seasonal ceramic luminaries. Founded by Faith Neff—named Volunteer of the Year by Wild Rivers Land Trust and starting local Master Gardener training in January—Piper's Petals celebrates stewardship, seasonal craft, and neighborly South Coast living.`;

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
                <dt>Location</dt>
                <dd>Coos Bay, Oregon (Southern Oregon Coast)</dd>
              </div>
              <div>
                <dt>Recognition &amp; Training</dt>
                <dd>Named Volunteer of the Year by Wild Rivers Land Trust (featured in their newsletter); starting local Master Gardener course in January</dd>
              </div>
              <div>
                <dt>Offerings</dt>
                <dd>Seasonal cut flowers, dried botanicals, handmade pottery &amp; luminaries, unsprayed orchard fruit &amp; apple juice, assorted small-batch jams, duck &amp; chicken eggs, and local honey</dd>
              </div>
              <div>
                <dt>Stand Location</dt>
                <dd>Corner of Norby Ln &amp; Olive Barber Rd (Fri&ndash;Sun, fair weather)</dd>
              </div>
              <div>
                <dt>Social &amp; Contact</dt>
                <dd>
                  <a class="text-link" href="https://www.instagram.com/pipers.petals.or/" target="_blank" rel="noopener noreferrer">@pipers.petals.or</a>
                  &nbsp;|&nbsp;
                  <a class="text-link" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
                  &nbsp;|&nbsp;
                  <span>OneStand App</span>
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
              <span class="founder-note founder-note--compact">[Note: Optional — add founding year or a short quote from Faith for journalists.]</span>
            </article>
          </div>

          <div class="angles-grid">
            <article class="angle-card">
              <span class="eyebrow">Angle 01</span>
              <h3>Stewardship &amp; Community Roots</h3>
              <p>How Wild Rivers Land Trust's Volunteer of the Year brings conservation-minded growing to a neighborhood roadside stand in Coos Bay.</p>
            </article>
            <article class="angle-card">
              <span class="eyebrow">Angle 02</span>
              <h3>The Modern Coastal Honor Stand</h3>
              <p>Reviving neighborly self-serve farmstands on the Southern Oregon Coast with Venmo QR honor-box pickup and fair-weather seasonal harvests.</p>
            </article>
            <article class="angle-card">
              <span class="eyebrow">Angle 03</span>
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
            <span class="founder-note founder-note--compact">[Note: Demo thumbnails below &mdash; replace with real high-res photography before sharing with media.]</span>
          </div>

          <div class="press-assets-layout">
            <div class="press-photo-grid">
              <div class="press-photo-card">
                ${renderPhotoButton('heroHarvest', 'aspect-4-3')}
                <p class="press-photo-card__label">Roadside Stand &amp; Harvest Buckets</p>
                <p class="press-photo-card__meta">4:3 landscape &bull; Demo placeholder</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('pillarFlorals', 'aspect-4-3')}
                <p class="press-photo-card__label">Seasonal Bouquets &amp; Dried Wreaths</p>
                <p class="press-photo-card__meta">1:1 harvest florals &bull; Demo placeholder</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('pillarPottery', 'aspect-4-3')}
                <p class="press-photo-card__label">Handmade Pottery</p>
                <p class="press-photo-card__meta">1:1 stoneware vessels &bull; Demo placeholder</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('pillarHomestead', 'aspect-4-3')}
                <p class="press-photo-card__label">Orchard &amp; Homestead Goods</p>
                <p class="press-photo-card__meta">1:1 eggs, juice &amp; jams &bull; Demo placeholder</p>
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
    '/press': {
      title: "Press & Recognition (EPK) — Piper's Petals (Coos Bay, OR)",
      render: renderPressPage
    }
  };

  function getCurrentRoutePath() {
    if (USE_HASH_ROUTING) {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash.startsWith('/custom')) return '/custom';
      if (hash.startsWith('/press')) return '/press';
      return '/';
    }
    const p = window.location.pathname.replace(/\/$/, '');
    if (p.endsWith('/custom')) return '/custom';
    if (p.endsWith('/press')) return '/press';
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
    activeGalleryKeys = uniqueKeys.length ? uniqueKeys : [photoKey];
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
      const date = String(data.get('date') || '').trim();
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

      panel.innerHTML = `
        <div class="confirmation-box">
          <span class="eyebrow">Inquiry Received (Demo Mode)</span>
          <h3>Thank you, ${escapeHtml(name)}!</h3>
          <p>
            Your <strong>${escapeHtml(type)}</strong> inquiry${date ? ` for <strong>${escapeHtml(date)}</strong>` : ''} was submitted in demo mode. On the live site, inquiries will route to <strong>${CONTACT_EMAIL}</strong> so we can reply to <strong>${escapeHtml(email)}</strong>.
          </p>
          <button type="button" class="btn btn--outline btn--sm" id="reset-inquiry-btn">Send Another Inquiry</button>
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
      btn.addEventListener('click', () => {
        openLightbox(btn.getAttribute('data-lightbox-key'), btn);
      });
    });

    // Custom inquiry form
    bindCustomInquiryForm();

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

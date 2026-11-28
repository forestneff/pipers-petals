/* ==========================================================================
   Piper's Petals — Interactive Demo Application
   Client-side routing, on-site lightbox gallery, and interactive form states
   ========================================================================== */

(() => {
  const USE_HASH_ROUTING = window.location.protocol === 'file:';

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
      caption: 'Freshly cut Queeny Lime zinnias, Eveline dahlias, and snapdragons stocked in galvanized buckets for weekend honor-box pickup on the Southern Oregon Coast.'
    },
    growerPortrait: {
      src: `${ASSET_PREFIX}grower-portrait.jpg`,
      alt: 'Grower holding freshly cut zinnias and dahlias in the Coos Bay cutting garden with Piper and laying ducks nearby',
      category: 'Our Lil Farm',
      title: 'Morning Rounds with Piper & the Flock',
      caption: 'Early coastal mornings tending the heirloom cutting patch, orchard trees, and pond-raised ducks Rosie and Harley in Coos Bay, Oregon.'
    },
    pillarFlorals: {
      src: `${ASSET_PREFIX}pillar-florals.jpg`,
      alt: 'Kraft-paper wrapped bouquets and mason jar floral arrangement featuring Queeny Lime zinnias, dahlias, and strawflowers',
      category: 'Grown by Seed',
      title: 'Fresh & Dried Seasonal Florals',
      caption: 'Wrapped bouquets ($10), dahlia bunches ($10), mason jar arrangements ($15), dried wreaths, and mini bouquet magnets harvested in the cool morning sun.'
    },
    pillarPottery: {
      src: `${ASSET_PREFIX}pillar-pottery.jpg`,
      alt: 'Wheel-thrown stoneware bud vases and textured ceramic stem vessels on a sunlit studio shelf',
      category: 'Made by Hand',
      title: 'Small-Batch Stoneware Pottery',
      caption: 'Wheel-thrown bud vases and textured stem vessels glazed in warm coastal tones inside our home pottery studio to pair directly with seasonal stems.'
    },
    pillarHomestead: {
      src: `${ASSET_PREFIX}pillar-homestead.jpg`,
      alt: 'Pastel green duck eggs in a ceramic bowl, bottled golden unsprayed apple juice, and small-batch blackberry and spiced plum jams',
      category: 'Orchard & Homestead',
      title: 'Orchard Preserves, Apple Juice & Duck Eggs',
      caption: 'Fresh green duck & chicken eggs, flash-pasteurized unsprayed apple juice, and low-sugar small-batch jams (Blackberry, Vanilla Pear, Spiced Plum) plus Plum BBQ Sauce.'
    },
    collabVase: {
      src: `${ASSET_PREFIX}collab-vase.jpg`,
      alt: 'Bespoke hand-thrown stoneware ceramic vase with coastal blooms on a tasting-room bar counter',
      category: 'Local Collaboration',
      title: 'Custom Stoneware Vessels for Alchemy Distillery',
      caption: 'Bespoke wheel-thrown stoneware vases created in our home studio for fellow South Coast maker Alchemy Distillery tasting room displays.'
    },
    collabWreath: {
      src: `${ASSET_PREFIX}collab-wreath.jpg`,
      alt: 'Handcrafted everlasting dried strawflower and coastal grass wreath hanging on weathered cedar wood',
      category: 'Custom Dried Florals',
      title: 'Everlasting Coastal Dried Wreath',
      caption: 'Long-lasting dried floral wreath crafted from summer-harvested strawflowers, statice, and coastal grasses.'
    }
  };

  /* ------------------------------------------------------------------------
     SVG Helpers (Icons, Illustrated Intersection Map, Circular Stamp)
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
        src="https://maps.google.com/maps?q=Norby%20Ln%20%26%20Olive%20Barber%20Rd%2C%20Coos%20Bay%2C%20OR%2097420&t=&z=15&ie=UTF8&iwloc=&output=embed"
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
              Grown from seed, thrown by hand, and stocked each weekend at our honor-box roadside stand on the corner of Norby Lane and Olive Barber Road.
            </p>
            <div class="cta-group">
              <a href="/#visit" class="btn btn--primary" data-route="/" data-anchor="visit">Plan a Stand Visit</a>
              <a href="/custom" class="btn btn--outline" data-route="/custom">Custom &amp; Event Inquiries</a>
            </div>
          </div>

          <div class="hero__media">
            ${renderPhotoButton('heroHarvest', 'aspect-4-3', 'hero__frame')}
            <div class="hero__caption">
              <span>Morning harvest buckets &amp; roadside honor stand</span>
              <span>Click any photo to inspect</span>
            </div>
            <span class="founder-note founder-note--compact">[Founder Note: Demo photo &mdash; replace with a real morning harvest / roadside stand photo from Norby Ln &amp; Olive Barber Rd.]</span>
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
                Morning rounds with Piper &amp; the laying ducks.
              </figcaption>
              <span class="founder-note founder-note--compact">[Founder Note: Demo photo &mdash; replace with a candid photo of Faith with Piper &amp; the ducks (Rosie &amp; Harley).]</span>
            </figure>

            <div class="bio-card__body">
              <span class="eyebrow">Our Lil Farm</span>
              <h2>Rooted in slow coastal mornings and handmade craft</h2>
              <p>
                Welcome to Piper's Petals&mdash;a small-scale cutting patch, orchard, and home pottery studio in Coos Bay. What started with a love for heirloom zinnias, dahlias, and wheel-thrown stoneware has grown into a weekend neighborhood stand stocked with fresh bouquets, unsprayed apple juice, low-sugar jams, and green duck eggs from Rosie and Harley.
              </p>
              <p>
                <span class="founder-note">[Founder Note: Add 2&ndash;3 sentences on how Piper's Petals started, what year you began, and what you love most about growing on the South Coast.]</span>
              </p>
            </div>
          </div>

          <!-- Inline Follow Strip -->
          <div class="follow-strip">
            <div>
              <p class="follow-strip__lead">Want to know when the stand is freshly stocked?</p>
              <p class="follow-strip__sub">Real-time restock &amp; sell-out updates happen on Instagram Stories.</p>
            </div>
            <div class="follow-strip__actions">
              <a
                href="https://www.instagram.com/pipers.petals.or/"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--outline btn--sm"
              >
                ${ICONS.spark}
                <span>Follow @pipers.petals.or</span>
              </a>
              <form class="inline-alert-form" id="home-alert-form" novalidate>
                <div class="inline-alert-form__group">
                  <label class="skip-link" for="home-alert-email">Email for weekend stand alerts</label>
                  <input
                    id="home-alert-email"
                    name="email"
                    type="email"
                    placeholder="Email for weekend stand alerts"
                    required
                    autocomplete="email"
                  />
                  <button type="submit" class="btn btn--primary btn--sm">Get Alerts</button>
                </div>
                <p class="form-feedback" aria-live="polite"></p>
              </form>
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
              Everything on the stand is harvested, thrown, or preserved in small batches right here in Coos Bay. Tap any photo for a closer look.
            </p>
          </div>

          <div class="pillars-grid">
            <article class="pillar-card">
              <div>
                ${renderPhotoButton('pillarFlorals', 'aspect-1-1')}
                <span class="founder-note founder-note--compact">[Founder Note: Demo photo &mdash; swap with real bouquets &amp; mason jar arrangements.]</span>
              </div>
              <div>
                <h3 class="pillar-card__title">Fresh &amp; Dried Florals</h3>
                <p class="pillar-card__desc">
                  Harvested in the cool morning sun&mdash;featuring Queeny Lime zinnias, Eveline dahlias, snapdragons, strawflowers, and everlasting dried pieces.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Typical Stand Menu</span>
                <p class="pillar-card__menu-items">
                  Wrapped Bouquets ($10) &bull; Dahlia Bunches ($10) &bull; Mason Jar Arrangements ($15) &bull; Dried Wreaths &amp; Mini Bouquet Magnets
                </p>
                <span class="founder-note founder-note--compact">[Founder Note: Confirm current bouquet, dahlia, &amp; jar prices and favorite varieties to highlight.]</span>
              </div>
            </article>

            <article class="pillar-card">
              <div>
                ${renderPhotoButton('pillarPottery', 'aspect-1-1')}
                <span class="founder-note founder-note--compact">[Founder Note: Demo photo &mdash; swap with real studio stoneware &amp; bud vase photos.]</span>
              </div>
              <div>
                <h3 class="pillar-card__title">Handmade Pottery</h3>
                <p class="pillar-card__desc">
                  Small-batch stoneware bud vases, stem vessels, and everyday pieces thrown and glazed in our home studio to pair with seasonal stems.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Typical Stand Menu</span>
                <p class="pillar-card__menu-items">
                  Wheel-Thrown Bud Vases &bull; Textured Stem Vessels &bull; Custom Studio Commissions
                </p>
                <span class="founder-note founder-note--compact">[Founder Note: Add typical price ranges for bud vases &amp; larger vessels if you'd like them listed.]</span>
              </div>
            </article>

            <article class="pillar-card">
              <div>
                ${renderPhotoButton('pillarHomestead', 'aspect-1-1')}
                <span class="founder-note founder-note--compact">[Founder Note: Demo photo &mdash; swap with real duck egg, apple juice, &amp; jam photos.]</span>
              </div>
              <div>
                <h3 class="pillar-card__title">Orchard &amp; Homestead Goods</h3>
                <p class="pillar-card__desc">
                  Seasonal harvests from our unsprayed orchard and pond-raised flock, preserved in small batches with low sugar and simple ingredients.
                </p>
              </div>
              <div class="pillar-card__menu">
                <span class="pillar-card__menu-label">Typical Stand Menu</span>
                <p class="pillar-card__menu-items">
                  Fresh Duck &amp; Chicken Eggs &bull; Flash-Pasteurized Unsprayed Apple Juice &bull; Low-Sugar Jams (Blackberry, Vanilla Pear, Spiced Plum) &amp; Plum BBQ Sauce
                </p>
                <span class="founder-note founder-note--compact">[Founder Note: Confirm egg pricing, juice sizes, and any seasonal jam flavors to add/remove.]</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Section 4: Roadside Stand Logistics & Honor-Box Guide -->
      <section class="section section--tight" id="visit">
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
                    <p>Friday &ndash; Sunday, 9:00 AM until Dusk (or until sold out)</p>
                    <span class="founder-note founder-note--compact">[Founder Note: Confirm exact open months (e.g., May&ndash;Oct?) and Fri&ndash;Sun hours.]</span>
                  </div>
                </li>
                <li class="logistics-item">
                  <span class="logistics-item__icon">${ICONS.box}</span>
                  <div>
                    <strong>How It Works</strong>
                    <p>Self-serve honor box. Pay with exact cash in the lockbox or scan the QR code at the stand for Venmo/digital payment.</p>
                    <span class="founder-note founder-note--compact">[Founder Note: Confirm Venmo handle or other digital payment apps accepted at the stand.]</span>
                  </div>
                </li>
                <li class="logistics-item">
                  <span class="logistics-item__icon">${ICONS.spark}</span>
                  <div>
                    <strong>Live Stock Alerts</strong>
                    <p>
                      Because everything is harvested and preserved in small batches, check
                      <a href="https://www.instagram.com/pipers.petals.or/" target="_blank" rel="noopener noreferrer">@pipers.petals.or</a>
                      on Instagram Stories before driving out for real-time availability and weather updates.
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
                  href="https://www.google.com/maps/search/?api=1&query=Norby+Ln+and+Olive+Barber+Rd,+Coos+Bay,+OR"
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

      <!-- Section 5: Custom Orders & Local Collaborations Teaser -->
      <section class="section">
        <div class="container collab-teaser">
          <div class="collab-teaser__copy">
            <span class="eyebrow">Bespoke &amp; Community</span>
            <h2>Custom Florals, Ceramics &amp; Local Collaborations</h2>
            <p>
              Beyond the weekend stand, we create custom dried floral arrangements, intimate wedding and event stems, and bespoke ceramic vessels for fellow South Coast businesses&mdash;like custom vases for Alchemy Distillery and hand-sewn flower totes with local maker Katlyn Woodruff.
            </p>
            <div class="cta-group">
              <a href="/custom" class="btn btn--primary" data-route="/custom">Inquire for Custom Work</a>
              <a href="/press" class="text-link" data-route="/press">View Press &amp; Collaborations (EPK) &rarr;</a>
            </div>
          </div>

          <div class="collab-collage">
            <div class="collab-collage__item">
              ${renderPhotoButton('collabVase', 'aspect-4-5')}
              <p class="collab-collage__caption">Custom stoneware vessel for Alchemy Distillery</p>
              <span class="founder-note founder-note--compact">[Founder Note: Demo photo &mdash; swap with real Alchemy Distillery vase photo.]</span>
            </div>
            <div class="collab-collage__item">
              ${renderPhotoButton('collabWreath', 'aspect-4-5')}
              <p class="collab-collage__caption">Everlasting coastal dried floral wreath</p>
              <span class="founder-note founder-note--compact">[Founder Note: Demo photo &mdash; swap with real dried wreath or Katlyn Woodruff tote photo.]</span>
            </div>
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
            <h1>Thoughtful Stems &amp; Vessels Made to Order</h1>
            <p class="page-hero__sub">
              From intimate coastal gatherings and custom dried wreaths to bespoke ceramic vessels for local businesses, share what you're dreaming up below.
            </p>
          </div>
        </div>
      </section>

      <!-- Section 2: 3 Offering Cards -->
      <section class="section section--tight">
        <div class="container">
          <div class="offerings-grid">
            <article class="offering-card">
              <span class="offering-card__num">01 &bull; EVENTS</span>
              <h3>Intimate Weddings &amp; Events</h3>
              <p>
                Seasonal buckets, bridal bouquets, and table arrangements grown right here in Coos Bay.
              </p>
              <span class="founder-note founder-note--compact">[Founder Note: Confirm booking lead time, DIY bucket minimums, and whether delivery/setup is offered.]</span>
            </article>

            <article class="offering-card">
              <span class="offering-card__num">02 &bull; DRIED BOTANICALS</span>
              <h3>Custom Dried Florals</h3>
              <p>
                Long-lasting wreaths, shadow-box keepsakes, and custom color-palette arrangements crafted from our summer harvest.
              </p>
              <span class="founder-note founder-note--compact">[Founder Note: Confirm turnaround time, typical price ranges, and whether local pickup only or shipping is available.]</span>
            </article>

            <article class="offering-card">
              <span class="offering-card__num">03 &bull; CERAMIC STUDIO</span>
              <h3>Bespoke Ceramic Commissions</h3>
              <p>
                Custom-stamped bud vases, tasting-room vessels, and small-batch stoneware runs for local shops and restaurants.
              </p>
              <span class="founder-note founder-note--compact">[Founder Note: Confirm kiln turnaround time (e.g., 4&ndash;6 weeks) and minimum order quantity for wholesale vessels.]</span>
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
                Tell us a bit about your date, palette, or vessel ideas. We'll follow up by email with seasonal availability and next steps.
              </p>
              <span class="founder-note founder-note--compact">[Founder Note: Confirm preferred budget ranges below, any extra questions you want to ask, and which email should receive inquiries.]</span>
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
                    <option value="Event / Wedding Florals">Event / Wedding Florals</option>
                    <option value="Custom Dried Arrangement">Custom Dried Arrangement</option>
                    <option value="Custom Pottery / Wholesale Vessels">Custom Pottery / Wholesale Vessels</option>
                    <option value="Other">Other</option>
                  </select>
                  <span class="form-field__error" data-error-for="type"></span>
                </div>

                <div class="form-field">
                  <label for="inq-date">Target Date / Season</label>
                  <input id="inq-date" name="date" type="text" placeholder="e.g., Late August or Fall 2026" />
                </div>

                <div class="form-field">
                  <label for="inq-budget">Estimated Budget Range</label>
                  <select id="inq-budget" name="budget">
                    <option value="Not sure yet">Not sure yet</option>
                    <option value="Under $150">Under $150</option>
                    <option value="$150 – $400">$150 &ndash; $400</option>
                    <option value="$400 – $1,000">$400 &ndash; $1,000</option>
                    <option value="$1,000+">$1,000+</option>
                  </select>
                </div>

                <div class="form-field form-field--full">
                  <label for="inq-details">Project Details *</label>
                  <textarea
                    id="inq-details"
                    name="details"
                    placeholder="Share your color palette, stem or vessel count, venue in Coos Bay / South Coast, or any inspiration..."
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
    const shortBio = `Piper's Petals is a micro-flower farm, home ceramic studio, and weekend honor-box roadside stand in Coos Bay, Oregon. Rooted on the Southern Oregon Coast, the farm pairs heirloom cut flowers and dried botanicals with wheel-thrown stoneware pottery, unsprayed orchard preserves, and pond-raised duck eggs.`;
    const extendedBio = `Tucked at the corner of Norby Lane and Olive Barber Road in Coos Bay, Piper's Petals brings together small-scale flower farming, wheel-thrown ceramics, and low-waste homestead preserving. Each weekend from Friday through Sunday, neighbors stop by the self-serve honor stand for freshly harvested Queeny Lime zinnias, Eveline dahlias, handmade bud vases, flash-pasteurized unsprayed apple juice, small-batch low-sugar jams, and pastel green duck eggs from Rosie and Harley. Beyond the stand, Piper's Petals collaborates with fellow South Coast makers and local businesses on bespoke stoneware vessels and seasonal botanicals.`;

    return `
      <!-- Section 1: EPK Header & Quick Fact Sheet -->
      <section class="page-hero">
        <div class="container epk-header-grid">
          <div>
            <span class="eyebrow">Electronic Press Kit</span>
            <h1>Piper's Petals &mdash; Coos Bay, Oregon</h1>
            <p class="page-hero__sub">
              Story angles, brand facts, local collaborations, and high-resolution press assets for media, tourism features, and wholesale partners.
            </p>
            <div class="cta-group">
              <button type="button" class="btn btn--primary btn--sm" id="print-epk-btn">Print / Save EPK as PDF</button>
              <a href="mailto:hello@piperspetals.com" class="btn btn--outline btn--sm">Press Contact: hello@piperspetals.com</a>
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
                <dt>Offerings</dt>
                <dd>Cut flowers, dried botanicals, wheel-thrown stoneware pottery, unsprayed orchard preserves &amp; juice, heritage duck eggs</dd>
              </div>
              <div>
                <dt>Stand Location</dt>
                <dd>Corner of Norby Ln &amp; Olive Barber Rd (Fri&ndash;Sun, 9am&ndash;Dusk)</dd>
              </div>
              <div>
                <dt>Social &amp; Contact</dt>
                <dd>
                  <a class="text-link" href="https://www.instagram.com/pipers.petals.or/" target="_blank" rel="noopener noreferrer">@pipers.petals.or</a>
                  &nbsp;|&nbsp;
                  <a class="text-link" href="mailto:hello@piperspetals.com">hello@piperspetals.com</a>
                </dd>
              </div>
            </dl>
            <span class="founder-note founder-note--compact">[Founder Note: Confirm founding year, preferred press email, and any past local press mentions or features to add.]</span>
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
              <span class="founder-note">[Founder Note: Add founding year, favorite coastal crop, and a personal quote for journalists.]</span>
            </article>
          </div>

          <div class="angles-grid">
            <article class="angle-card">
              <span class="eyebrow">Angle 01</span>
              <h3>The Modern Coastal Honor Stand</h3>
              <p>Reviving neighborly self-serve farmstands on the Southern Oregon Coast with QR-enabled honor-box pickup and hyper-local weekend harvests.</p>
            </article>
            <article class="angle-card">
              <span class="eyebrow">Angle 02</span>
              <h3>Soil to Stoneware</h3>
              <p>How one Coos Bay maker grows the heirloom blooms from seed and throws the stoneware bud vases that hold them.</p>
            </article>
            <article class="angle-card">
              <span class="eyebrow">Angle 03</span>
              <h3>Zero-Waste Homestead Craft</h3>
              <p>Turning unsprayed orchard fruit and pond-raised duck eggs into small-batch coastal goods like low-sugar jams and fresh apple juice.</p>
            </article>
          </div>
        </div>
      </section>

      <!-- Section 3: Community & Maker Collaborations -->
      <section class="section section--alt">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">Community Proof Points</span>
            <h2>South Coast Collaborations</h2>
          </div>

          <div class="collabs-grid">
            <article class="collab-card">
              <span class="collab-card__tag">Custom Ceramics</span>
              <h3>Alchemy Distillery</h3>
              <p>Custom wheel-thrown ceramic vases created in our home studio for local tasting room displays.</p>
              <span class="founder-note founder-note--compact">[Founder Note: Confirm description &amp; add link/handle for Alchemy Distillery if desired.]</span>
            </article>

            <article class="collab-card">
              <span class="collab-card__tag">Local Maker Feature</span>
              <h3>Katlyn Woodruff</h3>
              <p>Collaborative hand-sewn floral totes stocked alongside fresh seasonal stems at the weekend roadside stand.</p>
              <span class="founder-note founder-note--compact">[Founder Note: Confirm description &amp; add Katlyn's Instagram or shop link.]</span>
            </article>

            <article class="collab-card">
              <span class="collab-card__tag">Wholesale &amp; Pop-Ups</span>
              <h3>South Coast Open Call</h3>
              <p>Interested in stocking Piper's Petals ceramics or preserves, or co-hosting a coastal pop-up? We'd love to hear from you.</p>
              <a href="/custom" class="text-link" data-route="/custom">Get in touch &rarr;</a>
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
            <span class="founder-note founder-note--compact">[Founder Note: All 4 press thumbnails below are AI demo placeholders &mdash; replace with real high-res photography &amp; photographer credit before sharing with media.]</span>
          </div>

          <div class="press-assets-layout">
            <div class="press-photo-grid">
              <div class="press-photo-card">
                ${renderPhotoButton('growerPortrait', 'aspect-4-3')}
                <p class="press-photo-card__label">Grower Portrait</p>
                <p class="press-photo-card__meta">4:5 editorial vertical &bull; Demo placeholder</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('heroHarvest', 'aspect-4-3')}
                <p class="press-photo-card__label">Farmstand Spread</p>
                <p class="press-photo-card__meta">4:3 landscape &bull; Demo placeholder</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('pillarPottery', 'aspect-4-3')}
                <p class="press-photo-card__label">Ceramic Vessels</p>
                <p class="press-photo-card__meta">1:1 studio still life &bull; Demo placeholder</p>
              </div>

              <div class="press-photo-card">
                ${renderPhotoButton('pillarFlorals', 'aspect-4-3')}
                <p class="press-photo-card__label">Seasonal Dahlias &amp; Zinnias</p>
                <p class="press-photo-card__meta">1:1 harvest bouquets &bull; Demo placeholder</p>
              </div>
            </div>

            <aside class="brand-kit-card">
              <span class="eyebrow">Official Brand Mark</span>
              ${renderStampPreviewSvg()}
              <h3>Circular Brand Stamp</h3>
              <p>Includes SVG + transparent PNG marks in Warm Linen, Rich Loam, Queeny Sage, and Blackberry Jam.</p>
              <button type="button" class="btn btn--primary" id="download-kit-btn">
                Download Media Kit (.zip placeholder)
              </button>
              <span class="founder-note founder-note--compact">[Founder Note: Confirm final logo/stamp artwork &amp; attach real .zip media kit.]</span>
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
      title: "Press & Collaborations (EPK) — Piper's Petals (Coos Bay, OR)",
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
     Interactive Forms (Stand Alerts & Custom Inquiry)
     ------------------------------------------------------------------------ */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function bindAlertForm(formEl) {
    if (!formEl) return;
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = formEl.querySelector('input[type="email"]');
      const feedback = formEl.querySelector('.form-feedback');
      const value = input.value.trim();

      if (!isValidEmail(value)) {
        feedback.textContent = 'Please enter a valid email address so we can send weekend stand notes.';
        feedback.classList.add('form-feedback--error');
        input.focus();
        return;
      }

      feedback.classList.remove('form-feedback--error');
      feedback.textContent = `You're on the list! We'll send seasonal weekend stand alerts to ${value}.`;
      input.value = '';
    });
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

      // Clear previous errors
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
            Your <strong>${escapeHtml(type)}</strong> inquiry${date ? ` for <strong>${escapeHtml(date)}</strong>` : ''} has been logged in this demo. When the live site launches, this form will deliver directly to Piper's Petals and reply to <strong>${escapeHtml(email)}</strong> within 2&ndash;3 coastal mornings.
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

    // Home inline stand alert form
    bindAlertForm(document.getElementById('home-alert-form'));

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

  bindAlertForm(document.getElementById('footer-alert-form'));

  const initialPath = getCurrentRoutePath();
  const initialHash = window.location.hash.replace(/^#/, '');
  const initialAnchor = initialHash && !initialHash.startsWith('/') ? initialHash : '';
  navigateTo(initialPath, initialAnchor, false);
})();

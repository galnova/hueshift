// Shared book promo banners — edit here to update every page.
// Renders into any <div data-promo-banner></div> on the page.
//
// - Each entry in BOOKS becomes its own banner, stacked in the order listed.
// - To show only specific books on a page, list their ids:
//     <div data-promo-banner="ch1"></div>   or   data-promo-banner="ch1 ch2"
// - In each book's `links`, the first link is the main (yellow) button;
//   any others are outlined secondary buttons.
// - Formats: only the Ultimate Edition is sold in print; the Standard Edition and Chapter One are digital only.
// - `price` (optional) shows on the button, e.g. "Print Edition · $40". Keep it in step with the store.
//   index.html also writes the prices into its cards and JSON-LD, so update those too when a price changes.
(() => {
  const BOOKS = [

  {
      id: "artbook-ultimate",
      kicker: "Art Book + Comic",
      title: "Hue Shift and Beyond: Ultimate Edition",
      sub: "The Character Art of Hue Shift + Hue Shift (Chapter One: Atrocities)",
      links: [
        {
          store: "print",
          label: "Print Edition",
          href: "https://www.lulu.com/shop/keith-jeter/hue-shift-and-beyond-ultimate-edition/paperback/product-q6mkkgm.html",
          price: "$40",
          ariaDetail: "Hue Shift and Beyond: Ultimate Edition, on Lulu",
        },
        {
          store: "digital",
          label: "Digital Download",
          href: "https://www.patreon.com/greyvoth/posts/hue-shift-and-178239481",
          price: "$15",
          ariaDetail: "Hue Shift and Beyond: Ultimate Edition, on Patreon",
        },
      ],
    },
    {
      id: "artbook",
      kicker: "Art Book",
      title: "Hue Shift and Beyond: Standard Edition",
      sub: "The Character Art of Hue Shift - Hue Shift (Chapter One: Atrocities)",
      links: [
        {
          store: "digital",
          label: "Digital Download",
          href: "https://www.patreon.com/greyvoth/posts/hue-shift-and-178240589",
          price: "$10",
          ariaDetail: "Hue Shift and Beyond: Standard Edition, on Patreon",
        },
      ],
    },
    {
      id: "ch1",
      kicker: "The 28 Page Comic",
      title: "Hue Shift - Chapter One: Atrocities",
      sub: "The full first chapter of the Hue Shift story",
      links: [
        {
          store: "digital",
          label: "Digital Download",
          href: "https://www.patreon.com/greyvoth/posts/hue-shift-one-26-162609979?source=storefront",
          price: "$10",
          ariaDetail: "Hue Shift Chapter One: Atrocities, on Patreon",
        },
      ],
    },

    // Next book — copy the block above, give it a new id, and fill it in:
    // {
    //   id: "ch2",
    //   kicker: "Now in Print & Digital",
    //   title: "Hue Shift — Chapter Two: ...",
    //   sub: "...",
    //   links: [
    //     { store: "print", label: "Print Edition", href: "https://...", price: "$30", ariaDetail: "Hue Shift Chapter Two, on Lulu" },
    //     { store: "digital", label: "Digital Download", href: "https://...", price: "$10", ariaDetail: "Hue Shift Chapter Two, on Patreon" },
    //   ],
    //   (Screen readers hear the button text followed by ariaDetail, e.g. "Print Edition $30 – Hue Shift Chapter Two, on Lulu".
    //    The visible text comes first so voice-control users can say what they see.)
    // },
  ];

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Accessible name = the visible text first, then the detail (WCAG 2.5.3 Label in Name)
  const nameFor = (text, l) => (l.ariaDetail ? `${text} – ${l.ariaDetail}` : "");
  const DOT = '<span aria-hidden="true">·</span>'; // separator between label and price; screen readers skip it

  const renderBook = (b) => `
    <div class="hs-promoBanner">
      <div class="hs-promoBanner-body">
        ${b.kicker ? `<span class="hs-promoBanner-kicker">${esc(b.kicker)}</span>` : ""}
        <span class="hs-promoBanner-title">${esc(b.title)}</span>
        ${b.sub ? `<span class="hs-promoBanner-sub">${esc(b.sub)}</span>` : ""}
      </div>
      <div class="hs-promoBanner-actions">
        ${b.links
          .map(
            (l, i) =>
              `<a class="hs-promoBanner-cta${i > 0 ? " hs-promoBanner-cta--secondary" : ""}" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer"${l.ariaDetail ? ` aria-label="${esc(nameFor(l.price ? `${l.label} ${l.price}` : l.label, l))}"` : ""}>${esc(l.label)}${l.price ? ` ${DOT} ${esc(l.price)}` : ""}</a>`
          )
          .join("")}
      </div>
    </div>`;

  document.querySelectorAll("[data-promo-banner]").forEach((el) => {
    const ids = el.dataset.promoBanner.trim().split(/\s+/).filter(Boolean);
    const books = ids.length ? BOOKS.filter((b) => ids.includes(b.id)) : BOOKS;
    el.classList.add("d-grid", "gap-3");
    el.innerHTML = books.map(renderBook).join("");
  });

  // Standalone buy links anywhere on the site pull their URL from BOOKS:
  //   <a data-book-link="ch1 digital">Digital Download</a>   (book id + link `store`)
  // A <span data-book-price> inside the link gets the price from BOOKS too:
  //   <a data-book-link="ch1 digital">Digital Download <span aria-hidden="true">·</span> <span data-book-price>$10</span></a>
  document.querySelectorAll("a[data-book-link]").forEach((a) => {
    const [id, store] = a.dataset.bookLink.trim().split(/\s+/);
    const link = BOOKS.find((b) => b.id === id)?.links.find((l) => l.store === store);
    if (!link) return;
    a.href = link.href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    const priceEl = a.querySelector("[data-book-price]");
    if (priceEl && link.price) priceEl.textContent = link.price;
    const visible = a.textContent.replace(/\s*·\s*/g, " ").replace(/\s+/g, " ").trim(); // drop the separator dot
    if (link.ariaDetail && !a.hasAttribute("aria-label")) a.setAttribute("aria-label", nameFor(visible, link));
  });
})();

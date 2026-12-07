import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import israrCatalog from "./data/israr-catalog.json";
import israrProductOrigins from "./data/israr-product-origins.json";

const categorySlugValues = [
  "granite",
  "imported-granite",
  "imported-marble",
  "marble",
  "nano-calacatta-series",
  "pakistani-granite",
  "pakistani-marble",
  "quartz",
  "synthetic-marble",
  "synthetic-stones",
] as const;
type CategorySlug = typeof categorySlugValues[number];
type Page = "home" | "catalogue" | "wishlist" | "quote" | "projects" | "our-story" | "contact" | `category:${CategorySlug}` | `product:${string}` | `project:${string}`;
type IconName =
  | "arrow"
  | "bag"
  | "chevron"
  | "close"
  | "heart"
  | "menu"
  | "minus"
  | "plus"
  | "search"
  | "sparkle";

const photos = {
  arches: "https://images.unsplash.com/photo-1731955407153-61c6979e85a6?auto=format&fit=crop&w=1200&q=85",
  hall: "https://images.unsplash.com/photo-1647960563439-0160d88ca2b7?auto=format&fit=crop&w=1200&q=85",
  desk: "https://images.unsplash.com/photo-1778731525581-9cff0deca568?auto=format&fit=crop&w=1200&q=85",
  stairs: "https://images.unsplash.com/photo-1757699991082-01adb880dc49?auto=format&fit=crop&w=1200&q=85",
  projectBath: "https://images.unsplash.com/photo-1758448018619-4cbe2250b9ad?auto=format&fit=crop&w=1800&q=88",
  projectKitchen: "https://images.unsplash.com/photo-1772567732983-447c7db0ce4e?auto=format&fit=crop&w=1800&q=88",
  projectVanity: "https://images.unsplash.com/photo-1756079664354-34944e001f6d?auto=format&fit=crop&w=1800&q=88",
  projectFloor: "https://images.unsplash.com/photo-1702048853717-d1355cba332e?auto=format&fit=crop&w=1800&q=88",
};

const WHATSAPP_NUMBER = "923197266039";
const WHATSAPP_MESSAGE = "Hello Chustiya Marble, I would like to enquire about your products.";
const SHOWROOM_MAP_URL = "https://maps.app.goo.gl/3pMx3eiS5X143cnE9";
const SHOWROOM_MAP_EMBED_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3604.825825318013!2d68.35850267516963!3d25.377153277595795!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x394c71a12f2d50d9%3A0x23c98f54d2abc908!2sChustiya%20marble!5e0!3m2!1sen!2s!4v1796435402503!5m2!1sen!2s";

type Product = {
  id: string; name: string; category: CategorySlug; categories: CategorySlug[]; type: string; finish?: string; colour?: string;
  countryOfOrigin: string;
  image: string; gallery: string[]; sku?: string; unit: "sq ft" | "slab" | "piece" | "To be confirmed"; description: string;
  aliases?: string[]; imageAttribution?: string; imageSourceUrl?: string; sourceProductUrl?: string; imageOriginalUrl?: string; imageLicenseStatus?: string; imageLicenseUrl?: string; photographer?: string; referenceOriginCountry?: string;
  handicraftType?: string; materialDescription?: string; madeIn?: string; stoneOriginCountry?: string; makerOrSupplier?: string; provenance?: string;
};

const productOriginCountries: Record<string, string> = israrProductOrigins;
const categorySlugSet = new Set<string>(categorySlugValues);
function isCategorySlug(value: string): value is CategorySlug {
  return categorySlugSet.has(value);
}

const products: Product[] = israrCatalog.map((item) => {
  if (!isCategorySlug(item.category)) throw new Error(`Unknown source catalog category: ${item.category}`);
  const category = item.category;
  const itemCategories = item.categories.map((value) => {
    if (!isCategorySlug(value)) throw new Error(`Unknown source catalog category: ${value}`);
    return value;
  });
  if (!itemCategories.includes(category)) itemCategories.unshift(category);
  return {
    id: item.slug,
    name: item.name,
    category,
    categories: itemCategories,
    type: item.type === "Synthetic Marble" ? "Artificial Marble" : item.type,
    countryOfOrigin: productOriginCountries[item.slug] ?? "Not specified (listed as imported)",
    image: item.image_path,
    gallery: [item.image_path],
    unit: "sq ft",
    description: "Contact us to discuss this material for your project.",
    imageAttribution: item.image_attribution,
    imageSourceUrl: item.image_source_url,
    sourceProductUrl: item.source_product_url,
  };
});

const categoryDefinitions: Array<{ slug: CategorySlug; name: string; singular: string; sampleProductId: string; code: string; intro: string; kind: "surface" | "object" }> = [
  { slug: "granite", name: "Granite", singular: "Granite", sampleProductId: "alaska-white", code: "01", intro: "Browse granite varieties listed in the source catalog. Confirm Chustiya Marble stock, grade and lot origin before ordering.", kind: "surface" },
  { slug: "imported-granite", name: "Imported Granite", singular: "Imported Granite", sampleProductId: "antique-blue", code: "02", intro: "Browse imported granite varieties from the source catalog. Confirm Chustiya Marble stock, grade and lot origin before ordering.", kind: "surface" },
  { slug: "imported-marble", name: "Imported Marble", singular: "Imported Marble", sampleProductId: "armani-black", code: "03", intro: "Browse imported marble varieties from the source catalog. Confirm Chustiya Marble stock, grade and lot origin before ordering.", kind: "surface" },
  { slug: "marble", name: "Marble", singular: "Marble", sampleProductId: "badal", code: "04", intro: "Browse marble varieties listed in the source catalog. Confirm Chustiya Marble stock, grade and lot origin before ordering.", kind: "surface" },
  { slug: "nano-calacatta-series", name: "Nano Calacatta Series", singular: "Nano Calacatta", sampleProductId: "i-s-1001", code: "05", intro: "Browse Nano Calacatta series designs listed in the source catalog. Confirm Chustiya Marble availability and specifications before ordering.", kind: "surface" },
  { slug: "pakistani-granite", name: "Pakistani Granite", singular: "Pakistani Granite", sampleProductId: "camel-brown", code: "06", intro: "Browse Pakistani granite varieties from the source catalog. Confirm Chustiya Marble stock, grade and lot origin before ordering.", kind: "surface" },
  { slug: "pakistani-marble", name: "Pakistani Marble", singular: "Pakistani Marble", sampleProductId: "black-gold", code: "07", intro: "Browse Pakistani marble varieties from the source catalog. Confirm Chustiya Marble stock, grade and lot origin before ordering.", kind: "surface" },
  { slug: "quartz", name: "Quartz", singular: "Quartz", sampleProductId: "a-1", code: "08", intro: "Browse Quartz products listed in the source catalog. Confirm Chustiya Marble availability and specifications before ordering.", kind: "surface" },
  { slug: "synthetic-marble", name: "Artificial Marble", singular: "Artificial Marble", sampleProductId: "alpine", code: "09", intro: "Browse artificial marble designs listed in the source catalog. Confirm Chustiya Marble availability and specifications before ordering.", kind: "surface" },
  { slug: "synthetic-stones", name: "Synthetic Stones", singular: "Synthetic Stone", sampleProductId: "water-jet", code: "10", intro: "Browse synthetic stone products listed in the source catalog, including its material subcategories. Confirm Chustiya Marble availability and specifications before ordering.", kind: "surface" },
];

const categories = categoryDefinitions.map((category) => {
  const sample = products.find((product) => product.id === category.sampleProductId);
  if (!sample) throw new Error(`Missing sample product for category: ${category.slug}`);
  return { ...category, image: sample.image };
});

const productNavigationGroups: Array<{ parent: CategorySlug; children: CategorySlug[] }> = [
  { parent: "granite", children: ["imported-granite", "pakistani-granite"] },
  { parent: "marble", children: ["imported-marble", "pakistani-marble"] },
];
const groupedProductCategorySlugs = new Set(productNavigationGroups.flatMap(({ parent, children }) => [parent, ...children]));

type QuoteItem = { productId: string; quantity: number; unit: Product["unit"] };
type MeasurementUnit = "ft" | "in";
type EstimateMode = "flooring" | "slabs";
type MeasurementLine = { id: number; width: string; length: string; quantity: string; sqft: string; entryMode: "quantity" | "sqft" };

function isStoredQuoteItem(value: unknown): value is QuoteItem {
  if (typeof value !== "object" || value === null) return false;
  return "productId" in value && typeof value.productId === "string"
    && products.some((product) => product.id === value.productId)
    && "quantity" in value && typeof value.quantity === "number"
    && Number.isFinite(value.quantity)
    && value.quantity > 0
    && "unit" in value && ["sq ft", "slab", "piece", "To be confirmed"].some((unit) => unit === value.unit);
}

const projectPlaceholders = [
  { id: "residential-kitchen-study", title: "Residential Kitchen Study", type: "Kitchens", image: photos.projectKitchen, material: "Material selection pending verification", description: "Editorial placeholder showing how a completed kitchen project could be documented once Chustiya Marble supplies verified photography and project information." },
  { id: "bathroom-surface-study", title: "Bathroom Surface Study", type: "Bathrooms", image: photos.projectBath, material: "Material selection pending verification", description: "A placeholder case-study layout for bathroom surfaces. This is not represented as completed Chustiya Marble work." },
  { id: "grand-flooring-study", title: "Architectural Flooring Study", type: "Flooring", image: photos.projectFloor, material: "Material selection pending verification", description: "A spatial placeholder for future verified flooring photography, material details and project context." },
  { id: "feature-wall-study", title: "Feature Wall Study", type: "Feature Walls", image: photos.hall, material: "Material selection pending verification", description: "Placeholder imagery demonstrating the intended editorial treatment for a future verified feature-wall project." },
  { id: "commercial-interior-study", title: "Commercial Interior Study", type: "Commercial", image: photos.arches, material: "Material selection pending verification", description: "A non-project architectural reference reserved for future verified commercial case-study information." },
  { id: "elevation-study", title: "Elevation Study", type: "Elevations", image: photos.stairs, material: "Material selection pending verification", description: "A clearly marked visual placeholder for an exterior or elevation project supplied by the business." },
];

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m14 7 5 5-5 5" /></>,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    close: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    menu: <><path d="M4 7h16" /><path d="M4 17h16" /></>,
    minus: <path d="M5 12h14" />,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    sparkle: <><path d="m12 3 1.3 4.2L17 9l-3.7 1.8L12 15l-1.3-4.2L7 9l3.7-1.8L12 3Z" /><path d="m5 14 .7 2.3L8 17l-2.3.7L5 20l-.7-2.3L2 17l2.3-.7L5 14Z" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <button className={`wordmark ${light ? "light" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      <span className="mark">CM</span>
      <span>CHUSTIYA <i>MARBLE</i></span>
    </button>
  );
}

function Header({ page, setPage, quoteCount }: { page: Page; setPage: (p: Page) => void; quoteCount: number }) {
  const [open, setOpen] = useState(false);
  const go = (p: Page) => { setPage(p); setOpen(false); window.scrollTo(0, 0); };
  return (
    <header className="header">
      {open && createPortal(
        <div className="mobile-drawer">
          <div className="drawer-top"><Wordmark /><button className="icon-button" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="close" /></button></div>
          <button onClick={() => go("home")}>Home <span>01</span></button>
          <button onClick={() => go("category:granite")}>Collections <span>02</span></button>
          <button onClick={() => go("wishlist")}>Wish list <span>♥</span></button>
          <button onClick={() => go("projects")}>Projects <span>03</span></button>
          <button onClick={() => go("our-story")}>Our Story <span>04</span></button>
          <button onClick={() => go("contact")}>Contact <span>05</span></button>
          <button onClick={() => go("quote")}>Quote Bag <span>{quoteCount}</span></button>
        </div>,
        document.body,
      )}
      <Wordmark />
      <nav className="desktop-nav">
        <button className={page === "home" ? "active" : ""} onClick={() => go("home")}>Home</button>
        <div className="nav-products">
          <button className={page === "catalogue" || page.startsWith("category:") || page.startsWith("product:") ? "active" : ""} onClick={() => go("category:granite")}>Products <Icon name="chevron" size={15} /></button>
          <div className="nav-category-menu">
            {productNavigationGroups.map(({ parent: parentSlug, children }) => {
              const parent = categories.find((category) => category.slug === parentSlug);
              if (!parent) throw new Error(`Missing product navigation category: ${parentSlug}`);
              return <div className="nav-category-group" key={parentSlug}>
                <button className="nav-category-parent" onClick={() => go(`category:${parent.slug}`)}><span>{parent.code}</span>{parent.name}</button>
                <div className="nav-category-children">{children.map((slug) => {
                  const category = categories.find((item) => item.slug === slug);
                  if (!category) throw new Error(`Missing product navigation category: ${slug}`);
                  return <button key={category.slug} onClick={() => go(`category:${category.slug}`)}><span>{category.code}</span>{category.name}</button>;
                })}</div>
              </div>;
            })}
            {categories.filter((category) => !groupedProductCategorySlugs.has(category.slug)).map((category) => <button className="nav-category-standalone" key={category.slug} onClick={() => go(`category:${category.slug}`)}><span>{category.code}</span>{category.name}</button>)}
          </div>
        </div>
        <button className={page === "projects" || page.startsWith("project:") ? "active" : ""} onClick={() => go("projects")}>Projects</button>
        <button className={page === "our-story" ? "active" : ""} onClick={() => go("our-story")}>Our Story</button>
        <button className={page === "contact" ? "active" : ""} onClick={() => go("contact")}>Contact</button>
      </nav>
      <div className="header-actions">
        <button className="icon-button" aria-label="Search materials" onClick={() => go("catalogue")}><Icon name="search" /></button>
        <button className={`icon-button ${page === "wishlist" ? "active" : ""}`} aria-label="Wish list" onClick={() => go("wishlist")}><Icon name="heart" /></button>
        <button className="icon-button bag-button" aria-label="Quote bag" onClick={() => go("quote")}><Icon name="bag" /><b>{quoteCount}</b></button>
        <button className="text-button desktop-only" onClick={() => go("quote")}>Request a quote <Icon name="arrow" size={17} /></button>
        <button className="icon-button mobile-only" aria-label="Open menu" onClick={() => setOpen(true)}><Icon name="menu" /></button>
      </div>
    </header>
  );
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <div className={`eyebrow ${light ? "light" : ""}`}><span />{children}</div>;
}

function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.1Z" /><path d="M8.4 7.7c.3-.4.6-.4.9-.1l1.1 2c.2.3.1.6-.2.9l-.7.7c.8 1.6 2 2.8 3.6 3.5l.7-.8c.3-.3.6-.3.9-.1l1.9.9c.4.2.4.5.3.9-.4 1.1-1.4 1.7-2.5 1.6-3.8-.4-7.4-3.8-7.8-7.7-.1-.7.6-1.5 1.8-1.8Z" /></svg>;
}

function WhatsAppButton({ inline = false }: { inline?: boolean }) {
  const [showNote, setShowNote] = useState(false);
  const href = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}` : "";
  if (href) return <a className={inline ? "whatsapp-inline" : "floating-whatsapp"} href={href} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><WhatsAppIcon /><span>Chat on WhatsApp</span></a>;
  return <div className={inline ? "whatsapp-inline-wrap" : "floating-whatsapp-wrap"}><button className={inline ? "whatsapp-inline pending" : "floating-whatsapp pending"} aria-label="Chat on WhatsApp — business number not configured" onClick={() => setShowNote((value) => !value)}><WhatsAppIcon /><span>{inline ? "WhatsApp contact" : "Chat on WhatsApp"}</span></button>{showNote && <p className="whatsapp-config-note">Verified business number required. Configure digits only before enabling chat.</p>}</div>;
}

function Home({ setPage, addQuote }: { setPage: (p: Page) => void; addQuote: (product: Product) => void }) {
  const [selectedHomeCategory, setSelectedHomeCategory] = useState<CategorySlug | "all">("all");
  const homeProducts = selectedHomeCategory === "all"
    ? categories.map((category) => products.find((product) => product.id === category.sampleProductId)).filter((product): product is Product => Boolean(product))
    : products.filter((product) => product.categories.includes(selectedHomeCategory));
  const visibleHomeProducts = homeProducts.slice(0, 8);

  return (
    <main className="home-page">
      <section className="millat-home-hero">
        <div className="millat-hero-copy">
          <Eyebrow>Marble · Granite · Natural stone</Eyebrow>
          <h1>Marble &amp;<br />granite for<br />your next<br /><em>project.</em></h1>
          <p>Explore marble, granite and crafted stone surfaces for homes, workspaces and the places people gather.</p>
          <div className="hero-actions">
            <button className="button dark" onClick={() => setPage("contact")}>Discuss a project <Icon name="arrow" /></button>
          </div>
          <span className="hero-note">A material library by Chustiya Marble</span>
        </div>
        <div className="millat-category-grid" aria-label="Explore stone collections">
          {categories.map((category, index) => <button className={`millat-category-tile tile-${index + 1}`} key={category.slug} onClick={() => setPage(`category:${category.slug}`)}>
            <img src={category.image} alt="" />
            <span className="tile-number">{category.code}</span>
            <strong>{category.name}</strong>
            <span className="tile-arrow"><Icon name="arrow" size={17} /></span>
          </button>)}
        </div>
      </section>

      <section className="section products-section home-products">
        <div className="section-heading aligned">
          <div><Eyebrow>Browse materials</Eyebrow><h2>Find the right <em>stone.</em></h2></div>
          <button className="link-button" onClick={() => setPage("catalogue")}>View all materials <Icon name="arrow" /></button>
        </div>
        <div className="home-category-filters" aria-label="Filter featured materials">
          <button className={selectedHomeCategory === "all" ? "active" : ""} aria-pressed={selectedHomeCategory === "all"} onClick={() => setSelectedHomeCategory("all")}>All materials</button>
          {categories.map((category) => <button className={selectedHomeCategory === category.slug ? "active" : ""} aria-pressed={selectedHomeCategory === category.slug} onClick={() => setSelectedHomeCategory(category.slug)} key={category.slug}>{category.name}</button>)}
        </div>
        <div className="product-grid">
          {visibleHomeProducts.map((product) => <article className="product-card" key={product.id}>
            <button className="product-image" onClick={() => setPage(`product:${product.id}`)}><img src={product.image} alt={`${product.name} ${product.type.toLowerCase()} sample`} /></button>
            <div className="product-meta"><div><small>{product.type}{product.handicraftType ? ` · ${product.handicraftType}` : product.referenceOriginCountry ? ` · ${product.referenceOriginCountry} sample` : ""}</small><h3>{product.name}</h3><p>{product.handicraftType ? `Made in ${product.madeIn ?? "Pakistan"}` : product.finish ? `${product.finish} finish` : "Finish to be confirmed"}{product.sku ? ` · ${product.sku}` : ""}</p></div><button aria-label={`Add ${product.name} to quote`} onClick={() => addQuote(product)}><Icon name="plus" /><span>Add to quote</span></button></div>
          </article>)}
        </div>
        <button className="link-button home-products-view-more" onClick={() => setPage(selectedHomeCategory === "all" ? "catalogue" : `category:${selectedHomeCategory}`)}>View more <Icon name="arrow" /></button>
      </section>

      <section className="supplier-benefits">
        <div className="benefits-heading"><Eyebrow>Stone, made easier to explore</Eyebrow><h2>Start with the <em>right material.</em></h2></div>
        <div className="benefits-grid">
          <button onClick={() => setPage("catalogue")}><span>01</span><b>Browse by stone</b><p>Explore marble, granite, quartz and synthetic stone categories in one place.</p><Icon name="arrow" size={18} /></button>
          <button onClick={() => setPage("category:marble")}><span>02</span><b>Compare character</b><p>Review colour and finish references before narrowing down a surface.</p><Icon name="arrow" size={18} /></button>
          <button onClick={() => setPage("quote")}><span>03</span><b>Build a shortlist</b><p>Save materials to a quote request and bring them into your project discussion.</p><Icon name="arrow" size={18} /></button>
          <button onClick={() => setPage("catalogue")}><span>04</span><b>Explore the collection</b><p>Browse stone categories and product details before you enquire.</p><Icon name="arrow" size={18} /></button>
          <button onClick={() => setPage("catalogue")}><span>05</span><b>Review product details</b><p>Open a material page for its sample attributes, gallery and available options.</p><Icon name="arrow" size={18} /></button>
          <button onClick={() => setPage("contact")}><span>06</span><b>Discuss your project</b><p>Share your material direction and project context with the Chustiya team.</p><Icon name="arrow" size={18} /></button>
        </div>
      </section>

      <section className="collection-cta">
        <div>
          <Eyebrow light>Thoughtful stone selection</Eyebrow>
          <h2>Find the Perfect Stone <em>for Your Space</em></h2>
          <p>Explore the collection and speak with our team to find a material that fits your project.</p>
        </div>
        <div className="collection-cta-actions">
          <button className="button gold" onClick={() => setPage("catalogue")}>Explore Our Collection <Icon name="arrow" /></button>
          <button className="button outline-light" onClick={() => setPage("quote")}>Request a Quote <Icon name="arrow" /></button>
        </div>
      </section>

      <section className="project-reference-section">
        <div className="project-reference-heading"><div><Eyebrow>Design inspiration</Eyebrow><h2>Stone in <em>real spaces.</em></h2></div><button className="link-button" onClick={() => setPage("projects")}>More inspiration <Icon name="arrow" /></button></div>
        <p className="project-reference-note">Reference imagery for ideas only. These are not presented as completed Chustiya Marble projects.</p>
        <div className="project-reference-grid">{projectPlaceholders.map((project) => <button className="project-reference-card" key={project.id} onClick={() => setPage(`project:${project.id}`)}>
          <span className="project-reference-image"><img src={project.image} alt={`${project.type} architectural reference`} /><i>Reference image</i></span>
          <span className="project-reference-meta"><small>{project.type} · Inspiration</small><b>{project.title.replace(" Study", "")}</b><Icon name="arrow" size={17} /></span>
        </button>)}</div>
      </section>

      <section className="closing">
        <Eyebrow light>Begin your project</Eyebrow>
        <h2>What will you <em>transform?</em></h2>
        <div><button className="button ivory" onClick={() => setPage("catalogue")}>Explore products <Icon name="arrow" /></button><button className="button ghost" onClick={() => setPage("quote")}>Request a quote</button></div>
      </section>
    </main>
  );
}

function ProjectsPage({ setPage }: { setPage: (page: Page) => void }) {
  const filters = ["All", "Residential", "Commercial", "Kitchens", "Bathrooms", "Flooring", "Feature Walls", "Elevations"];
  const [filter, setFilter] = useState("All");
  const visibleProjects = filter === "All" || filter === "Residential" ? projectPlaceholders : projectPlaceholders.filter((project) => project.type === filter);
  return <main className="projects-page">
    <section className="editorial-page-hero projects-hero"><img src={photos.projectFloor} alt="Architectural marble interior placeholder" /><div /><div className="editorial-hero-copy"><span className="demo-badge">Placeholder portfolio · No completed projects claimed</span><Eyebrow light>Selected work</Eyebrow><h1>Stone in its<br /><em>architectural context.</em></h1><p>A framework for verified Chustiya Marble projects. Photography shown here is architectural reference imagery, not a claim of completed work.</p></div><div className="hero-side-note">Project credentials pending business verification</div></section>
    <section className="project-index">
      <div className="project-index-heading"><div><Eyebrow>Portfolio index</Eyebrow><h2>Spaces shaped by <em>material.</em></h2></div><p>Filter the placeholder studies below. Real projects, locations, clients and material selections should replace these entries only after approval.</p></div>
      <div className="project-filters">{filters.map((item) => <button className={filter === item ? "active" : ""} onClick={() => setFilter(item)} key={item}>{item}</button>)}</div>
      {visibleProjects.length ? <div className="project-gallery">{visibleProjects.map((project, index) => <article className={`project-card project-card-${index % 3}`} key={project.id}><button onClick={() => setPage(`project:${project.id}`)}><img src={project.image} alt={`${project.title} placeholder imagery`} /><span>Placeholder imagery</span></button><div><small>{project.type} · Details unverified</small><h3>{project.title}</h3><p>{project.material}</p><button onClick={() => setPage(`project:${project.id}`)}>View project study <Icon name="arrow" /></button></div></article>)}</div> : <div className="catalogue-state"><b>No verified projects added</b><p>This category is ready for business-supplied photography and project information.</p></div>}
    </section>
    <section className="project-cta"><Eyebrow light>Begin a conversation</Eyebrow><h2>Planning a similar <em>space?</em></h2><p>Share your application, dimensions and material direction with the team.</p><button className="button gold" onClick={() => setPage("contact")}>Discuss your project <Icon name="arrow" /></button></section>
  </main>;
}

function ProjectDetail({ project, setPage }: { project: (typeof projectPlaceholders)[number]; setPage: (page: Page) => void }) {
  return <main className="project-detail-page">
    <div className="project-detail-top"><Breadcrumbs items={[{ label: "Home", page: "home" }, { label: "Projects", page: "projects" }, { label: project.title }]} /><span>Placeholder case study</span></div>
    <section className="project-detail-hero"><img src={project.image} alt={`${project.title} architectural placeholder`} /><span>Reference image — not a completed Chustiya Marble project</span></section>
    <section className="project-detail-intro"><div><span className="demo-badge dark">Unverified placeholder</span><small>{project.type}</small><h1>{project.title}</h1></div><div><p>{project.description}</p><dl><div><dt>Location</dt><dd>To be supplied</dd></div><div><dt>Material</dt><dd>To be verified</dd></div><div><dt>Scope</dt><dd>To be verified</dd></div><div><dt>Completion</dt><dd>To be supplied</dd></div></dl></div></section>
    <section className="project-detail-gallery"><img src={project.image} alt="Placeholder alternate project view" /><img src={photos.projectKitchen} alt="Placeholder material context" /><div><Eyebrow>Material selection</Eyebrow><h2>Specified with <em>intention.</em></h2><p>Verified slab selections, finishes, dimensions, applications and installation notes will appear here when supplied by the business.</p></div></section>
    <section className="project-cta"><Eyebrow light>Inspired by this direction?</Eyebrow><h2>Discuss a similar <em>project.</em></h2><button className="button gold" onClick={() => setPage("contact")}>Start a conversation <Icon name="arrow" /></button></section>
  </main>;
}

function OurStoryPage({ setPage }: { setPage: (page: Page) => void }) {
  return <main className="story-page">
    <section className="editorial-page-hero story-hero"><img src={photos.stairs} alt="Stone craftsmanship architectural reference" /><div /><div className="editorial-hero-copy"><span className="demo-badge">Brand narrative framework</span><Eyebrow light>Our story</Eyebrow><h1>A material legacy,<br /><em>still being written.</em></h1><p>This page intentionally avoids unverified dates, milestones, factory claims, certifications and statistics.</p></div></section>
    <section className="story-introduction"><div><Eyebrow>Chustiya Marble</Eyebrow><h2>Built around an appreciation for <em>stone.</em></h2></div><div><p className="story-lead">Chustiya Marble presents marble, granite, quartz and synthetic stone catalog references for considered architectural spaces in Pakistan. Confirm product availability and details with the business.</p><p>Verified company history and founder narrative can be added here once approved by the business. Until then, this story focuses on the customer experience and the enduring qualities of material selection.</p></div></section>
    <section className="story-image-break"><img src={photos.projectKitchen} alt="Marble surface architectural inspiration" /><span>Architectural inspiration · Placeholder imagery</span></section>
    <section className="story-chapters">
      <article><span>01</span><div><Eyebrow>Company journey</Eyebrow><h3>An editable timeline for the facts that matter.</h3><p>Founding date, milestones, facilities, markets and team history remain intentionally unfilled until verified.</p></div></article>
      <article><span>02</span><div><Eyebrow>Material selection</Eyebrow><h3>From visual character to practical fit.</h3><p>The intended approach considers application, finish, dimensions and the individual variation that gives stone its presence. Exact sourcing and selection processes require business confirmation.</p></div></article>
      <article><span>03</span><div><Eyebrow>Craftsmanship</Eyebrow><h3>Detail at every scale.</h3><p>This section is prepared for verified information about cutting, finishing, fabrication and handicraft processes without making unsupported factory or production claims.</p></div></article>
      <article><span>04</span><div><Eyebrow>Quality commitment</Eyebrow><h3>Clarity before commitment.</h3><p>The experience prioritizes accurate product information, considered guidance and verified expectations. Formal guarantees or certifications are not claimed.</p></div></article>
    </section>
    <section className="story-customer"><div><img src={photos.arches} alt="Refined interior architectural reference" /></div><div><Eyebrow>A customer-focused approach</Eyebrow><h2>Your space leads the <em>conversation.</em></h2><p>Browse materials and bring your project context into one consolidated inquiry.</p><div><button className="button dark" onClick={() => setPage("category:granite")}>Explore products <Icon name="arrow" /></button><button className="button outline" onClick={() => setPage("contact")}>Contact the team</button></div></div></section>
  </main>;
}

function ContactPage() {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [fields, setFields] = useState({ name: "", phone: "", email: "", type: "", message: "" });
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!fields.name.trim() || !fields.phone.trim() || !fields.type || !fields.message.trim()) { setStatus("error"); return; }
    setStatus("success");
  };
  return <main className="contact-page">
    <section className="contact-heading"><Breadcrumbs items={[{ label: "Home", page: "home" }, { label: "Contact" }]} /><span className="demo-badge dark">Prototype contact flow</span><Eyebrow>Contact Chustiya Marble</Eyebrow><h1>Let’s discuss your<br /><em>space in stone.</em></h1><p>Share a product question or project brief. This prototype does not transmit form data.</p></section>
    <section className="contact-layout">
      <div className="contact-aside"><h2>Start a conversation.</h2><p>Visit the Chustiya Marble showroom using the map below. Phone, email and opening details will be added when confirmed.</p><WhatsAppButton inline /><div className="contact-detail-placeholders">{["Phone number", "Email address", "Opening hours"].map((item) => <div key={item}><span>{item}</span><b>Pending verification</b></div>)}</div><ShowroomMap /></div>
      <form className="contact-form" onSubmit={submit} noValidate>
        <span className="panel-step">Inquiry details</span><h2>Tell us what you’re considering.</h2>
        {status === "success" && <div className="contact-form-state success"><b>Prototype complete</b><p>Your form passed validation, but no message was sent. Connect a secure backend to enable submissions.</p><button type="button" onClick={() => setStatus("idle")}>Edit inquiry</button></div>}
        {status === "error" && <div className="contact-form-state error"><b>Please complete the required fields.</b><p>Name, phone, inquiry type and message are required for this prototype.</p></div>}
        <div className="field-row"><label>Full name *<input value={fields.name} onChange={(event) => setFields({ ...fields, name: event.target.value })} aria-invalid={status === "error" && !fields.name} placeholder="Your name" /></label><label>Phone *<input value={fields.phone} onChange={(event) => setFields({ ...fields, phone: event.target.value })} aria-invalid={status === "error" && !fields.phone} placeholder="Contact number" /></label></div>
        <label>Email <small>Optional</small><input type="email" value={fields.email} onChange={(event) => setFields({ ...fields, email: event.target.value })} placeholder="name@example.com" /></label>
        <label>Inquiry type *<select value={fields.type} onChange={(event) => setFields({ ...fields, type: event.target.value })} aria-invalid={status === "error" && !fields.type}><option value="">Select an inquiry</option><option>Product inquiry</option><option>Project discussion</option><option>Trade or designer inquiry</option><option>Other</option></select></label>
        <label>Message *<textarea value={fields.message} onChange={(event) => setFields({ ...fields, message: event.target.value })} aria-invalid={status === "error" && !fields.message} placeholder="Products, applications, dimensions or project context." /></label>
        <button className="button dark full" type="submit">Validate inquiry <Icon name="arrow" /></button><p className="form-note">Demonstration only — submission requires a connected form backend.</p>
      </form>
    </section>
  </main>;
}

function ShowroomMap({ compact = false }: { compact?: boolean }) {
  return <div className={`showroom-map ${compact ? "compact" : ""}`}>
    <div className="showroom-map-heading"><strong>Showroom location</strong><a href={SHOWROOM_MAP_URL} target="_blank" rel="noreferrer">Open in Google Maps</a></div>
    <iframe src={SHOWROOM_MAP_EMBED_URL} title="Chustiya Marble showroom location on Google Maps" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
  </div>;
}

function Breadcrumbs({ items }: { items: Array<{ label: string; page?: Page }> }) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb">{items.map((item, index) => <span key={item.label}>{index > 0 && <i>/</i>}{item.page ? <button onClick={() => window.dispatchEvent(new CustomEvent("cm:navigate", { detail: item.page }))}>{item.label}</button> : <b>{item.label}</b>}</span>)}</nav>;
}

function CatalogueProductCard({ product, setPage, addQuote, showAddToQuote = true, wishlistIds, onToggleWishlist }: { product: Product; setPage: (page: Page) => void; addQuote: (product: Product) => void; showAddToQuote?: boolean; wishlistIds: string[]; onToggleWishlist: (productId: string) => void }) {
  const isWishlisted = wishlistIds.includes(product.id);
  const [wishlistMessage, setWishlistMessage] = useState("");
  useEffect(() => {
    if (!wishlistMessage) return;
    const timer = window.setTimeout(() => setWishlistMessage(""), 2600);
    return () => window.clearTimeout(timer);
  }, [wishlistMessage]);

  return <article className="catalogue-product-card">
    <button className="catalogue-product-image" onClick={() => setPage(`product:${product.id}`)}>
      <img src={product.image} alt={`${product.name} ${product.type.toLowerCase()} sample`} />
    </button>
    <div className="catalogue-product-info">
      <div><small>{product.type}{product.handicraftType ? ` · ${product.handicraftType}` : ""}</small><button className={`favourite-control ${isWishlisted ? "active" : ""}`} aria-label={isWishlisted ? `Remove ${product.name} from wish list` : `Add ${product.name} to wish list`} aria-pressed={isWishlisted} onClick={() => { onToggleWishlist(product.id); setWishlistMessage(isWishlisted ? "This product is removed from your wish list" : "This product is added in your wish list"); }}><Icon name="heart" size={17} /></button></div>
      <button className="product-title-link" onClick={() => setPage(`product:${product.id}`)}><h3>{product.name}</h3></button>
      <p>{product.handicraftType ? `Made in ${product.madeIn ?? "Pakistan"}` : product.referenceOriginCountry ? `${product.referenceOriginCountry} sample · Origin to be verified` : product.sku ? `${product.sku} · ${product.colour ?? "Colour to be confirmed"} · ${product.finish ?? "Finish to be confirmed"}` : "Details to be confirmed"}</p>
      {product.imageLicenseStatus === "CC BY-SA 4.0" && product.imageOriginalUrl && product.imageLicenseUrl && <p className="catalogue-image-attribution">&quot;Carrara marble CD.jpg&quot; by {product.photographer}, via Wikimedia Commons, resized. <a href={product.imageOriginalUrl} target="_blank" rel="noreferrer">Original</a> · <a href={product.imageLicenseUrl} target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>}
      <strong>Request Price</strong>
      <div className={`card-actions ${showAddToQuote ? "" : "single-action"}`}><button onClick={() => setPage(`product:${product.id}`)}>View product <Icon name="arrow" size={16} /></button>{showAddToQuote && <button onClick={() => addQuote(product)}>Add to quote <Icon name="plus" size={16} /></button>}</div>
    </div>
    {wishlistMessage && <div className="wishlist-toast" role="status" aria-live="polite"><span>♥</span>{wishlistMessage}</div>}
  </article>;
}

function CategoryPage({ category, setPage, addQuote, wishlistIds, onToggleWishlist }: { category: (typeof categories)[number]; setPage: (page: Page) => void; addQuote: (product: Product) => void; wishlistIds: string[]; onToggleWishlist: (productId: string) => void }) {
  const collection = products.filter((product) => product.categories.includes(category.slug));
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Featured");
  const filtered = collection.filter((product) => `${product.name} ${product.aliases?.join(" ") ?? ""} ${product.sku ?? ""} ${product.colour ?? ""} ${product.referenceOriginCountry ?? ""} ${product.handicraftType ?? ""} ${product.materialDescription ?? ""} ${product.makerOrSupplier ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const visibleProducts = [...filtered].sort((a, b) => sort === "Name A–Z" ? a.name.localeCompare(b.name) : sort === "Finish" ? (a.finish ?? "").localeCompare(b.finish ?? "") : 0);

  return <main className="category-page">
    <section className="category-hero">
      <img src={category.image} alt={`${category.name} sample stone image`} />
      <div className="category-hero-shade" />
      <div className="category-hero-content"><Breadcrumbs items={[{ label: "Home", page: "home" }, { label: "Products", page: "catalogue" }, { label: category.name }]} /><h1>{category.name}</h1><p>{category.intro}</p></div>
      <div className="category-index">{category.code}<span>/ 10</span></div>
    </section>

    <nav className="category-switcher" aria-label="Product categories">{categories.map((item) => <button className={item.slug === category.slug ? "active" : ""} onClick={() => setPage(`category:${item.slug}`)} key={item.slug}>{item.name}</button>)}</nav>

    <section className="catalogue-shell">
      <div className="catalogue-control-row">
        <label className="catalogue-search"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${category.name.toLowerCase()}`} /></label>
        <div className="sort-control"><span>Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>Name A–Z</option><option>Finish</option></select></div>
      </div>
      <div className="catalogue-collection">
        <div className="collection-heading"><span>{visibleProducts.length} catalog varieties</span><small>Product details require business verification</small></div>
        {visibleProducts.length === 0 ? <div className="catalogue-state"><b>No matching materials</b><p>Try another product name.</p><button className="button dark" onClick={() => setQuery("")}>Clear search</button></div> :
          <><div className="catalogue-card-grid">{visibleProducts.map((product) => <CatalogueProductCard product={product} setPage={setPage} addQuote={addQuote} showAddToQuote={false} wishlistIds={wishlistIds} onToggleWishlist={onToggleWishlist} key={product.id} />)}</div><button className="load-more" disabled>All catalog varieties shown <span>Live pagination requires catalogue data</span></button></>}
      </div>
    </section>
  </main>;
}

function ProductDetail({ product, setPage, addQuote, wishlistIds, onToggleWishlist }: { product: Product; setPage: (page: Page) => void; addQuote: (product: Product, quantity?: number, unit?: Product["unit"]) => void; wishlistIds: string[]; onToggleWishlist: (productId: string) => void }) {
  const category = categories.find((item) => item.slug === product.category)!;
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [estimateMode, setEstimateMode] = useState<EstimateMode | null>(null);
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>("ft");
  const [measurementLines, setMeasurementLines] = useState<MeasurementLine[]>([{ id: 0, width: "", length: "", quantity: "", sqft: "", entryMode: "quantity" }]);
  const [nextMeasurementId, setNextMeasurementId] = useState(1);
  const [showSizePrompt, setShowSizePrompt] = useState(false);
  const [whatsappFormOpen, setWhatsappFormOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientCity, setClientCity] = useState("");
  const related = products.filter((item) => item.categories.includes(product.category) && item.id !== product.id);
  const isPakistaniMarble = product.categories.includes("pakistani-marble");
  const dimensionArea = (line: MeasurementLine) => {
    const width = Number(line.width);
    const length = Number(line.length);
    if (!line.width || !line.length || !Number.isFinite(width) || !Number.isFinite(length) || width <= 0 || length <= 0) return 0;
    return width * length / (measurementUnit === "in" ? 144 : 1);
  };
  const formatMeasurement = (value: number) => String(Number(value.toFixed(2)));
  const calculatedLines = measurementLines.map((line) => {
    const area = dimensionArea(line);
    const enteredQuantity = Number(line.quantity);
    const enteredSqft = Number(line.sqft);
    const quantity = line.entryMode === "sqft"
      ? area > 0 && line.sqft && Number.isFinite(enteredSqft) && enteredSqft > 0 ? enteredSqft / area : 0
      : Number.isFinite(enteredQuantity) && enteredQuantity > 0 ? enteredQuantity : 0;
    const sqft = line.entryMode === "sqft"
      ? Number.isFinite(enteredSqft) && enteredSqft > 0 ? enteredSqft : 0
      : area * quantity;
    return { ...line, area, quantity, sqft };
  });
  const totalSqft = calculatedLines.reduce((total, line) => total + line.sqft, 0);
  const hasEstimate = estimateMode !== null && totalSqft > 0;
  const quantityLabel = estimateMode === "slabs" ? "Slabs" : measurementUnit === "ft" ? "Rooms" : "Pieces";
  const widthLabel = estimateMode === "slabs" ? "Slab width" : measurementUnit === "ft" ? "Room width" : "Tile width";
  const lengthLabel = estimateMode === "slabs" ? "Slab length" : measurementUnit === "ft" ? "Room length" : "Tile length";
  const productOptions = product.handicraftType
    ? [["Product type", product.handicraftType], ["Material", product.materialDescription ?? "Not specified"], ["Raw stone origin", product.stoneOriginCountry ?? "Not established for this sample"], ["Country of origin", product.countryOfOrigin], ["Finish", isPakistaniMarble ? "Unpolished for floor · Polished for slabs" : "Polished"], ["Thickness", isPakistaniMarble ? "12.5 mm (1/2 in) · 17 mm (3/4 in)" : "17 mm (3/4 in)"]]
    : [["Country of origin", product.countryOfOrigin], ["Finish", isPakistaniMarble ? "Unpolished for floor · Polished for slabs" : "Polished"], ["Thickness", isPakistaniMarble ? "12.5 mm (1/2 in) · 17 mm (3/4 in)" : "17 mm (3/4 in)"]];
  const sendWhatsAppInquiry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const lineDetails = calculatedLines.filter((line) => line.sqft > 0).map((line, index) => {
      const dimensions = line.width && line.length ? `${line.width} × ${line.length} ${measurementUnit}` : "not provided";
      const count = line.quantity > 0 ? `${formatMeasurement(line.quantity)} ${quantityLabel.toLowerCase()}` : "not provided";
      return `${index + 1}. Dimensions: ${dimensions}; ${quantityLabel}: ${count}; Area: ${formatMeasurement(line.sqft)} sqft`;
    });
    const message = [
      "Product inquiry",
      `Name: ${clientName.trim()}`,
      `City: ${clientCity.trim()}`,
      `Product: ${product.name}`,
      `Category: ${category.name}`,
      `Selection: ${estimateMode === "flooring" ? "Flooring" : "Slabs"}`,
      "Size details:",
      ...lineDetails,
      `Total area: ${formatMeasurement(totalSqft)} sqft`,
    ].join("\n");
    window.location.assign(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`);
  };
  return <main className="product-detail-page">
    <div className="product-detail-breadcrumb"><Breadcrumbs items={[{ label: "Home", page: "home" }, { label: category.name, page: `category:${category.slug}` }, { label: product.name }]} /><span>Unique URL concept: /products/{product.id}</span></div>
    <section className="product-detail-main">
      <div className="product-gallery">
        <div className="gallery-main"><img src={product.gallery[galleryIndex]} alt={`${product.name} ${product.type.toLowerCase()} image`} /><span className="gallery-zoom-indicator" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.4" /><path d="m15.5 15.5 5 5" /></svg></span></div>
        <div className="gallery-thumbnails">{product.gallery.map((image, index) => <button className={galleryIndex === index ? "active" : ""} onClick={() => setGalleryIndex(index)} key={image}><img src={image} alt={`Select ${product.name} view ${index + 1}`} /></button>)}</div>
        {product.imageLicenseStatus === "CC BY-SA 4.0" && product.imageLicenseUrl && product.imageOriginalUrl && <p className="image-attribution">
          &quot;Carrara marble CD.jpg&quot; by {product.photographer}, via Wikimedia Commons. Resized from the original. <a href={product.imageOriginalUrl} target="_blank" rel="noreferrer">Original file</a> · Licensed under <a href={product.imageLicenseUrl} target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.
        </p>}
      </div>
      <div className="product-purchase-panel">
        <span className="product-category-badge">{product.handicraftType ? `${product.type} · ${product.handicraftType}` : product.type}</span><h1>{product.name}</h1><p className="product-description">{product.description}</p>
        <div className="price-state"><span>Price</span><strong>Request Price</strong></div>
        <div className="product-options">{productOptions.map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div>
        <section className="area-estimator" aria-label="Flooring and slab area calculator">
          <h2>Calculate your area</h2>
          <div className="estimate-mode-picker" role="group" aria-label="Choose flooring or slabs">
            <button type="button" className={estimateMode === "flooring" ? "active" : ""} aria-pressed={estimateMode === "flooring"} onClick={() => setEstimateMode("flooring")}>Flooring</button>
            <button type="button" className={estimateMode === "slabs" ? "active" : ""} aria-pressed={estimateMode === "slabs"} onClick={() => setEstimateMode("slabs")}>Slabs</button>
          </div>
          {estimateMode && <>
            <label className="measurement-unit">Measurement unit
              <select value={measurementUnit} onChange={(event) => {
                const unit = event.target.value;
                if (unit === "ft" || unit === "in") setMeasurementUnit(unit);
              }}>
                <option value="ft">Feet</option>
                <option value="in">Inches</option>
              </select>
            </label>
            <p className="estimator-hint">{estimateMode === "flooring" ? measurementUnit === "ft" ? "Enter room dimensions and number of rooms." : "Enter tile dimensions and number of pieces." : "Enter each slab's dimensions and quantity."} You can enter either quantity or total sqft.</p>
            <div className="measurement-lines">
              {calculatedLines.map((line) => <div className="measurement-line" key={line.id}>
                <label>{widthLabel} ({measurementUnit})
                  <input type="number" min="0" step="any" inputMode="decimal" value={line.width} onChange={(event) => setMeasurementLines((lines) => lines.map((item) => item.id === line.id ? { ...item, width: event.target.value } : item))} />
                </label>
                <label>{lengthLabel} ({measurementUnit})
                  <input type="number" min="0" step="any" inputMode="decimal" value={line.length} onChange={(event) => setMeasurementLines((lines) => lines.map((item) => item.id === line.id ? { ...item, length: event.target.value } : item))} />
                </label>
                <label>{quantityLabel}
                  <input type="number" min="0" step="any" inputMode="decimal" value={line.entryMode === "sqft" ? line.area > 0 && line.quantity > 0 ? formatMeasurement(line.quantity) : "" : line.quantity === 0 ? "" : line.quantity} onChange={(event) => setMeasurementLines((lines) => lines.map((item) => item.id === line.id ? { ...item, quantity: event.target.value, entryMode: "quantity" } : item))} />
                </label>
                <label>Sqft
                  <input type="number" min="0" step="any" inputMode="decimal" value={line.entryMode === "quantity" ? line.sqft > 0 ? formatMeasurement(line.sqft) : "" : line.sqft || ""} onChange={(event) => setMeasurementLines((lines) => lines.map((item) => item.id === line.id ? { ...item, sqft: event.target.value, entryMode: "sqft" } : item))} />
                </label>
                {measurementLines.length > 1 && <button type="button" className="remove-measurement-line" aria-label="Remove this measurement line" onClick={() => setMeasurementLines((lines) => lines.filter((item) => item.id !== line.id))}>Remove</button>}
              </div>)}
            </div>
            <button type="button" className="add-measurement-line" onClick={() => { setMeasurementLines((lines) => [...lines, { id: nextMeasurementId, width: "", length: "", quantity: "", sqft: "", entryMode: "quantity" }]); setNextMeasurementId((id) => id + 1); }}>+ Add another line</button>
            <div className="estimate-total"><span>Total area</span><strong>{formatMeasurement(totalSqft)} sqft</strong></div>
          </>}
          {showSizePrompt && !hasEstimate && <p className="estimate-validation-message" role="alert">{estimateMode ? "Please enter your sizes or sqft first." : "Please select Flooring or Slabs and enter your sizes first."}</p>}
        </section>
        <button className="whatsapp-inquiry-button" onClick={() => {
          if (!hasEstimate) { setShowSizePrompt(true); return; }
          setShowSizePrompt(false);
          setWhatsappFormOpen(true);
        }}>Send this inquiry directly to WhatsApp</button>
        <button className="button dark full quote-primary" onClick={() => {
          if (!hasEstimate) { setShowSizePrompt(true); return; }
          setShowSizePrompt(false);
          addQuote(product, Math.round(totalSqft * 100) / 100, "sq ft");
        }}>Add {formatMeasurement(totalSqft)} sqft to quote <Icon name="arrow" /></button>
        <p className="availability-note">Availability and stock status are intentionally hidden until connected to verified inventory.</p>
      </div>
    </section>
    <section className="product-accordions"><details open><summary>Care & maintenance <Icon name="plus" /></summary><p>Verified product-specific care guidance has not been supplied. Consult the business before selecting cleaners, sealers or maintenance methods.</p></details><details><summary>Delivery, returns & warranty <Icon name="plus" /></summary><p>No policies are shown because verified business terms have not been provided.</p></details><details><summary>Prototype annotation <Icon name="plus" /></summary><p>Gallery switching, quantity controls, quote persistence and navigation are simulated client-side. Live data requires routing, inventory, image storage and a quote backend.</p></details></section>
    <section className="related-section"><div className="section-heading aligned"><div><Eyebrow>Same collection</Eyebrow><h2>Related <em>products.</em></h2></div></div><div className="catalogue-card-grid">{related.map((item) => <CatalogueProductCard product={item} setPage={setPage} addQuote={addQuote} wishlistIds={wishlistIds} onToggleWishlist={onToggleWishlist} key={item.id} />)}</div></section>
    {whatsappFormOpen && <div className="whatsapp-inquiry-overlay" onClick={() => setWhatsappFormOpen(false)}>
      <section className="whatsapp-inquiry-dialog" role="dialog" aria-modal="true" aria-labelledby="whatsapp-inquiry-title" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="whatsapp-inquiry-close" aria-label="Close form" onClick={() => setWhatsappFormOpen(false)}>×</button>
        <h2 id="whatsapp-inquiry-title">Send your inquiry</h2>
        <p>Your product and size details will be added to a WhatsApp message.</p>
        <form onSubmit={sendWhatsAppInquiry}>
          <label>Name<input required autoComplete="name" value={clientName} onChange={(event) => setClientName(event.target.value)} /></label>
          <label>City<input required autoComplete="address-level2" value={clientCity} onChange={(event) => setClientCity(event.target.value)} /></label>
          <button type="submit" className="button dark full">Send Message <Icon name="arrow" /></button>
        </form>
      </section>
    </div>}
  </main>;
}

function Catalogue({ addQuote, setPage, wishlistIds, onToggleWishlist }: { addQuote: (product: Product) => void; setPage: (page: Page) => void; wishlistIds: string[]; onToggleWishlist: (productId: string) => void }) {
  const [active, setActive] = useState("All materials");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Relevance");
  const filters = ["All materials", ...categories.map((x) => x.name)];
  const visibleProducts = useMemo(() => {
    const category = categories.find((item) => item.name === active);
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = products.filter((product) =>
      (!category || product.categories.includes(category.slug)) &&
      (!normalizedQuery || `${product.name} ${product.aliases?.join(" ") ?? ""} ${product.type} ${product.handicraftType ?? ""} ${product.materialDescription ?? ""} ${product.makerOrSupplier ?? ""} ${product.madeIn ?? ""} ${product.sku ?? ""} ${product.colour ?? ""} ${product.finish ?? ""} ${product.referenceOriginCountry ?? ""}`.toLowerCase().includes(normalizedQuery))
    );
    if (sort === "Name A-Z") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "Finish") return [...filtered].sort((a, b) => (a.finish ?? "").localeCompare(b.finish ?? ""));
    return filtered;
  }, [active, query, sort]);
  return <main className="catalogue-page">
    <div className="page-intro"><Eyebrow>Material library</Eyebrow><h1>Explore the <em>collection.</em></h1><p>Browse named products and reference photos from the source catalog. Confirm availability, grade and stock-lot details with Chustiya Marble.</p></div>
    <div className="catalogue-tools">
      <div className="filter-scroll">{filters.map((f) => <button className={active === f ? "active" : ""} onClick={() => setActive(f)} key={f}>{f}</button>)}</div>
      <div className="search-sort"><label><Icon name="search" /><input aria-label="Search products" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search material or SKU" /></label><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}><option>Relevance</option><option>Name A-Z</option><option>Finish</option></select></div>
    </div>
    <div className="catalogue-results"><div className="results-heading"><span>Source catalog · verify stock</span><small>{visibleProducts.length} {visibleProducts.length === 1 ? "material" : "materials"}</small></div>{visibleProducts.length ? <div className="catalogue-card-grid">{visibleProducts.map((product) => <CatalogueProductCard product={product} setPage={setPage} addQuote={addQuote} wishlistIds={wishlistIds} onToggleWishlist={onToggleWishlist} key={product.id} />)}</div> : <div className="catalogue-state"><b>No matching materials</b><p>Try another name, SKU or finish.</p><button className="button dark" onClick={() => { setQuery(""); setActive("All materials"); }}>Clear filters</button></div>}</div>
  </main>;
}

function WishlistPage({ wishlistProducts, setPage, addQuote, wishlistIds, onToggleWishlist }: { wishlistProducts: Product[]; setPage: (page: Page) => void; addQuote: (product: Product) => void; wishlistIds: string[]; onToggleWishlist: (productId: string) => void }) {
  return <main className="catalogue-page wishlist-page">
    <div className="page-intro"><Eyebrow>Saved materials</Eyebrow><h1>Your <em>wish list.</em></h1><p>Products you have saved with the heart button.</p></div>
    <div className="catalogue-results wishlist-results">
      <div className="results-heading"><span>Wish list</span><small>{wishlistProducts.length} {wishlistProducts.length === 1 ? "product" : "products"}</small></div>
      {wishlistProducts.length ? <div className="catalogue-card-grid">{wishlistProducts.map((product) => <CatalogueProductCard key={product.id} product={product} setPage={setPage} addQuote={addQuote} showAddToQuote={false} wishlistIds={wishlistIds} onToggleWishlist={onToggleWishlist} />)}</div> :
        <div className="catalogue-state wishlist-empty"><b>Your wish list is empty</b><p>Tap the heart on a product to save it here.</p><button className="button dark" onClick={() => setPage("category:granite")}>Browse products <Icon name="arrow" /></button></div>}
    </div>
  </main>;
}

function Quote({ items, updateItem, removeItem, setPage }: { items: QuoteItem[]; updateItem: (productId: string, quantity: number) => void; removeItem: (productId: string) => void; setPage: (page: Page) => void }) {
  const [submitted, setSubmitted] = useState(false);
  if (submitted) return <main className="success-page"><div><span className="success-mark">✓</span><Eyebrow>Prototype submission</Eyebrow><h1>Your consolidated inquiry is <em>ready.</em></h1><p>This interaction is simulated and has not sent data. Production submission requires a secure quote backend and verified contact integration.</p><button className="button dark" onClick={() => setSubmitted(false)}>Return to request</button></div></main>;
  return <main className="quote-page">
    <div className="page-intro"><Eyebrow>Persistent quote bag · Prototype</Eyebrow><h1>Bring your project <em>into focus.</em></h1><p>Review reference catalog products, adjust quantities and prepare one consolidated inquiry. This is not a paid checkout.</p></div>
    <div className="quote-layout">
      <section>
        <div className="quote-heading"><h2>Your selection</h2><span>{items.length} {items.length === 1 ? "item" : "items"}</span></div>
        {items.length === 0 ? <div className="empty-quote"><Icon name="bag" size={34} /><h3>Your quote bag is empty</h3><p>Add materials from any collection or product page to begin.</p><button className="button dark" onClick={() => setPage("category:granite")}>Explore products</button></div> : items.map((item) => {
          const product = products.find((candidate) => candidate.id === item.productId);
          if (!product) return null;
          return <div className="quote-row detailed" key={item.productId}>
            <button className="quote-product-image" onClick={() => setPage(`product:${product.id}`)}><img src={product.image} alt="" /></button>
            <div>
              <h3>{product.name}</h3>
              <p>{product.handicraftType ? `${product.type} · ${product.handicraftType}` : `${product.type} · ${product.finish ?? "Finish to be confirmed"}`}</p>
              <div className="quote-quantity"><button onClick={() => updateItem(product.id, Math.max(1, item.quantity - 1))}>−</button><b>{item.quantity}</b><button onClick={() => updateItem(product.id, item.quantity + 1)}>＋</button><span>{item.unit}</span></div>
            </div>
            <div><b>Request price</b><button onClick={() => removeItem(product.id)}>Remove</button></div>
          </div>;
        })}
        <div className="quote-notice"><Icon name="sparkle" /><p><b>Browser-local prototype.</b> Selections persist on this device. Cross-device carts, inventory validation and submissions require a product and quote backend.</p></div>
      </section>
      <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
        <span className="panel-step">Consolidated inquiry</span><h2>Tell us about your space</h2>
        <div className="field-row"><label>Full name<input required placeholder="Your name" /></label><label>Phone<input required placeholder="Contact number" /></label></div>
        <div className="field-row"><label>Email <small>Optional</small><input type="email" placeholder="name@example.com" /></label><label>City<input required placeholder="Project city" /></label></div>
        <label>Project type<select required defaultValue=""><option value="" disabled>Select project type</option><option>Residential</option><option>Commercial</option><option>Architect / Designer inquiry</option><option>Other</option></select></label>
        <label>Project notes<textarea placeholder="Dimensions, application, timeline, or anything else we should know." /></label>
        <label className="consent"><input type="checkbox" required /><span>I consent to being contacted about this quote request.</span></label>
        <button className="button dark full" type="submit" disabled={items.length === 0}>Prepare quote request <Icon name="arrow" /></button>
        <p className="form-note">Simulated submission. A backend and verified WhatsApp/business contact are required for production.</p>
      </form>
    </div>
  </main>;
}

function Footer({ setPage }: { setPage: (p: Page) => void }) {
  return <footer><div className="footer-brand"><Wordmark light /><p>Transform spaces with the beauty of stone.</p><small>Proposed brand direction · Contact details pending verification.</small></div><div><h4>Collections</h4>{categories.slice(0, 4).map((x) => <button key={x.name} onClick={() => setPage(`category:${x.slug}`)}>{x.name}</button>)}</div><div><h4>Explore</h4><button onClick={() => setPage("wishlist")}>Wish list</button><button onClick={() => setPage("projects")}>Projects</button><button onClick={() => setPage("our-story")}>Our Story</button><button onClick={() => setPage("contact")}>Contact</button></div><div><h4>Start a project</h4><p>For product, trade and project enquiries.</p><button className="button gold" onClick={() => setPage("quote")}>Request a quote <Icon name="arrow" /></button></div><div className="footer-map"><ShowroomMap compact /></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Chustiya Marble · Design prototype</span><span>Privacy · Terms · Accessibility</span></div></footer>;
}

function getPageFromLocation(): Page {
  const route = (window.location.hash ? window.location.hash.slice(1) : window.location.pathname).split("?")[0];
  const segments = route.split("/").filter(Boolean);
  if (segments[0] === "visualizer" || new URLSearchParams(window.location.search).has("visualizer-poc")) {
    const basePath = window.location.pathname.replace(/\/visualizer\/?$/, "") || "/";
    window.history.replaceState(null, "", `${basePath}#/catalogue`);
    return "catalogue";
  }
  if (!segments.length) return "home";
  if (segments[0] === "collections" && segments[1] && isCategorySlug(segments[1])) return `category:${segments[1]}`;
  if (segments[0] === "products" && segments[1] && products.some((product) => product.id === segments[1])) return `product:${segments[1]}`;
  if (segments[0] === "projects" && segments[1]) return `project:${segments[1]}`;
  switch (segments[0]) {
    case "catalogue": return "catalogue";
    case "wishlist": return "wishlist";
    case "quote": return "quote";
    case "projects": return "projects";
    case "our-story": return "our-story";
    case "contact": return "contact";
    default: return "home";
  }
}

export default function App() {
  const [page, setPage] = useState<Page>(getPageFromLocation);
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>(() => {
    try {
      const savedItems: unknown = JSON.parse(window.localStorage.getItem("chustiya-quote") || "[]");
      return Array.isArray(savedItems) ? savedItems.filter(isStoredQuoteItem) : [];
    } catch { return []; }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => products.filter((product) => window.localStorage.getItem(`chustiya-wishlist:${product.id}`) === "true").map((product) => product.id));
  const [toast, setToast] = useState("");
  const navigate = (nextPage: Page) => {
    setPage(nextPage);
    const path = nextPage.startsWith("category:") ? `/collections/${nextPage.split(":")[1]}` : nextPage.startsWith("product:") ? `/products/${nextPage.split(":")[1]}` : nextPage.startsWith("project:") ? `/projects/${nextPage.split(":")[1]}` : nextPage === "home" ? "/" : `/${nextPage}`;
    const url = `#${path}`;
    if (window.location.hash !== url) window.history.pushState(null, "", url);
    window.scrollTo(0, 0);
  };
  const addQuote = (product: Product, quantity = 1, unit: Product["unit"] = product.unit) => {
    setQuoteItems((items) => {
      const existing = items.find((item) => item.productId === product.id);
      return existing
        ? items.map((item) => item.productId === product.id ? { ...item, quantity: item.unit === unit ? item.quantity + quantity : quantity, unit } : item)
        : [...items, { productId: product.id, quantity, unit }];
    });
    setToast(`${product.name} added to your quote`);
  };
  const toggleWishlist = (productId: string) => {
    setWishlistIds((ids) => ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]);
  };
  useEffect(() => { window.localStorage.setItem("chustiya-quote", JSON.stringify(quoteItems)); }, [quoteItems]);
  useEffect(() => {
    const savedIds = new Set(wishlistIds);
    for (const product of products) {
      const storageKey = `chustiya-wishlist:${product.id}`;
      if (savedIds.has(product.id)) window.localStorage.setItem(storageKey, "true");
      else window.localStorage.removeItem(storageKey);
    }
  }, [wishlistIds]);
  useEffect(() => {
    const category = page.startsWith("category:") ? categories.find((item) => item.slug === page.split(":")[1]) : undefined;
    const product = page.startsWith("product:") ? products.find((item) => item.id === page.split(":")[1]) : undefined;
    const project = page.startsWith("project:") ? projectPlaceholders.find((item) => item.id === page.split(":")[1]) : undefined;
    const title = page === "home" ? "Chustiya Marble"
      : page === "our-story" ? "Our Story"
      : page === "catalogue" ? "Stone Collection"
      : page === "wishlist" ? "Wish List"
      : page === "quote" ? "Request a Quote"
      : page === "projects" ? "Projects"
      : page === "contact" ? "Contact"
      : category?.name ?? product?.name ?? project?.title.replace(" Study", "") ?? "Chustiya Marble";
    const titleWithBrand = title === "Chustiya Marble" ? title : `${title} | Chustiya Marble`;
    document.title = titleWithBrand;
    document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute("content", titleWithBrand);
    const canonicalPath = page.startsWith("category:") ? `/collections/${page.split(":")[1]}`
      : page.startsWith("product:") ? `/products/${page.split(":")[1]}`
      : page.startsWith("project:") ? `/projects/${page.split(":")[1]}`
      : page === "home" ? "/"
      : `/${page}`;
    const canonicalUrl = `https://chustiyamarble.com${canonicalPath}`;
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute("href", canonicalUrl);
    document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute("content", canonicalUrl);
  }, [page]);
  useEffect(() => {
    const navigateFromBreadcrumb = (event: Event) => navigate((event as CustomEvent<Page>).detail);
    const restoreFromHistory = () => setPage(getPageFromLocation());
    window.addEventListener("cm:navigate", navigateFromBreadcrumb);
    window.addEventListener("popstate", restoreFromHistory);
    window.addEventListener("hashchange", restoreFromHistory);
    return () => {
      window.removeEventListener("cm:navigate", navigateFromBreadcrumb);
      window.removeEventListener("popstate", restoreFromHistory);
      window.removeEventListener("hashchange", restoreFromHistory);
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const content = useMemo(() => {
    if (page === "projects") return <ProjectsPage setPage={navigate} />;
    if (page.startsWith("project:")) {
      const project = projectPlaceholders.find((item) => item.id === page.split(":")[1]);
      if (project) return <ProjectDetail project={project} setPage={navigate} />;
    }
    if (page === "our-story") return <OurStoryPage setPage={navigate} />;
    if (page === "contact") return <ContactPage />;
    if (page === "catalogue") return <Catalogue addQuote={addQuote} setPage={navigate} wishlistIds={wishlistIds} onToggleWishlist={toggleWishlist} />;
    if (page === "wishlist") return <WishlistPage wishlistProducts={products.filter((product) => wishlistIds.includes(product.id))} setPage={navigate} addQuote={addQuote} wishlistIds={wishlistIds} onToggleWishlist={toggleWishlist} />;
    if (page.startsWith("category:")) {
      const category = categories.find((item) => item.slug === page.split(":")[1]);
      if (category) return <CategoryPage category={category} setPage={navigate} addQuote={addQuote} wishlistIds={wishlistIds} onToggleWishlist={toggleWishlist} />;
    }
    if (page.startsWith("product:")) {
      const product = products.find((item) => item.id === page.split(":")[1]);
      if (product) return <ProductDetail product={product} setPage={navigate} addQuote={addQuote} wishlistIds={wishlistIds} onToggleWishlist={toggleWishlist} />;
    }
    if (page === "quote") return <Quote items={quoteItems} setPage={navigate} updateItem={(productId, quantity) => setQuoteItems((items) => items.map((item) => item.productId === productId ? { ...item, quantity } : item))} removeItem={(productId) => setQuoteItems((items) => items.filter((item) => item.productId !== productId))} />;
    return <Home setPage={navigate} addQuote={addQuote} />;
  }, [page, quoteItems, wishlistIds]);
  return <div><Header page={page} setPage={navigate} quoteCount={quoteItems.length} />{content}<Footer setPage={navigate} /><WhatsAppButton />{toast && <div className="toast"><span>✓</span>{toast}<button onClick={() => navigate("quote")}>View quote</button></div>}</div>;
}

const { ProductGallery, Chip, StarRating, PriceBlock, Button, CollapsibleRow, BundleCard } = window.StrandsDesignSystem_6d0a65;
/* "Price before" set on the dashboard: only shown when it is higher than the price. */
window.wasOf = function (v) {
  const p = Number(v && v.price_egp), w = Number(v && v.compare_price_egp);
  if (!(p > 0) || !(w > p)) return null;
  return { was: w, save: w - p, pct: Math.round(((w - p) / w) * 100) };
};
function OldPrice({ v, size = 13 }) {
  const d = window.wasOf(v);
  return d ? <s style={{ fontFamily: "var(--font-numeric)", fontSize: size, color: "var(--ink-2)", fontWeight: 400 }}>{window.money(d.was)}</s> : null;
}
window.StrandsOldPrice = OldPrice;

/* product + variants come from the database (owner-controlled in the dashboard).
   Nothing here is a hardcoded price; copy switches EN/AR with the language toggle. */
function Hero({ onAdd, added, product, variants, status, sizes, selected, onSelect, soldOut, market, markets, onMarket }) {
  const phone = window.useIsPhone();
  const lang = window.useLang();
  const ar = lang === "AR";
  const [open, setOpen] = React.useState(0);
  const [rev, setRev] = React.useState({ avg: 0, count: 0 });
  React.useEffect(() => {
    if (!window.SB_READY) return;
    window.sb.from("reviews").select("rating").eq("published", true).then(({ data }) => {
      if (data && data.length) { const c = data.length; const a = Math.round((data.reduce((s, r) => s + (r.rating || 5), 0) / c) * 10) / 10; setRev({ avg: a, count: c }); }
    });
  }, []);

  const v1 = selected || (variants || []).find((v) => v.jars === 1) || (variants || [])[0];
  /* Every active bundle (2 jars, 3 jars, …) gets its own card, fewest jars first.
     Bundles of the chosen size come first in line; if that size has none, show all.
     Sold-out bundles are left out, since they can't be added. */
  const allBundles = (variants || [])
    .filter((v) => (Number(v.jars) || 1) > 1 && !(soldOut && soldOut(v)))
    .sort((a, b) => (a.jars - b.jars) || ((a.sort || 0) - (b.sort || 0)));
  const sameSize = allBundles.filter((v) => !v1 || !v.size_ml || !v1.size_ml || v.size_ml === v1.size_ml);
  const bundles = sameSize.length ? sameSize : allBundles;
  const price1 = v1 ? v1.price_egp : (product ? product.price_egp : null);
  const deal1 = window.wasOf(v1);
  const outOfStock = soldOut ? soldOut(v1) : !!(product && (product.in_stock === false || (product.stock != null && product.stock <= 0)));
  const sizeOf = (v) => (v && v.size_ml) || (product && product.size_ml) || 300;
  const size = sizeOf(v1);
  const ml = ar ? " مل" : " ml";
  const name = product ? (ar ? product.name_ar : product.name_en) : (ar ? "ماسك فيلفيت تاتش" : "Velvet Touch Masque");
  const tagline = product ? (ar ? product.tagline_ar : product.tagline_en) : "";

  const ingredientList = (product && (ar ? product.ingredients_ar : product.ingredients_en)) ||
    (ar ? "زبدة المانجو · زيت الجوجوبا · زيت القرطم · جل بذور الكتان · منقوع الكركديه · فيتامين هـ · بانثينول · زيت عطري · مادة حافظة"
        : "Mango butter · Jojoba oil · Safflower oil · Flaxseed gel · Hibiscus extract · Vitamin E · Panthenol · Fragrance oil · Preservative");
  const rows = [
    { title: window.copy("hero.row.benefits.t", "Benefits", "الفوائد"), body: window.copy("hero.row.benefits.b", "Softer, fuller hair with the frizz settled. Detangles as it works. Suits all hair types.", "شعر أنعم وأكثف والهيشان يهدأ. بيفك التشابك وهو بيشتغل. مناسب لكل أنواع الشعر.") },
    { title: window.copy("hero.row.ingredients.t", "Ingredients", "المكونات"), body: ingredientList },
    { title: window.copy("hero.row.howto.t", "How to use", "طريقة الاستخدام"), body: window.copy("hero.row.howto.b", "Three ways — as a pre-wash treatment, in place of your conditioner, or as a 30–60 minute deep-care mask.", "بثلاث طرق — قبل الغسيل، بدل البلسم، أو كماسك عناية عميقة من ٣٠ لـ ٦٠ دقيقة.") },
    { title: window.copy("hero.row.shipping.t", "Shipping & returns", "الشحن والإرجاع"), body: window.copy("hero.row.shipping.b", "Cash on delivery across Egypt, 4–6 working days. Unopened jars can be returned within 14 days.", "الدفع عند الاستلام في كل مصر، من ٤ لـ ٦ أيام عمل. العلب غير المفتوحة تترجّع خلال ١٤ يوم.") },
  ];

  return (
    <section id="the-masque" style={{ maxWidth: "var(--container)", margin: "0 auto", padding: phone ? "var(--space-6) var(--gutter)" : "var(--space-8) var(--gutter)", display: "grid", gridTemplateColumns: window.cols(phone, "60fr 40fr"), gap: phone ? "var(--space-5)" : "var(--space-8)", alignItems: "start" }}>
      {/* key={size} resets the gallery to its first photo whenever the size changes. */}
      <ProductGallery key={size} ratio={phone ? "1 / 1" : "4 / 5"} images={[
        // The big jar (saved as 460 ml) has its own photo; anything 400 ml and up uses it.
        size >= 400
          ? { label: ar ? "علبة " + size + " مل" : "The " + size + " ml jar", src: "../../assets/photography/jar-500ml.jpg", thumb: "../../assets/photography/xs/jar-500ml.jpg", position: phone ? "center 72%" : "center 66%" }
          : { label: ar ? "العلبة" : "The jar", src: "../../assets/photography/jar-in-hands.jpg", thumb: "../../assets/photography/xs/jar-in-hands.jpg", position: phone ? "center 78%" : "center 62%" },
        { label: ar ? "ثلاث علب" : "Three jars", src: "../../assets/photography/three-jars.jpg", thumb: "../../assets/photography/xs/three-jars.jpg", position: phone ? "center 62%" : "center 55%" },
        { label: ar ? "كيس الهدية" : "The gift bag", src: "../../assets/photography/gift-bag.jpg", thumb: "../../assets/photography/xs/gift-bag.jpg", position: "center 55%" },
        { label: ar ? "القوام" : "Texture", src: "../../assets/photography/texture.jpg", thumb: "../../assets/photography/xs/texture.jpg" },
      ]} />
      <div style={{ display: "grid", gap: "var(--space-4)" }}>
        <div><Chip tone="green">{window.copy("hero.chip", "Hair masque", "ماسك شعر") + " · " + size + ml}</Chip></div>
        <h1 className="strands-hgrad" style={{ fontSize: phone ? 32 : 44, lineHeight: 1.1 }}>{name}</h1>
        {rev.count > 0 && <StarRating value={rev.avg} count={rev.count} />}
        <p style={{ color: "var(--ink-2)", fontSize: "var(--text-body-size)", maxWidth: "42ch" }}>
          {tagline || window.copy("hero.tagline", "A nine-ingredient mask built around mango butter and flaxseed gel. For soft, fluffy and hydrated hair — all hair types.", "ماسك من تسع مكونات حول زبدة المانجو وجل بذور الكتان. لشعر ناعم ومنفوش ومرطّب — لكل أنواع الشعر.")}
        </p>
        {window.StrandsMarketSelect && <div><window.StrandsMarketSelect markets={markets} value={market ? market.code : "EG"} onChange={onMarket} /></div>}
        {price1 != null
          ? <div style={{ display: "grid", gap: 8 }}>
            {deal1 && <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
              <span style={{ background: "var(--purple)", color: "var(--cream)", borderRadius: 999, padding: "3px 10px", fontSize: 13, fontWeight: 600, fontFamily: "var(--font-numeric)" }}><bdi dir="ltr">-{deal1.pct}%</bdi></span>
              <span style={{ fontSize: "var(--text-small)", color: "var(--green)", fontWeight: 500 }}>{window.copy("hero.save", "You save", "هتوفّري") + " " + window.money(deal1.save)}</span>
            </div>}
            <PriceBlock price={price1} was={deal1 ? deal1.was : null} currency={market && market.code !== "EG" && window.CURRENCY_LABEL[market.currency] ? window.CURRENCY_LABEL[market.currency][ar ? 1 : 0] : "EGP"} note={!market || market.code === "EG"
              ? window.copy("hero.priceNote", "Cash on delivery, 4–6 working days across Egypt.", "الدفع عند الاستلام، من ٤ لـ ٦ أيام عمل في كل مصر.")
              : ((ar ? market.eta_ar : market.eta_en) || ((ar ? "التوصيل إلى " + market.name_ar : "Delivery to " + market.name_en) + "."))} />
            </div>
          : status === "error"
            ? <div style={{ fontSize: "var(--text-body-size)", color: "var(--ink-2)" }}>{window.copy("hero.priceError", "Price couldn’t load — tap Retry at the top of the page.", "السعر ماحمّلش — دوسي إعادة المحاولة فوق.")}</div>
            : <div aria-live="polite" style={{ fontFamily: "var(--font-numeric)", fontSize: 32, fontWeight: 500, color: "var(--ink-2)" }}>{window.copy("hero.priceLoading", "Loading price…", "بيحمّل السعر…")}</div>}
        {sizes && sizes.length > 1 && (
          <div role="radiogroup" aria-label={window.copy("hero.size", "Size", "الحجم")} style={{ display: "grid", gap: 8 }}>
            <span style={{ fontSize: 12, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--ink-2)", fontFamily: "var(--font-sans)" }}>{window.copy("hero.size", "Size", "الحجم")}</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(" + sizes.length + ", minmax(0, 1fr))", gap: "var(--space-3)" }}>
              {sizes.map((s) => {
                const on = v1 && s.key === v1.key;
                const out = soldOut && soldOut(s);
                return (
                  <button key={s.key} type="button" role="radio" aria-checked={on} onClick={() => onSelect && onSelect(s.key)} style={{ textAlign: "start", cursor: "pointer", font: "inherit", fontFamily: "var(--font-sans)", background: on ? "var(--purple-tint)" : "var(--white)", border: "1.5px solid " + (on ? "var(--purple)" : "var(--rule)"), borderRadius: "var(--radius-card)", padding: "12px 14px", display: "grid", gap: 3, color: "var(--ink)" }}>
                    <span style={{ fontWeight: 600, fontSize: 15, fontFamily: "var(--font-numeric)" }}>{sizeOf(s) + ml}</span>
                    <span style={{ fontSize: "var(--text-fine-size)", color: "var(--ink-2)", display: "flex", gap: 6, flexWrap: "wrap", alignItems: "baseline" }}>{out ? window.copy("cta.outofstock", "Out of stock", "خلص من المخزون") : <>{window.money(s.price_egp)}<OldPrice v={s} size={11} /></>}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <Button fullWidth disabled={price1 == null || outOfStock} onClick={() => onAdd(v1 ? v1.key : "1jar")}>
          {outOfStock ? window.copy("cta.outofstock", "Out of stock", "خلص من المخزون")
            : added ? window.copy("hero.added", "Added to cart", "تمت الإضافة")
            : price1 == null ? (status === "error" ? window.copy("cta.unavailable", "Unavailable", "غير متاح") : window.copy("cta.loading", "Loading…", "بيحمّل…"))
            : (window.copy("cta.add", "Add to cart", "أضيفي للسلة") + " — " + window.money(price1))}
        </Button>
        <div style={{ borderBottom: "1px solid var(--rule)" }}>
          {rows.map((r, i) => (
            <CollapsibleRow key={r.title} title={r.title} open={open === i} onToggle={(n) => setOpen(n ? i : -1)}>{r.body}</CollapsibleRow>
          ))}
        </div>
        {bundles.length > 0 && <div style={{ display: "grid", gap: "var(--space-3)" }}>
          {bundles.map((b) => {
            const label = (ar ? b.label_ar : b.label_en) || (ar ? b.jars + " علب" : b.jars + " jars");
            const save = Number(b.save_egp) || 0;
            return <BundleCard key={b.key}
              thumbLabel={label}
              title={market && market.code !== "EG" || !save ? label  /* the saving is set in EGP */
                : ar ? (label + " — وفّري " + save + " ج.م") : (label + " — save " + save + " EGP")}
              saving={(ar ? b.badge_ar : b.badge_en) || (ar ? "الأكثر طلبًا" : "Bundle")}
              price={<span style={{ display: "grid", justifyItems: "end", gap: 2 }}>{window.money(b.price_egp)}<OldPrice v={b} size={11} /></span>} onAdd={() => onAdd(b.key)} />;
          })}
        </div>}
      </div>
    </section>
  );
}
Object.assign(window, { StrandsHero: Hero });

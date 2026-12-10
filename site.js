/* Off the Resort – site script
   Formspree forms. Each form on the site sends to the address matching its data-form name.
   Leave an address empty to put that form back into preview mode (nothing is sent). */
const FORMS = {
  enquiry: "https://formspree.io/f/mdezawnb",      // "Plan my trip" page
  newsletter: "https://formspree.io/f/xrpkeyga",   // footer sign-up: itinerary updates
  itinerary: "https://formspree.io/f/xrpkeyga"     // future itinerary requests, same list
};

document.documentElement.classList.add("js");
{
  const T = window.TXT || {};
  const fill = (s, o) => String(s || "").replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ""));

  async function send(form) {
    const endpoint = FORMS[form.dataset.form];
    if (!endpoint) return "preview";
    const data = new FormData(form);
    data.append("form", form.dataset.form || "form");
    data.append("page", location.pathname);
    data.append("language", document.documentElement.lang);
    data.append("_subject", form.dataset.form === "enquiry"
      ? "New trip enquiry" + (form.elements.name && form.elements.name.value ? " from " + form.elements.name.value : "")
      : "New itinerary-updates sign-up");
    try {
      const r = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      return r.ok ? "ok" : "error";
    } catch (e) { return "error"; }
  }
  const note = (state) => state === "preview" ? " " + (T.preview || "") : "";

  // Newsletter in the footer
  document.querySelectorAll("form.news").forEach(f => f.addEventListener("submit", async e => {
    e.preventDefault();
    const m = f.parentElement.querySelector(".formmsg");
    const st = await send(f);
    if (m) m.textContent = st === "error" ? (T.err || "") : (T.news_ok || "") + note(st);
    if (st !== "error") f.reset();
  }));

  // Enquiry form (+ prefill from ?dest=Japan)
  const enq = document.getElementById("enq");
  if (enq) {
    const dest = new URLSearchParams(location.search).get("dest");
    if (dest && enq.elements.dest) enq.elements.dest.value = dest;
    enq.addEventListener("submit", async e => {
      e.preventDefault();
      const ok = enq.querySelector(".ok");
      const st = await send(enq);
      ok.hidden = false;
      ok.textContent = st === "error" ? (T.err || "") : fill(T.ok, { n: enq.elements.name.value.trim() }) + note(st);
      if (st === "ok") { enq.reset(); enq.querySelector("button[type=submit]").disabled = true; }
    });
  }

  // Email gate for full itineraries
  const gate = document.getElementById("gate");
  if (gate) {
    const gf = gate.querySelector(".gate-f"), done = gate.querySelector(".gate-ok");
    let current = { trip: "", pdf: "" };
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-gate]");
      if (!b) return;
      current = { trip: b.dataset.gate, pdf: b.dataset.pdf || "" };
      gate.querySelectorAll("[data-trip]").forEach(x => { x.textContent = current.trip; });
      gf.elements.trip.value = current.trip;
      gf.hidden = false; done.hidden = true; done.textContent = "";
      if (gate.showModal) gate.showModal(); else gate.setAttribute("open", "");
      gf.elements.email.focus();
    });
    gate.addEventListener("click", e => { if (e.target === gate) gate.close(); });
    gf.addEventListener("submit", async e => {
      e.preventDefault();
      const st = await send(gf);
      gf.hidden = true; done.hidden = false; done.textContent = "";
      const p = document.createElement("p");
      if (current.pdf) {
        p.textContent = (T.gate_ok_pdf || "") + note(st);
        const a = document.createElement("a");
        a.className = "btn"; a.href = current.pdf; a.target = "_blank"; a.rel = "noopener";
        a.textContent = fill(T.gate_dl, { trip: current.trip });
        done.append(p, a);
      } else {
        p.textContent = fill(T.gate_ok, { trip: current.trip }) + note(st);
        done.append(p);
      }
      gf.reset();
    });
  }

  // Library filter
  const list = document.getElementById("ideas");
  document.querySelectorAll(".filters button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    const f = b.dataset.f;
    list.querySelectorAll("li").forEach(li => { li.hidden = f !== "all" && !li.dataset.tags.split(" ").includes(f); });
    list.classList.toggle("filtered", f !== "all");
  }));

  // Sections slide in as they scroll into view (never the page header)
  const all = [...document.querySelectorAll("main > section")];
  all[0]?.classList.add("in");
  const secs = all.slice(1);
  secs.forEach((s, i) => { if (i % 2) s.classList.add("from-right"); });
  const show = s => s.classList.add("in");
  if (!("IntersectionObserver" in window)) secs.forEach(show);
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.02, rootMargin: "0px 0px -10% 0px" });
    secs.forEach(s => io.observe(s));
  }
}

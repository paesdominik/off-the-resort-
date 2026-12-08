{
  // Newsletter (preview only until connected to an email tool)
  document.querySelectorAll("form.news").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    const m = f.parentElement.querySelector(".formmsg");
    if (m) m.textContent = f.dataset.msg;
  }));

  // Enquiry form (preview only)
  const enq = document.getElementById("enq");
  if (enq) enq.addEventListener("submit", e => {
    e.preventDefault();
    const ok = enq.querySelector(".ok");
    ok.hidden = false;
    ok.textContent = String(window.OK_MSG || "").replace("{n}", enq.elements.name.value.trim());
  });

  // Ideas filter
  const list = document.getElementById("ideas");
  document.querySelectorAll(".filters button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    const f = b.dataset.f;
    list.querySelectorAll("li").forEach(li => { li.hidden = f !== "all" && !li.dataset.tags.split(" ").includes(f); });
    list.classList.toggle("filtered", f !== "all");
  }));
}
{
  // Other-trips slider: buttons and arrow keys
  const s = document.querySelector(".slider");
  if (s) {
    const step = d => { const w = s.querySelector(".slide")?.getBoundingClientRect().width || 300; s.scrollBy({left: d * (w + 24), behavior: "smooth"}); };
    document.querySelector(".slnav .prev")?.addEventListener("click", () => step(-1));
    document.querySelector(".slnav .next")?.addEventListener("click", () => step(1));
    s.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } });
  }
}
{
  // Sections slide in as they scroll into view, alternating from the left and the right
  const secs = [...document.querySelectorAll("main > section")];
  secs.forEach((s, i) => { if (i % 2) s.classList.add("from-right"); });
  const show = s => s.classList.add("in");
  if (!("IntersectionObserver" in window)) secs.forEach(show);
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), {threshold: 0.02, rootMargin: "0px 0px -10% 0px"});
    secs.forEach(s => io.observe(s));
  }
}

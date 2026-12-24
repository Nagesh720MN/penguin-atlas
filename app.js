"use strict";
const {rows, model} = window.PENGUIN_DATA;
const colors = {Adelie:"#287e78", Chinstrap:"#d77e4e", Gentoo:"#bd9c47"};
const byId = id => document.getElementById(id);
const label = (id, value) => { byId(id).textContent = value; };
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mean = values => values.length ? values.reduce((a,b)=>a+b,0)/values.length : null;
const percent = value => `${(value*100).toFixed(1)}%`;

function pearson(pairs) {
  if (pairs.length < 2) return null;
  const xs = pairs.map(r=>r.flipper_length_mm), ys = pairs.map(r=>r.body_mass_g);
  const mx=mean(xs), my=mean(ys);
  let cross=0, xx=0, yy=0;
  pairs.forEach((r,i)=>{const x=xs[i]-mx, y=ys[i]-my; cross+=x*y; xx+=x*x; yy+=y*y;});
  return xx && yy ? cross/Math.sqrt(xx*yy) : null;
}

for (const key of ["island","species"]) {
  [...new Set(rows.map(r=>r[key]).filter(Boolean))].sort().forEach(value=>{
    const option=document.createElement("option"); option.value=value; option.textContent=value; byId(key).append(option);
  });
  byId(key).addEventListener("change", render);
}

function drawScatter(pairs) {
  const left=65, right=650, top=22, bottom=320;
  const x=v=>left+(v-170)/(240-170)*(right-left);
  const y=v=>bottom-(v-2500)/(6500-2500)*(bottom-top);
  let svg="";
  for (const tick of [3000,4000,5000,6000]) {
    svg+=`<line x1="${left}" y1="${y(tick)}" x2="${right}" y2="${y(tick)}" stroke="#e9f0ec"/><text x="${left-10}" y="${y(tick)+4}" text-anchor="end">${tick/1000}k</text>`;
  }
  for (const tick of [170,190,210,230]) {
    svg+=`<text x="${x(tick)}" y="${bottom+22}" text-anchor="middle">${tick}</text>`;
  }
  svg+=`<line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" stroke="#c9d9d4"/><text class="axis-title" x="${(left+right)/2}" y="371" text-anchor="middle">FLIPPER LENGTH (MM)</text><text class="axis-title" x="17" y="170" text-anchor="middle" transform="rotate(-90 17 170)">BODY MASS (G)</text>`;
  for (const r of pairs) {
    const title=escapeHTML(`${r.species} · ${r.island} · ${r.flipper_length_mm} mm · ${r.body_mass_g} g`);
    svg+=`<circle cx="${x(r.flipper_length_mm)}" cy="${y(r.body_mass_g)}" r="5" fill="${colors[r.species] || "#777"}"><title>${title}</title></circle>`;
  }
  if (!pairs.length) svg+=`<text x="350" y="175" text-anchor="middle">No complete pairs in this selection</text>`;
  byId("scatter").innerHTML=svg;
}

function render() {
  const selected=rows.filter(r=>(byId("island").value==="all" || r.island===byId("island").value) && (byId("species").value==="all" || r.species===byId("species").value));
  const pairs=selected.filter(r=>Number.isFinite(r.flipper_length_mm) && Number.isFinite(r.body_mass_g));
  const masses=selected.map(r=>r.body_mass_g).filter(Number.isFinite);
  const corr=pearson(pairs);
  label("total", selected.length.toLocaleString());
  label("species-count", new Set(selected.map(r=>r.species)).size);
  label("mass", masses.length ? Math.round(mean(masses)).toLocaleString() : "—");
  label("plot-n", `${pairs.length} COMPLETE PAIRS`);
  label("correlation", corr===null ? "—" : corr.toFixed(2));
  label("missing", selected.length-pairs.length);
  drawScatter(pairs);
  const counts=model.labels.map(name=>({name, count:selected.filter(r=>r.species===name).length}));
  const max=Math.max(1,...counts.map(c=>c.count));
  byId("bars").innerHTML=counts.map(c=>`<div class="bar-row"><span>${escapeHTML(c.name)}</span><div class="track"><div class="fill" style="width:${100*c.count/max}%;background:${colors[c.name]}"></div></div><b>${c.count}</b></div>`).join("");
}

label("accuracy", percent(model.accuracy));
label("model-accuracy", percent(model.accuracy));
label("baseline", percent(model.baseline));
label("model-summary", `${model.train} training and ${model.test} test observations after excluding ${model.excluded} incomplete rows. Four measurements; stratified 80/20 split.`);
byId("matrix").innerHTML=`<table><thead><tr><th scope="col">ACTUAL ↓ / PREDICTED →</th>${model.labels.map(l=>`<th scope="col">${escapeHTML(l)}</th>`).join("")}</tr></thead><tbody>${model.labels.map(a=>`<tr><th scope="row">${escapeHTML(a)}</th>${model.labels.map(b=>`<td class="${a===b?"diagonal":""}">${model.matrix[a][b]}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
render();

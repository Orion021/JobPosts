const csvPath = "./TN_Central_PSU_MCA_Job_Openings_Dec2026-v2.csv";
const jobsEl = document.querySelector("#jobs");
let jobs = [];
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function portalURL(value) {
  const url = (value || "").trim();
  if (!url) return "#";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function parseCSV(text) {
  const rows = []; let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}
function dateLabel(value) {
  if (!value) return "Not listed";
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.valueOf()) ? value : d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
}
function render() {
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const status = document.querySelector("#status").value, sector = document.querySelector("#sector").value;
  const visible = jobs.filter(j => (!status || j.status === status) && (!sector || j.sector === sector) && (!query || Object.values(j).join(" ").toLowerCase().includes(query)));
  document.querySelector("#result-label").textContent = `${visible.length} ${visible.length === 1 ? "opportunity" : "opportunities"}`;
  if (!visible.length) { jobsEl.innerHTML = '<div class="empty">No matching roles. Try changing your search or filters.</div>'; return; }
  jobsEl.innerHTML = visible.map(j => `<article class="job">
    <div class="job-top"><div><p class="org">${esc(j.org)} · ${esc(j.sector)}</p><h2>${esc(j.post)}</h2></div><span class="badge ${j.status === "Opening Soon" ? "soon" : ""}">${esc(j.status)}</span></div>
    <div class="details"><span><b class="detail-label">Vacancies</b> ${esc(j.vacancies)}</span><span><b class="detail-label">Type</b> ${esc(j.type)}</span><span><b class="detail-label">Deadline</b> ${esc(dateLabel(j.deadline))}</span></div>
    <div class="job-body"><div><h3>Eligibility &amp; age</h3><p>${esc(j.eligibility)}</p></div><div><h3>Selection process</h3><p>${esc(j.selection)}</p></div></div>
    <div class="job-bottom"><span class="deadline"><strong>Pay scale</strong> · <span class="pay">${esc(j.pay)}</span></span><a class="apply" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">Official portal ↗</a></div>
  </article>`).join("");
}
async function init() {
  try {
    const response = await fetch(csvPath);
    if (!response.ok) throw new Error(`Could not load CSV (${response.status})`);
    const rows = parseCSV(await response.text());
    const headerIndex = rows.findIndex(r => r[0]?.trim() === "S.No");
    if (headerIndex < 0) throw new Error("Could not find the job table in the CSV.");
    jobs = rows.slice(headerIndex + 1).filter(r => /^\d+$/.test((r[0] || "").trim())).map(r => ({
    status:r[1],sector:r[2],org:r[3],post:r[4],vacancies:r[5],type:r[6],eligibility:r[7],selection:r[8],pay:r[9],deadline:r[10],url:portalURL(r[11])
    }));
    document.querySelector("#job-count").textContent = jobs.length;
    const vacancies = jobs.reduce((sum,j) => sum + (parseInt(j.vacancies.replace(/,/g,""),10) || 0),0);
    document.querySelector("#vacancy-count").textContent = vacancies.toLocaleString("en-IN");
    for (const [id,key] of [["status","status"],["sector","sector"]]) {
      const select = document.getElementById(id);
      [...new Set(jobs.map(j => j[key]).filter(Boolean))].forEach(value => select.add(new Option(value,value)));
    }
    document.querySelector("#search").addEventListener("input",render);
    document.querySelector("#status").addEventListener("change",render);
    document.querySelector("#sector").addEventListener("change",render);
    render();
  } catch (error) {
    jobsEl.innerHTML = `<div class="error">${esc(error.message)}<br><br>Open this page through a local web server so the browser can read the CSV.</div>`;
  }
}
init();

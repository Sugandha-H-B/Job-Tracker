const app = document.getElementById("app");

/* ------------------ UTILITIES ------------------ */

function getPreferences() {
  return JSON.parse(localStorage.getItem("jobTrackerPreferences"));
}

function clearPreferences() {
  localStorage.removeItem("jobTrackerPreferences");
  render();
}

function getSaved() {
  return JSON.parse(localStorage.getItem("savedJobs") || "[]");
}

function saveJob(id) {
  const saved = getSaved();
  if (!saved.includes(id)) {
    saved.push(id);
    localStorage.setItem("savedJobs", JSON.stringify(saved));
  }
}

function formatDays(days) {
  if (days === 0) return "Today";
  if (days === 1) return "1 day ago";
  return days + " days ago";
}

function extractSalaryNumber(range) {
  const match = range.match(/\d+/);
  return match ? parseInt(match[0]) : 0;
}

/* ------------------ MATCH ENGINE ------------------ */

function calculateMatchScore(job, prefs) {
  if (!prefs) return 0;

  let score = 0;

  const roleKeywords = prefs.roleKeywords
    ?.toLowerCase()
    .split(",")
    .map(k => k.trim())
    .filter(Boolean) || [];

  const userSkills = prefs.skills
    ?.toLowerCase()
    .split(",")
    .map(s => s.trim())
    .filter(Boolean) || [];

  const jobTitle = job.title.toLowerCase();
  const jobDesc = job.description.toLowerCase();

  if (roleKeywords.some(k => jobTitle.includes(k))) score += 25;
  if (roleKeywords.some(k => jobDesc.includes(k))) score += 15;
  if (prefs.preferredLocations?.includes(job.location)) score += 15;
  if (prefs.preferredMode?.includes(job.mode)) score += 10;
  if (prefs.experienceLevel === job.experience) score += 10;
  if (job.skills.some(skill => userSkills.includes(skill.toLowerCase()))) score += 15;
  if (job.postedDaysAgo <= 2) score += 5;
  if (job.source === "LinkedIn") score += 5;

  return Math.min(score, 100);
}

/* ------------------ JOB RENDER ------------------ */

function renderJobs(list, prefs) {
  if (list.length === 0) {
    return `<p class="empty-state">No roles match your criteria. Adjust filters or lower threshold.</p>`;
  }

  return list.map(job => {
    const score = calculateMatchScore(job, prefs);

    let badgeClass = "badge-grey";
    if (score >= 80) badgeClass = "badge-green";
    else if (score >= 60) badgeClass = "badge-amber";
    else if (score >= 40) badgeClass = "badge-neutral";

    return `
      <div class="job-card">
        <div class="job-header">
          <h3>${job.title}</h3>
          ${prefs ? `<span class="match-badge ${badgeClass}">${score}</span>` : ""}
        </div>
        <p>${job.company}</p>
        <p>${job.location} • ${job.mode}</p>
        <p>${job.experience}</p>
        <p>${job.salaryRange}</p>
        <div class="meta">
          <span>${job.source}</span>
          <span>${formatDays(job.postedDaysAgo)}</span>
        </div>
        <div class="actions">
          <button onclick="viewJob(${job.id})">View</button>
          <button onclick="saveJob(${job.id})">Save</button>
          <button onclick="window.open('${job.applyUrl}','_blank')">Apply</button>
        </div>
      </div>
    `;
  }).join("");
}

function viewJob(id) {
  const job = jobs.find(j => j.id === id);
  alert(`${job.title} – ${job.company}

Skills: ${job.skills.join(", ")}

${job.description}`);
}

/* ------------------ SETTINGS ------------------ */

function savePreferences() {
  const prefs = {
    roleKeywords: document.getElementById("roleKeywords").value,
    preferredLocations: Array.from(
      document.getElementById("preferredLocations").selectedOptions
    ).map(o => o.value),
    preferredMode: Array.from(
      document.querySelectorAll("input[name='mode']:checked")
    ).map(c => c.value),
    experienceLevel: document.getElementById("experienceLevel").value,
    skills: document.getElementById("skills").value,
    minMatchScore: Number(document.getElementById("minMatchScore").value)
  };

  localStorage.setItem("jobTrackerPreferences", JSON.stringify(prefs));

  alert("Preferences Saved");
}

/* ------------------ ROUTER ------------------ */

function render() {
  const route = location.hash.replace("#","") || "/dashboard";
  const prefs = getPreferences();

  /* DASHBOARD */

  if (route === "/dashboard") {

    let filtered = [...jobs];

    app.innerHTML = `
      <h1>Dashboard</h1>
      ${!prefs ? `<div class="banner">Set your preferences to activate intelligent matching.</div>` : ""}

      <div class="filter-bar">
        <input id="searchInput" placeholder="Search title or company">
        <select id="modeFilter">
          <option value="">Mode</option>
          <option>Remote</option>
          <option>Hybrid</option>
          <option>Onsite</option>
        </select>
        <select id="experienceFilter">
          <option value="">Experience</option>
          <option>Fresher</option>
          <option>0-1</option>
          <option>1-3</option>
          <option>3-5</option>
        </select>
        <select id="sortFilter">
          <option value="latest">Latest</option>
          <option value="match">Match Score</option>
          <option value="salary">Salary</option>
        </select>
        <label>
          <input type="checkbox" id="thresholdToggle">
          Show only matches above threshold
        </label>
      </div>

      <div id="jobContainer" class="job-grid">
        ${renderJobs(filtered, prefs)}
      </div>
    `;

    const search = document.getElementById("searchInput");
    const mode = document.getElementById("modeFilter");
    const experience = document.getElementById("experienceFilter");
    const sort = document.getElementById("sortFilter");
    const toggle = document.getElementById("thresholdToggle");

    function applyFilters() {
      let list = [...jobs];

      if (search.value) {
        const k = search.value.toLowerCase();
        list = list.filter(j =>
          j.title.toLowerCase().includes(k) ||
          j.company.toLowerCase().includes(k)
        );
      }

      if (mode.value) list = list.filter(j => j.mode === mode.value);
      if (experience.value) list = list.filter(j => j.experience === experience.value);

      if (prefs && toggle.checked) {
        list = list.filter(j =>
          calculateMatchScore(j, prefs) >= prefs.minMatchScore
        );
      }

      if (sort.value === "latest") {
        list.sort((a,b) => a.postedDaysAgo - b.postedDaysAgo);
      }

      if (sort.value === "match") {
        list.sort((a,b) =>
          calculateMatchScore(b,prefs) - calculateMatchScore(a,prefs)
        );
      }

      if (sort.value === "salary") {
        list.sort((a,b) =>
          extractSalaryNumber(b.salaryRange) -
          extractSalaryNumber(a.salaryRange)
        );
      }

      document.getElementById("jobContainer").innerHTML =
        renderJobs(list, prefs);
    }

    search.oninput = applyFilters;
    mode.onchange = applyFilters;
    experience.onchange = applyFilters;
    sort.onchange = applyFilters;
    toggle.onchange = applyFilters;
  }

  /* SETTINGS */

  if (route === "/settings") {

    const p = prefs || {};

    app.innerHTML = `
      <h1>Settings</h1>

      <input id="roleKeywords" placeholder="Role keywords" value="${p.roleKeywords || ""}">
      <input id="skills" placeholder="Skills" value="${p.skills || ""}">
      <select id="experienceLevel">
        <option ${p.experienceLevel==="Fresher"?"selected":""}>Fresher</option>
        <option ${p.experienceLevel==="0-1"?"selected":""}>0-1</option>
        <option ${p.experienceLevel==="1-3"?"selected":""}>1-3</option>
        <option ${p.experienceLevel==="3-5"?"selected":""}>3-5</option>
      </select>

      <input type="range" id="minMatchScore" min="0" max="100"
        value="${p.minMatchScore || 40}">

      <button onclick="savePreferences()">Save Preferences</button>
      <button onclick="clearPreferences()">Clear Preferences</button>
    `;
  }

  if (route === "/saved") {
    const saved = jobs.filter(j => getSaved().includes(j.id));
    app.innerHTML = `
      <h1>Saved</h1>
      ${saved.length===0
        ? `<p class="empty-state">You have not saved any jobs yet.</p>`
        : renderJobs(saved, prefs)}
    `;
  }

  if (route === "/digest") {
    app.innerHTML = `<h1>Digest</h1><p class="empty-state">Digest coming soon.</p>`;
  }

  if (route === "/proof") {
    app.innerHTML = `<h1>Proof</h1><p class="empty-state">Artifact collection placeholder.</p>`;
  }
}

window.addEventListener("hashchange", render);
window.addEventListener("load", render);

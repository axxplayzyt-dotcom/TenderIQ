/* ═══════════════════════════════════════════════════════════════════════════
   AI Tender Evaluation Platform — Frontend Logic
   ═══════════════════════════════════════════════════════════════════════════ */

const API_BASE = window.location.origin;
let evaluationResults = [];

// ─── DOM refs ───────────────────────────────────────────────────────────────
const dropzone       = document.getElementById("dropzone");
const fileInput      = document.getElementById("fileInput");
const uploadStatus   = document.getElementById("uploadStatus");
const loader         = document.getElementById("loader");
const resultsSection = document.getElementById("resultsSection");
const resultsBody    = document.getElementById("resultsBody");
const statsBar       = document.getElementById("statsBar");
const chartSection   = document.getElementById("chartSection");
const compareSection = document.getElementById("compareSection");
const bidderA        = document.getElementById("bidderA");
const bidderB        = document.getElementById("bidderB");
const compareBtn     = document.getElementById("compareBtn");
const explanationBox = document.getElementById("explanationBox");
const loadSampleBtn  = document.getElementById("loadSampleBtn");

// ─── Drag & Drop ────────────────────────────────────────────────────────────
["dragenter", "dragover"].forEach(evt =>
    dropzone.addEventListener(evt, e => { e.preventDefault(); dropzone.classList.add("drag-over"); })
);
["dragleave", "drop"].forEach(evt =>
    dropzone.addEventListener(evt, e => { e.preventDefault(); dropzone.classList.remove("drag-over"); })
);

dropzone.addEventListener("drop", e => {
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
});

fileInput.addEventListener("change", () => {
    if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

// ─── File Handler ───────────────────────────────────────────────────────────
async function handleFile(file) {
    uploadStatus.textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    showLoader(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
        const res = await fetch(`${API_BASE}/upload`, { method: "POST", body: formData });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || "Upload failed");
        }
        const data = await res.json();
        evaluationResults = data.results;
        renderResults(data.results);
        uploadStatus.textContent = `✅ Evaluated ${data.count} bid(s) successfully`;
    } catch (err) {
        uploadStatus.textContent = `❌ Error: ${err.message}`;
        showLoader(false);
    }
}

// ─── Load Sample Dataset ────────────────────────────────────────────────────
loadSampleBtn.addEventListener("click", async () => {
    uploadStatus.textContent = "Loading sample dataset…";
    showLoader(true);
    try {
        // Fetch the dataset.json from the server (we'll serve it through our upload pipeline)
        const dsRes = await fetch(`${API_BASE}/static/sample_bids.json`);
        if (!dsRes.ok) {
            // Fallback: try to upload the dataset file
            throw new Error("Sample not found. Please upload a file manually.");
        }
        const blob = await dsRes.blob();
        const file = new File([blob], "sample_bids.json", { type: "application/json" });
        await handleFile(file);
    } catch (err) {
        // Generate inline sample data as fallback
        const sampleBids = generateSampleBids();
        const blob = new Blob([JSON.stringify(sampleBids)], { type: "application/json" });
        const file = new File([blob], "sample_bids.json", { type: "application/json" });
        await handleFile(file);
    }
});

function generateSampleBids() {
    const companies = [
        "SteelPath Infrastructure", "JetStream Engineering", "Xenith Technologies",
        "Evergreen Solutions Inc.", "TechVista Solutions Pvt. Ltd.", "RapidCore Engineering",
        "BrightEdge Solutions", "CoreAxis Engineering", "Horizon Builders Pvt. Ltd.",
        "Apex Engineering Ltd."
    ];
    const sectors = ["Infrastructure", "Construction", "IT & Software", "Energy & Power", "Transportation"];
    const bids = [];
    for (let i = 0; i < 10; i++) {
        const estVal = Math.round(5000 + Math.random() * 95000);
        const dev = Math.round((Math.random() * 30 - 10) * 100) / 100;
        bids.push({
            Bid_ID: `DEMO-${String(i + 1).padStart(3, "0")}`,
            Bidder_Company: companies[i],
            Sector: sectors[i % sectors.length],
            Estimated_Value_Lakhs: estVal,
            Bid_Amount_Lakhs: Math.round(estVal * (1 + dev / 100)),
            Bid_Deviation_Percent: dev,
            EMD_Amount_Lakhs: Math.round(estVal * 0.015),
            Project_Duration_Months: [6, 9, 12, 18, 24, 36][Math.floor(Math.random() * 6)],
            Years_of_Experience: Math.floor(5 + Math.random() * 25),
            Past_Projects_Count: Math.floor(3 + Math.random() * 40),
            Certifications: ["ISO 9001:2015", "ISO 14001:2015"].slice(0, 1 + Math.floor(Math.random() * 2)),
            Technical_Score: Math.round((50 + Math.random() * 48) * 10) / 10,
            Financial_Score: Math.round((50 + Math.random() * 48) * 10) / 10,
            Composite_Score: 0,
            Bid_Type: "Open",
            Compliance_Status: "Fully Compliant",
        });
        bids[i].Composite_Score = Math.round((bids[i].Technical_Score * 0.6 + bids[i].Financial_Score * 0.4) * 10) / 10;
    }
    return bids;
}

// ─── Render Results ─────────────────────────────────────────────────────────
function renderResults(results) {
    showLoader(false);
    resultsSection.style.display = "block";
    chartSection.style.display   = "block";
    compareSection.style.display = "block";

    // Animate sections in
    [resultsSection, chartSection, compareSection].forEach((el, i) => {
        el.style.animation = "none";
        void el.offsetHeight; // reflow
        el.style.animation = `fadeInUp 0.5s ease-out ${i * 0.15}s both`;
    });

    renderStats(results);
    renderTable(results);
    renderChart(results);
    populateSelectors(results);
}

function renderStats(results) {
    const avg = field => (results.reduce((s, r) => s + (r[field] || 0), 0) / results.length).toFixed(1);
    const topScore = results.length ? results[0].total_score.toFixed(1) : "—";
    statsBar.innerHTML = `
        <div class="stat-card"><span class="stat-value">${results.length}</span><span class="stat-label">Total Bids</span></div>
        <div class="stat-card"><span class="stat-value">${topScore}</span><span class="stat-label">Top Score</span></div>
        <div class="stat-card"><span class="stat-value">${avg("price_score")}</span><span class="stat-label">Avg Price</span></div>
        <div class="stat-card"><span class="stat-value">${avg("experience_score")}</span><span class="stat-label">Avg Experience</span></div>
        <div class="stat-card"><span class="stat-value">${avg("total_score")}</span><span class="stat-label">Avg Total</span></div>
    `;
}

function scoreClass(val) {
    if (val >= 75) return "score-high";
    if (val >= 50) return "score-mid";
    return "score-low";
}

function rankBadge(rank) {
    if (rank === 1) return `<span class="rank-badge rank-1">#1</span>`;
    if (rank === 2) return `<span class="rank-badge rank-2">#2</span>`;
    if (rank === 3) return `<span class="rank-badge rank-3">#3</span>`;
    return `<span class="rank-badge rank-n">#${rank}</span>`;
}

function renderTable(results) {
    resultsBody.innerHTML = results.map(r => `
        <tr>
            <td>${rankBadge(r.rank)}</td>
            <td><strong>${r.Bidder_Company}</strong></td>
            <td class="score-cell ${scoreClass(r.price_score)}">${r.price_score}</td>
            <td class="score-cell ${scoreClass(r.experience_score)}">${r.experience_score}</td>
            <td class="score-cell ${scoreClass(r.reliability_score)}">${r.reliability_score}</td>
            <td class="score-cell ${scoreClass(r.timeline_score)}">${r.timeline_score}</td>
            <td class="score-cell ${scoreClass(r.total_score)}"><strong>${r.total_score}</strong></td>
        </tr>
    `).join("");
}

// ─── Chart ──────────────────────────────────────────────────────────────────
let chartInstance = null;

function renderChart(results) {
    const ctx = document.getElementById("rankChart").getContext("2d");
    if (chartInstance) chartInstance.destroy();

    const topN = results.slice(0, 20); // Show top 20

    chartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: topN.map(r => r.Bidder_Company),
            datasets: [
                { label: "Price",       data: topN.map(r => r.price_score),       backgroundColor: "rgba(0, 65, 106, 0.8)" },
                { label: "Experience",  data: topN.map(r => r.experience_score),  backgroundColor: "rgba(45, 104, 196, 0.8)" },
                { label: "Reliability", data: topN.map(r => r.reliability_score), backgroundColor: "rgba(16, 185, 129, 0.8)" },
                { label: "Timeline",    data: topN.map(r => r.timeline_score),    backgroundColor: "rgba(245, 158, 11, 0.8)" },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: "y",
            plugins: {
                legend: {
                    labels: { 
                        color: "#4A5568", 
                        font: { family: "Source Sans 3", size: 12, weight: 500 },
                        padding: 15
                    },
                },
                tooltip: {
                    backgroundColor: "rgba(26, 29, 41, 0.95)",
                    titleColor: "#FFFFFF",
                    bodyColor: "#E2E8F0",
                    borderColor: "rgba(0, 65, 106, 0.2)",
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 6,
                    titleFont: { family: "Manrope", size: 13, weight: 600 },
                    bodyFont: { family: "Source Sans 3", size: 12 },
                },
            },
            scales: {
                x: {
                    stacked: true,
                    max: 400,
                    grid: { color: "rgba(226, 232, 240, 0.5)" },
                    ticks: { color: "#718096", font: { family: "Source Sans 3", size: 11 } },
                },
                y: {
                    stacked: true,
                    grid: { display: false },
                    ticks: { color: "#1A1D29", font: { family: "Source Sans 3", size: 11, weight: 500 } },
                },
            },
        },
    });
}

// ─── Compare ────────────────────────────────────────────────────────────────
function populateSelectors(results) {
    const optionsHtml = results.map((r, i) =>
        `<option value="${i}">#${r.rank} — ${r.Bidder_Company} (${r.total_score})</option>`
    ).join("");
    bidderA.innerHTML = `<option value="">— Bidder A —</option>` + optionsHtml;
    bidderB.innerHTML = `<option value="">— Bidder B —</option>` + optionsHtml;
}

compareBtn.addEventListener("click", async () => {
    const idxA = bidderA.value;
    const idxB = bidderB.value;
    if (idxA === "" || idxB === "") {
        explanationBox.textContent = "Please select both bidders.";
        return;
    }
    if (idxA === idxB) {
        explanationBox.textContent = "Please select two different bidders.";
        return;
    }

    explanationBox.textContent = "Generating AI explanation…";

    try {
        const res = await fetch(`${API_BASE}/explain`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                bid_a: evaluationResults[idxA],
                bid_b: evaluationResults[idxB],
            }),
        });
        const data = await res.json();
        explanationBox.textContent = data.explanation;
    } catch (err) {
        explanationBox.textContent = `Error: ${err.message}`;
    }
});

// ─── Helpers ────────────────────────────────────────────────────────────────
function showLoader(show) {
    loader.style.display = show ? "block" : "none";
}

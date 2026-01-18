const API = "http://localhost:3000";

let rowNumber = 1;
let cursor = null;
let hasMore = true;
let isLoading = false;

let observer;

/* ---------- JSON UPLOAD ---------- */
async function uploadJSON() {
  try {
    const input = document.getElementById("jsonInput").value;
    const data = JSON.parse(input);

    const res = await fetch(`${API}/bulk-upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    document.getElementById("status").innerText =
      `Uploaded ${result.count} records (bulk_id: ${result.bulk_id})`;
  } catch {
    document.getElementById("status").innerText =
      "Invalid JSON or server error";
  }
}

/* ---------- CSV UPLOAD ---------- */
async function uploadCSV() {
  const fileInput = document.getElementById("csvFile");
  if (!fileInput.files.length) return;

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);

  const res = await fetch(`${API}/bulk-upload/csv`, {
    method: "POST",
    body: formData,
  });

  const result = await res.json();
  document.getElementById("status").innerText =
    `Uploaded ${result.count} records (bulk_id: ${result.bulk_id})`;
}

/* ---------- OBSERVE LAST ROW ---------- */
function observeLastRow() {
  const rows = document.querySelectorAll("#recordsTable tbody tr");
  if (!rows.length) return;

  const lastRow = rows[rows.length - 1];

  observer.disconnect();
  observer.observe(lastRow);
}

/* ---------- INFINITE SCROLL ---------- */
async function loadNextPage() {
  if (!hasMore || isLoading) return;

  isLoading = true;
  document.getElementById("loading").style.display = "block";

  let url = `${API}/records?limit=10`;
  if (cursor) url += `&cursor=${cursor}`;

  try {
    const res = await fetch(url);
    const result = await res.json();

    const tbody = document.querySelector("#recordsTable tbody");

    result.data.forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${rowNumber++}</td>
        <td>${r.payload.title || "-"}</td>
        <td>${r.payload.desc || "-"}</td>
        <td>${r.payload.price || "-"}</td>
        <td>${r.payload.category || "-"}</td>
        <td>${r.payload.sub_category || "-"}</td>
      `;
      tbody.appendChild(tr);
    });

    cursor = result.next_cursor;
    hasMore = result.has_more;

    observeLastRow(); // 🔥 CRITICAL LINE

    if (!hasMore) {
      document.getElementById("end").style.display = "block";
    }
  } finally {
    isLoading = false;
    document.getElementById("loading").style.display = "none";
  }
}

/* ---------- INIT ---------- */
document.addEventListener("DOMContentLoaded", () => {
  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !isLoading && hasMore) {
        loadNextPage();
      }
    },
    {
      root: null,
      rootMargin: "400px", // preload early → smooth
      threshold: 0.1,
    }
  );

  loadNextPage(); // initial load
});

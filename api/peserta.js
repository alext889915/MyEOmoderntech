// Vercel serverless function.
// Reads the published "Web" tab of the Google Sheet (as CSV), groups it per date
// and returns JSON for index.html. The sheet link stays in the SHEET_CSV_URL
// environment variable, so it never appears in the page source.

function parseCsv(text) {
  var rows = [];
  var row = [];
  var field = "";
  var quoted = false;
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { quoted = false; }
      } else { field += c; }
    } else if (c === '"') { quoted = true; }
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") { field += c; }
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function key(s) { return String(s || "").trim().toLowerCase(); }
function byName(a, b) { return a.name.localeCompare(b.name, "id"); }

function build(csv) {
  var rows = parseCsv(csv);
  var head = rows.shift().map(key);
  var col = function (name) { return head.indexOf(name); };
  var idx = { date: col("tanggal"), name: col("nama"), here: col("hadir"), ke: col("ke"), parent: col("induk"), label: col("label"), status: col("status"), table: col("meja"), ready: col("siap") };
  if (idx.date < 0 || idx.name < 0) throw new Error("Kolom tanggal atau nama tidak ditemukan di tab Web");

  var byDay = {};
  rows.forEach(function (r) {
    var date = (r[idx.date] || "").trim();
    var name = (r[idx.name] || "").trim();
    if (!date || !name) return;
    var ke = parseInt(r[idx.ke], 10) || 0;
    var here = key(r[idx.here]) === "ya";
    var status = (r[idx.status] || "").trim();
    var table = idx.table >= 0 ? (r[idx.table] || "").trim() : "";
    var ready = idx.ready >= 0 && key(r[idx.ready]) === "ya";
    var day = byDay[date] || (byDay[date] = {});
    var k = key(name);
    var e = day[k];
    if (!e) {
      day[k] = { name: name, ke: ke, here: here, parent: (r[idx.parent] || "").trim(), label: (r[idx.label] || "").trim(), status: status, table: table, ready: ready };
    } else {
      // The same name written on two lines (member line plus a separate KE line): merge into one entry.
      e.ke += ke;
      e.here = e.here || here;
      e.parent = e.parent || (r[idx.parent] || "").trim();
      e.label = e.label || (r[idx.label] || "").trim();
      e.table = e.table || table;
      e.ready = e.ready || ready;
      if (status && status !== "Masuk kuota") e.status = status;
    }
  });

  var days = Object.keys(byDay).sort().map(function (date) {
    var entries = Object.keys(byDay[date]).map(function (k) {
      var e = byDay[date][k];
      return { name: e.name, ke: e.ke, keOnly: !e.here, parent: e.parent, label: e.label, status: e.status === "Masuk kuota" ? "" : e.status, table: e.table, ready: e.ready };
    });
    var tops = entries.filter(function (e) { return !e.parent; });
    var kids = entries.filter(function (e) { return e.parent; });
    // A KE written under a name that is not on this date gets a plain group label ("KE dari Sherley").
    kids.forEach(function (k) {
      if (!tops.some(function (t) { return key(t.name) === key(k.parent); })) {
        tops.push({ name: k.parent, ke: 0, keOnly: false, parent: "", label: "", status: "", table: "", ready: false, headerOnly: true });
      }
    });
    var total = 0;
    entries.forEach(function (e) { total += (e.keOnly ? 0 : 1) + e.ke; });
    var groups = tops.sort(byName).map(function (t) {
      var mine = kids.filter(function (k) { return key(k.parent) === key(t.name); }).sort(byName);
      // One tick per rombongan: any member of the group (head or KE) marks the whole group as ready.
      var ready = t.ready || mine.some(function (k) { return k.ready; });
      return { head: t, kids: mine, ready: ready };
    });
    return { date: date, total: total, groups: groups };
  });
  return { updated: new Date().toISOString(), days: days };
}

module.exports = async function handler(req, res) {
  var url = process.env.SHEET_CSV_URL;
  if (!url) {
    res.status(500).json({ error: "SHEET_CSV_URL belum diisi di pengaturan Vercel." });
    return;
  }
  try {
    var r = await fetch(url, { redirect: "follow" });
    if (!r.ok) throw new Error("Google Sheet menjawab " + r.status);
    var data = build(await r.text());
    // Vercel keeps the answer for 60 seconds, so a burst of visitors makes one request to Google.
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=600");
    res.status(200).json(data);
  } catch (e) {
    res.status(502).json({ error: "Daftar belum bisa diambil dari Google Sheet." });
  }
};

module.exports.build = build;

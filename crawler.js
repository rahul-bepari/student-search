const fs = require("fs");

const SITEMAP = "https://nextinternbd.com/sitemap.xml";

async function crawl() {
  const res = await fetch(SITEMAP, {
    headers: { "User-Agent": "StudentSearchBot/0.1 (student project)" },
  });

  if (!res.ok) {
    console.log("Failed:", res.status);
    return;
  }

  const xml = await res.text();
  const links = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());

  fs.writeFileSync("links.json", JSON.stringify(links, null, 2));
  console.log("Saved", links.length, "links");
  console.log(links.slice(0, 10));
}

crawl().catch((err) => console.log("Error:", err.message));
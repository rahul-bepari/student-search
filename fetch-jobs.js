const fs = require("fs");


const APPNAME = process.env.RELIEFWEB_APPNAME;
if (!APPNAME) {
  console.log("Set RELIEFWEB_APPNAME first");
  process.exit(1);
}


async function main() {
  const res = await fetch(
    "https://api.reliefweb.int/v2/jobs?appname=" + encodeURIComponent(APPNAME),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        limit: 100,
        filter: { field: "country.iso3", value: "bgd" },
        fields: { include: ["title", "url", "source.name", "date.closing"] },
        sort: ["date.created:desc"],
      }),
    }
  );

  if (!res.ok) return console.log("Failed:", res.status, await res.text());

  const { data } = await res.json();
  const posts = data
    .map(({ fields: f }) => ({
      title: f.title,
      org: f.source?.[0]?.name || "Unknown",
      deadline: f.date?.closing?.slice(0, 10) || "",
      url: f.url,
    }))
    .filter((p) => p.deadline);

  if (!posts.length) return console.log("No jobs found; posts.json not changed");

  fs.writeFileSync("posts.json", JSON.stringify(posts, null, 2));
  console.log("Saved", posts.length, "real jobs");
}

main().catch((err) => console.log("Error:", err.message));
const links = require("./links.json");

const groups = {};
for (const link of links) {
  const section = new URL(link).pathname.split("/")[1] || "home";
  groups[section] = groups[section] || [];
  groups[section].push(link);
}

for (const [section, list] of Object.entries(groups)) {
  console.log(`\n${section}: ${list.length}`);
  console.log(list.slice(0, 2).join("\n"));
}
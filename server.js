const http = require("http");
const fs = require("fs");
const search = require("./search");

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");

    if (url.pathname === "/search") {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(JSON.stringify(search(url.searchParams.get("q") || "")));
    }

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(fs.readFileSync("index.html"));
  })
  .listen(3001, () => console.log("Open http://localhost:3001"));
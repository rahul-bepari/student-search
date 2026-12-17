const search = require("../search");

module.exports = (req, res) => {
  res.status(200).json(search(String(req.query.q || "")));
};
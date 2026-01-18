const csv = require("csv-parser");
const fs = require("fs");

module.exports = (req, res, next) => {
  const results = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", data => results.push(data))
    .on("end", () => {
      req.parsedCSV = results;
      next();
    });
};

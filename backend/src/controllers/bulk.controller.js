const Record = require("../models/Record");
const { v4: uuidv4 } = require("uuid");

exports.bulkJSON = async (req, res) => {
  const bulk_id = uuidv4();
  const data = req.body;

  const docs = data.map(item => ({
    bulk_id,
    payload: item
  }));

  await Record.insertMany(docs);

  res.json({
    message: "Bulk upload successful",
    bulk_id,
    count: docs.length
  });
};

exports.bulkCSV = async (req, res) => {
  const bulk_id = uuidv4();
  const rows = req.parsedCSV;

  const docs = rows.map(row => ({
    bulk_id,
    payload: row
  }));

  await Record.insertMany(docs);

  res.json({
    message: "CSV upload successful",
    bulk_id,
    count: docs.length
  });
};

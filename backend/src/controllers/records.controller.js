const Record = require("../models/Record");
const mongoose = require("mongoose");

exports.fetch = async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const cursor = req.query.cursor;

  const query = cursor
    ? { _id: { $gt: new mongoose.Types.ObjectId(cursor) } }
    : {};

  const docs = await Record.find(query)
    .sort({ _id: 1 })
    .limit(limit + 1);

  let hasMore = false;
  let nextCursor = null;

  if (docs.length > limit) {
    hasMore = true;
    docs.pop();
    nextCursor = docs[docs.length - 1]._id;
  }

  res.json({
    data: docs,
    next_cursor: nextCursor,
    has_more: hasMore
  });
};

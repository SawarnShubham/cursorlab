const pool = require("../db");
const cursorUtil = require("../utils/cursor");

exports.fetch = async (limit, cursor) => {
  const params = [];
  let whereClause = "";

  if (cursor) {
    const decoded = cursorUtil.decode(cursor);
    params.push(decoded.created_at, decoded.id);

    whereClause = `
      WHERE (created_at, id) > ($1, $2)
    `;
  }

  params.push(limit + 1);

  const query = `
    SELECT id, bulk_id, payload, created_at
    FROM records
    ${whereClause}
    ORDER BY created_at ASC, id ASC
    LIMIT $${params.length}
  `;

  const { rows } = await pool.query(query, params);

  let nextCursor = null;
  let hasMore = false;

  if (rows.length > limit) {
    hasMore = true;

    // remove extra row
    rows.pop();

    // cursor MUST come from last returned row
    const lastVisibleRow = rows[rows.length - 1];
    nextCursor = cursorUtil.encode(lastVisibleRow);
  }

  return {
    data: rows,
    next_cursor: nextCursor,
    has_more: hasMore,
  };
};

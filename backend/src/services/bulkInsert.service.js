const pool = require("../db");

const BATCH_SIZE = 500;

exports.insert = async (records, bulkId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (let i = 0; i < records.length; i += BATCH_SIZE) {
      const batch = records.slice(i, i + BATCH_SIZE);

      const values = [];
      const placeholders = batch
        .map((record, idx) => {
          const baseIndex = idx * 2;
          values.push(bulkId, record);
          return `($${baseIndex + 1}, $${baseIndex + 2})`;
        })
        .join(",");

      const query = `
        INSERT INTO records (bulk_id, payload)
        VALUES ${placeholders}
      `;

      await client.query(query, values);
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

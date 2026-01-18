const express = require("express");
const cors = require("cors");

require("./db/mongo");

const app = express();
app.use(cors());
app.use(express.json());

app.use(require("./routes/bulkUpload"));
app.use(require("./routes/records"));

module.exports = app;

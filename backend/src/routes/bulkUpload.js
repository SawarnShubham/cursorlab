const express = require("express");
const multer = require("multer");
const csvParser = require("../utils/csvParser");
const controller = require("../controllers/bulk.controller");

const upload = multer({ dest: "uploads/" });
const router = express.Router();

router.post("/bulk-upload", controller.bulkJSON);
router.post(
  "/bulk-upload/csv",
  upload.single("file"),
  csvParser,
  controller.bulkCSV
);

module.exports = router;

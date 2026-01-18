const express = require("express");
const controller = require("../controllers/records.controller");

const router = express.Router();

router.get("/records", controller.fetch);

module.exports = router;

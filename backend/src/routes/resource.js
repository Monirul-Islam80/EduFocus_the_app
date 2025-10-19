const express = require("express");
const router = express.Router();
const { getAllUserResources } = require("../controllers/resourceController");
router.get("/all", getAllUserResources);
module.exports = router;

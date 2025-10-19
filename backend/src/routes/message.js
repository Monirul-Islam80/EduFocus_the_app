const express = require("express");
const {
  sendMessage,
  allMessages,
  sendFile,
} = require("../controllers/messageController.JS");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({ storage });

const router = express.Router();
console.log("Message route");

router.post("/", sendMessage);
router.get("/:chatId", allMessages);
router.post("/file", upload.single("file"), sendFile);
module.exports = router;

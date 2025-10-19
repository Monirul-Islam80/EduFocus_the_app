const express = require("express");
const {
  allUsers,
  createDirectChat,
  fetchChats,
  removeFromGroup,
  addToGroup,
  createGroup,
  updateGroupInfo,
  fetchChatList,
  leaveGroup,
} = require("../controllers/chatController");

const router = express.Router();
console.log("Chat routes initialized");

router.get("/", allUsers);
router.post("/", createDirectChat);
router.get("/fetch", fetchChats);
router.get("/chatList", fetchChatList);
router.post("/group", (req, res) => createGroup(req, res));
router.put("/group/updateinfo", (req, res) => updateGroupInfo(req, res));
router.put("/group/addmember", (req, res) => addToGroup(req, res));
router.put("/group/removemember", (req, res) => removeFromGroup(req, res));
router.put("/group/leave", (req, res) => leaveGroup(req, res));
module.exports = router;

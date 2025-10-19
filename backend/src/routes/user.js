const express = require("express");
const {
  getProfile,
  createTodo,
  getTodo,
  saveExpoPushToken,
  completTodo,
  editTodo,
  deleteTodo,
} = require("../controllers/userController");
const router = express.Router();

router.get("/profile", getProfile);
router.get("/todos/:userId", getTodo);
router.post("/todos", createTodo);
router.put("/todos/complet/:id", completTodo);
router.put("/todos/edit/:id", editTodo);
router.delete("/todos/delete/:id", deleteTodo);
router.post("/save-token", saveExpoPushToken);

module.exports = router;

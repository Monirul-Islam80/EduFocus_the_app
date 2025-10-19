const express = require("express");

const {
  createAssignment,
  getAssignments,
  submitAssignment,
  getSubmissions,
  markSubmission,
  addComment,
  getAssignmentDetails,
  allowResubmission,
  deleteAssignment,
  searchAssignments,
} = require("../controllers/assignmentController.js");

const router = express.Router();

router.get("/:chatId", getAssignments);

router.post("/create", createAssignment);

router.post("/submit", submitAssignment);

router.get("/:id/submissions", getSubmissions);

router.put("/mark", markSubmission);

router.post("/:id/comment", addComment);

router.get("/details/:id", getAssignmentDetails);

router.put("/:id/allow-resubmission", allowResubmission);

router.delete("/:id", deleteAssignment);

module.exports = router;

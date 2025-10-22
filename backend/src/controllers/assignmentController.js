const prisma = require("../config/db");

exports.createAssignment = async (req, res) => {
  const {
    chatId,
    title,
    description,
    type,
    attachment,
    resourceLinks,
    deadline,
    allowResubmit,
  } = req.body;
  let chatIdint = parseInt(chatId);

  try {
    const assignment = await prisma.assignment.create({
      data: {
        chatId: chatIdint,
        title,
        description,
        type,
        attachment,
        resourceLinks,
        deadline: new Date(deadline),
        allowResubmit: allowResubmit || false,
        createdBy: req.user.id,
      },
    });

    const chatUsers = await prisma.chatUser.findMany({
      where: { chatId: chatIdint, active: true },
    });

    chatUsers.forEach(async (u) => {
      await prisma.todo.create({
        data: {
          assignmentId: assignment.id,
          title: `Assignment: ${title}`,
          description: description || null,
          priority: type || "assignment",
          selectedTime: new Date(deadline),
          status: "Pending",
          createdById: u.userId,
        },
      });
    });

    res.status(201).json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create assignment" });
  }
};

exports.getAssignments = async (req, res) => {
  const { chatId } = req.params;
  var x = parseInt(chatId);
  const userId = req.user.id;
  console.log(chatId, userId, "dfkjdkfj");

  try {
    const assignments = await prisma.assignment.findMany({
      where: { chatId: x },
      include: {
        submissions: {
          where: { userId },
          select: { id: true, status: true, marks: true },
        },
      },
      orderBy: { deadline: "asc" },
    });

    const formatted = assignments.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      type: a.type,
      attachment: a.attachment,
      resourceLinks: a.resourceLinks,
      deadline: a.deadline,
      allowResubmit: a.allowResubmit,
      status: a.submissions[0]?.status || "Pending",
      marks: a.submissions[0]?.marks ?? null,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch assignments" });
  }
};

exports.submitAssignment = async (req, res) => {
  console.log("====================================");
  console.log(req.body);
  console.log("====================================");
  const { assignmentId, fileUrl, fileType, text } = req.body;
  const userId = req.user.id;

  try {
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
    });
    if (!assignment)
      return res.status(404).json({ error: "Assignment not found" });

    const existing = await prisma.submission.findUnique({
      where: { assignmentId_userId: { assignmentId, userId } },
    });

    if (existing && !assignment.allowResubmit) {
      return res
        .status(403)
        .json({ error: "Resubmission not allowed for this assignment" });
    }

    const submission = await prisma.submission.upsert({
      where: { assignmentId_userId: { assignmentId, userId } },
      update: {
        fileUrl,
        fileType,
        text,
        status: "Submitted",
        submittedAt: new Date(),
      },
      create: {
        assignmentId,
        userId,
        fileUrl,
        fileType,
        text,
        status: "Submitted",
      },
    });

    await prisma.todo.updateMany({
      where: { assignmentId, createdById: userId },
      data: { status: "Submitted" },
    });

    res.json(submission);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit assignment" });
  }
};

exports.getAllSubmissions = async (req, res) => {
  const { id } = req.params;
  const assignmentId = parseInt(id);
  try {
    const submissions = await prisma.submission.findMany({
      where: {
        assignmentId,
      },
      include: {
        user: true,
        comments: { include: { user: true } },
      },
      orderBy: { submittedAt: "desc" },
    });

    res.json(submissions);
  } catch (err) {
    console.error("Error fetching submissions:", err);
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
};

exports.markSubmission = async (req, res) => {
  const { submissionId, marks, feedback } = req.body;

  try {
    const submission = await prisma.submission.update({
      where: { id: submissionId },
      data: { marks, feedback, status: "Graded", updatedAt: new Date() },
    });

    await prisma.todo.updateMany({
      where: {
        assignmentId: submission.assignmentId,
        userId: submission.userId,
      },
      data: { status: "Graded" },
    });

    res.json(submission);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark submission" });
  }
};

exports.getSubmissions = async (req, res) => {
  const { assignmentId } = req.params;
  console.log("================dfg====================");
  console.log(req.params);
  console.log("====================================");
  const userId = req.user.id;

  try {
    const submissions = await prisma.submission.findMany({
      where: {
        assignmentId,
        userId,
      },
      include: {
        user: true,
        comments: { include: { user: true } },
      },
      orderBy: { submittedAt: "desc" },
    });

    res.json(submissions);
  } catch (err) {
    console.error("Error fetching submissions:", err);
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
};

exports.markSubmission = async (req, res) => {
  const { submissionId, marks, feedback } = req.body;

  try {
    const submission = await prisma.submission.update({
      where: { id: submissionId },
      data: { marks, feedback, status: "Graded", updatedAt: new Date() },
    });

    await prisma.todo.updateMany({
      where: {
        assignmentId: submission.assignmentId,
        createdById: submission.userId,
      },
      data: { status: "Graded" },
    });

    res.json(submission);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark submission" });
  }
};

exports.addComment = async (req, res) => {
  const { content } = req.body;
  const userId = req.user.id;
  const submissionId = req.params.id;
  try {
    const comment = await prisma.comment.create({
      data: { submissionId, content, userId },
      include: { user: true },
    });

    res.json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add comment" });
  }
};

exports.getAssignmentDetails = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const assignment = await prisma.assignment.findUnique({
      where: { id: parseInt(id) },
      include: {
        submissions: { where: { userId } },
        comments: { include: { user: true } },
      },
    });

    if (!assignment)
      return res.status(404).json({ error: "Assignment not found" });

    res.json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get assignment details" });
  }
};

exports.allowResubmission = async (req, res) => {
  const { id } = req.params;

  try {
    const updated = await prisma.assignment.update({
      where: { id: parseInt(id) },
      data: { allowResubmit: true },
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to allow resubmission" });
  }
};

exports.deleteAssignment = async (req, res) => {
  const { id } = req.params;

  try {
    await prisma.comment.deleteMany({ where: { assignmentId: parseInt(id) } });
    await prisma.submission.deleteMany({
      where: { assignmentId: parseInt(id) },
    });
    await prisma.todo.deleteMany({ where: { assignmentId: parseInt(id) } });
    await prisma.assignment.delete({ where: { id: parseInt(id) } });

    res.json({ message: "Assignment deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete assignment" });
  }
};

exports.searchAssignments = async (req, res) => {
  const { chatId, status, studentName } = req.query;

  try {
    const assignments = await prisma.assignment.findMany({
      where: { chatId: parseInt(chatId) },
      include: {
        submissions: {
          include: { user: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const filtered = assignments.map((a) => {
      let submissions = a.submissions;
      if (status) submissions = submissions.filter((s) => s.status === status);
      if (studentName)
        submissions = submissions.filter((s) =>
          s.user.name.toLowerCase().includes(studentName.toLowerCase())
        );
      return { ...a, submissions };
    });

    res.json(filtered);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to search assignments" });
  }
};

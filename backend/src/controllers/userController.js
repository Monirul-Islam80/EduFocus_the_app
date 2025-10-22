const prisma = require("../config/db");
exports.getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user)
      return res.status(401).json({ error: "Invalid User. Login Required!!" });

    res.json({
      token: req.headers.authorization,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
exports.createTodo = async (req, res) => {
  try {
    const {
      title,
      description,
      priority,
      selectedTime,
      reminderId,
      repeat,
      completed,
      createdById,
    } = req.body;

    if (!title || !createdById) {
      return res
        .status(400)
        .json({ error: "Missing required fields: title or createdById" });
    }

    const todo = await prisma.todo.create({
      data: {
        title,
        description: description || null,
        priority: priority || "Medium",
        selectedTime: selectedTime ? new Date(selectedTime) : null,
        reminderId: reminderId || null,
        repeat: repeat || "none",
        completed: completed ?? false,
        createdById,
      },
    });

    return res.status(201).json(todo);
  } catch (err) {
    console.error("Error creating todo:", err);
    return res.status(500).json({ error: "Failed to create todo" });
  }
};
exports.completTodo = async (req, res) => {
  try {
    const todo = await prisma.todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ message: "Todo not found" });

    todo.completed = !todo.completed;
    await todo.save();
    res.json(todo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.editTodo = async (req, res) => {
  try {
    const { title, description } = req.body;
    const todo = await prisma.todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ message: "Todo not found" });

    if (title) todo.title = title;
    if (description) todo.description = description;

    await todo.save();
    res.json(todo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.deleteTodo = async (req, res) => {
  try {
    const todo = await prisma.todo.delete({
      where: {
        id: parseInt(req.params.id),
      },
    });
    if (!todo) return res.status(404).json({ message: "Todo not found" });
    console.log(todo);

    res.json({ message: "Todo deleted successfully" });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: error });
  }
};
exports.getTodo = async (req, res) => {
  try {
    const { userId } = req.params;

    const todos = await prisma.todo.findMany({
      where: {
        createdById: parseInt(userId),
      },
      include: {
        createdBy: true,
      },
      orderBy: {
        selectedTime: "asc",
      },
    });

    res.status(200).json(todos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch todos for this user" });
  }
};
exports.saveExpoPushToken = async (req, res) => {
  console.log("====================================");
  console.log("saveExpoPushToken called");
  console.log("====================================");
  try {
    const { userId, token } = req.body;
    if (!userId || !token)
      return res.status(400).json({ error: "userId and token required" });
    console.log("====================================");
    console.log("userId, token", userId, token);
    console.log("====================================");
    const existing = await prisma.pushToken.findUnique({ where: { token } });

    if (!existing) {
      await prisma.pushToken.create({
        data: {
          token,
          user: { connect: { id: userId } },
        },
      });
    }
    console.log("====================================");
    console.log("Token saved successfully", token);
    console.log("====================================");
    res.json({ success: true });
  } catch (err) {
    console.error("Error saving token:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

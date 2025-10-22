const { sendPushNotificationToUser } = require("../utils/pushNotification.js");
const multer = require("multer");
const prisma = require("../config/db");
exports.sendMessage = async (req, res) => {
  const { content, chatId } = req.body;
  const senderId = req.user.id;

  if (!content || !chatId) {
    console.log("Invalid data passed into request");
    return res.sendStatus(400);
  }

  const pattern = /#todo#([^#]+)(?:#([^#]+))?(?:#([^#]+))?(?:#([^#]+))?/i;
  const match = content.match(pattern);
  const requester = await prisma.chatUser.findUnique({
    where: {
      chatId_userId: { chatId: parseInt(chatId), userId: senderId },
    },
  });

  if (
    match &&
    requester &&
    (requester.role === "admin" || requester.role === "teacher")
  ) {
    const [, title, description, priority, deadline] = match.map((m) =>
      m?.trim()
    );

    const todoTitle = title || "Untitled";
    const todoDescription = description || null;
    const todoPriority = priority
      ? priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase()
      : "Medium";

    let selectedTime = null;
    if (deadline) {
      const parsedDate = new Date(deadline);
      if (!isNaN(parsedDate)) {
        selectedTime = parsedDate;
      } else if (deadline.toLowerCase().includes("tomorrow")) {
        selectedTime = new Date();
        selectedTime.setDate(selectedTime.getDate() + 1);
      }
    }

    try {
      const chatUsers = await prisma.chatUser.findMany({
        where: { chatId: parseInt(chatId) },
        include: { user: true },
      });

      for (const chatUser of chatUsers) {
        await prisma.todo.create({
          data: {
            title: todoTitle,
            description: todoDescription,
            priority: todoPriority,
            selectedTime,
            reminderId: null,
            repeat: "none",
            completed: false,
            createdById: chatUser.userId,
          },
        });
      }
    } catch (error) {
      console.error("Error creating todo:", error);
    }
  }

  try {
    const receivers = await prisma.chatModel.findUnique({
      where: { id: parseInt(chatId) },
      include: { users: true },
    });

    const message = await prisma.message.create({
      data: {
        content,
        senderId,
        chatModelId: parseInt(chatId),
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true, email: true } },
        chatModel: {
          include: {
            users: {
              include: {
                user: {
                  select: { id: true, name: true, email: true, avatar: true },
                },
              },
            },
          },
        },
      },
    });

    await prisma.chatModel.update({
      where: { id: parseInt(chatId) },
      data: { messages: { connect: { id: message.id } } },
    });

    await sendPushNotificationToUser(
      receivers.users.filter((user) => user.userId !== senderId),
      content,
      `You got a message from ${senderId}`
    );

    res.status(201).json(message);
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.sendFile = async (req, res) => {
  const senderId = req.user.id;
  const { chatId, content, fileUrl, fileType, fileName, fileSize } = req.body;
  console.log("====================================");
  console.log(req.body);
  console.log("====================================");
  if (!fileUrl || !chatId) return res.sendStatus(400);

  try {
    const message = await prisma.message.create({
      data: {
        content,
        senderId,
        chatModelId: parseInt(chatId),
        fileUrl,
        fileType,
        fileName,
        fileSize: parseInt(fileSize),
      },
      include: {
        sender: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        chatModel: {
          include: { users: { include: { user: true } } },
        },
      },
    });
    const requester = await prisma.chatUser.findUnique({
      where: {
        chatId_userId: {
          chatId: parseInt(chatId),
          userId: senderId,
        },
      },
    });

    const pattern = /#resource#([^#]+)#([^#]+)/i;
    const match = content?.match(pattern);
    console.log("====================================");
    console.log(match);
    console.log("====================================");
    if (
      match &&
      requester &&
      (requester.role === "admin" || requester.role === "teacher")
    ) {
      const folderPath = match[1].trim();
      const description = match[2].trim();

      const chatUsers = await prisma.chatUser.findMany({
        where: { chatId: parseInt(chatId) },
        include: { user: true },
      });

      const resource = await prisma.resource.create({
        data: {
          title: fileName || "Unnamed File",
          description: description || null,
          folderPath: folderPath,
          fileUrl,
          fileType,
          fileSize: parseInt(fileSize),
          createdById: senderId,
          chatId: parseInt(chatId),
        },
      });

      for (const chatUser of chatUsers) {
        await prisma.resourceAccess.create({
          data: {
            userId: chatUser.userId,
            resourceId: resource.id,
          },
        });
      }

      console.log();
    }

    res.status(201).json(message);
  } catch (error) {
    console.error("Error sending file or saving resource:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.allMessages = async (req, res) => {
  const { chatId } = req.params;
  try {
    const messages = await prisma.message.findMany({
      where: { chatModelId: parseInt(chatId) },
      include: {
        sender: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });
    res.status(200).json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
// model Message {
//   id          Int        @id @default(autoincrement())
//   content     String
//   sender      User       @relation(fields: [senderId], references: [id])
//   senderId    Int
//   chatModel   ChatModel? @relation(fields: [chatModelId], references: [id])
//   chatModelId Int?
//   createdAt   DateTime   @default(now())
//   updatedAt   DateTime   @updatedAt
// }

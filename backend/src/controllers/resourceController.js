const prisma = require("../config/db");

exports.getAllUserResources = async (req, res) => {
  const userId = req.user.id;

  try {
    const resources = await prisma.resource.findMany({
      where: {
        accesses: {
          some: {
            userId: userId,
          },
        },
      },
      include: {
        chat: {
          select: { id: true, chatName: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const foldersMap = {};
    for (const r of resources) {
      if (!foldersMap[r.folderPath]) foldersMap[r.folderPath] = [];
      foldersMap[r.folderPath].push(r);
    }

    const recentFiles = resources.slice(0, 5).map((r) => ({
      id: r.id,
      title: r.title,
      type: r.fileType,
      size: r.fileSize ? `${(r.fileSize / (1024 * 1024)).toFixed(1)} MB` : "",
      date: r.createdAt,
      url: r.fileUrl,
      folder: r.folderPath,
      chat: r.chat,
    }));

    const allFiles = resources.map((r) => ({
      id: r.id,
      title: r.title,
      type: r.fileType,
      size: r.fileSize ? `${(r.fileSize / (1024 * 1024)).toFixed(1)} MB` : "",
      date: r.createdAt,
      url: r.fileUrl,
      folder: r.folderPath,
      chat: r.chat,
    }));

    const folders = Object.entries(foldersMap).map(([folder, files]) => ({
      name: folder,
      files: files.length,
    }));

    res.status(200).json({
      recent: recentFiles,
      folders,
      allFiles,
    });
  } catch (error) {
    console.error("Error fetching user resources:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

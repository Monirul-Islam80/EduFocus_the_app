const { Expo } = require("expo-server-sdk");
const prisma = require("../config/db");

const expo = new Expo();

exports.sendPushNotificationToUser = async (users, title, body) => {
  // Get all tokens for the user
  console.log("====================================");
  console.log(users, title, body);
  console.log("====================================");
  for (let user of users) {
    const tokens = await prisma.pushToken.findMany({
      where: { userId: user.userId },
    });

    const messages = [];

    for (let t of tokens) {
      if (!Expo.isExpoPushToken(t.token)) {
        console.log(`Invalid token: ${t.token}`);
        continue;
      }
      messages.push({
        to: t.token,
        sound: "default",
        title,
        body,
        data: { userId: user.userId }, // optional extra data
      });
    }

    // Split messages into chunks
    const chunks = expo.chunkPushNotifications(messages);

    // Send chunks
    for (let chunk of chunks) {
      try {
        await expo.sendPushNotificationsAsync(chunk);
      } catch (error) {
        console.error(error);
      }
    }
  }
};

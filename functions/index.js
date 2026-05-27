const functions = require("firebase-functions/v1");

const admin = require("firebase-admin");

admin.initializeApp();

exports.sendNotification = functions.database
  .ref("/messages/{messageId}")

  .onCreate(async (snapshot) => {

    const message = snapshot.val();

    const payload = {
      notification: {
        title: message.sender,
        body: message.text,
      },
    };

    return admin.messaging().sendToTopic(
      "chat",
      payload
    );

  });
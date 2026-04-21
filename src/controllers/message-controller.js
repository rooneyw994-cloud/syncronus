import ResponseError from "../error/response-error.js";
import Message from "../models/message-model.js";
import fs from "fs";
import s3 from "../util/aws.js";
import cloudinary from "../util/aws.js";

export const getMessage = async (req, res, next) => {
  try {
    const user1 = req.userId;
    const user2 = req.body.id;

    if (!user1 || !user2) {
      throw new ResponseError(400).json("Both user Id's are required");
    }

    const messages = await Message.find({
      $or: [
        { sender: user1, recipient: user2 },
        { sender: user2, recipient: user1 },
      ],
    }).sort({ timestamp: 1 });

    res.status(200).json({ success: true, messages });
  } catch (error) {
    next(error);
  }
};
export const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new ResponseError(400, "File is required");
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "synchronus",
      public_id: `${Date.now().toString()}-${req.file.originalname}`,
    });

    fs.unlinkSync(req.file.path);

    res.status(200).json({
      success: true,
      message: "Successfully uploaded file.",
      filePath: result.secure_url,
    });
  } catch (error) {
    next(error);
  }
};

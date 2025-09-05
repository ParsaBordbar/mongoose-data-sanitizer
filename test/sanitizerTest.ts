import mongoose, { Schema, model } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { sanitizerPlugin } from "../dist/index.js";

async function run() {
  // Start in-memory Mongo
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  await mongoose.connect(uri);

  const userSchema = new Schema({
    name: String,
    bio: String,
    tags: [String],
  });

  userSchema.plugin(sanitizerPlugin);

  const User = model("User", userSchema);

  // Insert dirty data
  const user = new User({
    name: "Jo\u0301hn",
    bio: "Some bad char \u0008 here",
    tags: ["hel\u200Blo", "wo\u0000rld"],
  });

  await user.save();

  const saved = await User.findById(user._id).lean();
  console.log("Saved user:", saved);

  await mongoose.disconnect();
  await mongod.stop();
}

run().catch(console.error);

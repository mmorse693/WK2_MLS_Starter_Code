import dotenv from 'dotenv';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import User from '../models/User.js';
import Subreddit from '../models/Subreddit.js';
import Thread from '../models/Thread.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');

async function loadJson(filename) {
  const p = path.join(dataDir, filename);
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw);
}

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set in environment or .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    console.log('Clearing existing data...');
    await Thread.deleteMany({});
    await Subreddit.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared Thread, Subreddit, User collections');

    console.log('Loading JSON data files...');
    const users = await loadJson('users.json');
    const subreddits = await loadJson('subreddits.json');
    const threads = await loadJson('threads.json');

    console.log(`Inserting ${users.length} users...`);
    // Insert users and build map from old _id -> new ObjectId
    const usersToInsert = users.map(u => {
      const { _id, ...rest } = u;
      return { ...rest, createdAt: new Date(rest.createdAt) };
    });
    const insertedUsers = await User.insertMany(usersToInsert);
    const userIdMap = new Map();
    users.forEach((u, i) => userIdMap.set(u._id, insertedUsers[i]._id));
    console.log('Users inserted');

    console.log(`Inserting ${subreddits.length} subreddits...`);
    // Replace author placeholders with real ObjectIds and insert subreddits
    const subredditsToInsert = subreddits.map(s => {
      const { _id, author, ...rest } = s;
      return { ...rest, author: userIdMap.get(author), createdAt: new Date(rest.createdAt) };
    });
    const insertedSubreddits = await Subreddit.insertMany(subredditsToInsert);
    const subredditIdMap = new Map();
    subreddits.forEach((s, i) => subredditIdMap.set(s._id, insertedSubreddits[i]._id));
    console.log('Subreddits inserted');

    console.log(`Inserting ${threads.length} threads...`);
    // Replace author and subreddit placeholders, compute voteCount, and insert
    const threadsPrepared = threads.map(t => {
      const { _id, author, subreddit, createdAt, ...rest } = t;
      return {
        ...rest,
        author: userIdMap.get(author),
        subreddit: subredditIdMap.get(subreddit),
        upvotes: rest.upvotes || 0,
        downvotes: rest.downvotes || 0,
        voteCount: (typeof rest.upvotes === 'number' ? rest.upvotes : 0) - (typeof rest.downvotes === 'number' ? rest.downvotes : 0),
        createdAt: new Date(createdAt)
      };
    });
    await Thread.insertMany(threadsPrepared);
    console.log('Threads inserted');

    console.log('Seeding complete.');
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
}

seed();

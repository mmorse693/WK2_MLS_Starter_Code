import mongoose from 'mongoose';
import dotenv from 'dotenv';

import User from "./models/User.js"
import Subreddit from './models/Subreddit.js';
import Thread from './models/Thread.js';


async function query1() {
  console.log("Running Query 1...");
  try {
    const users = await User.find({email: "diana@example.com"});
    console.log(users); 
    // Write code for Query 1 here
  } catch (err) {
    console.error("Query 1 failed:", err);
  }
}

async function query2() {
  console.log("Running Query 2...");
  try {
    const subreddit = await Subreddit.findOne({name: "programming"});
    if (!subreddit) {
        console.log("Subreddit 'programming' not found");
        return;
    }
    const threads = await Thread.find({subreddit: subreddit._id}, '-_id')
              .populate('subreddit', 'name description -_id')
              .populate('author', 'name email -_id');
    console.log(theads); 
    // Write code for Query 2 here
  } catch (err) {
    console.error("Query 2 failed:", err);
  } 
    // Write code for Query 2 here
}

async function query3() {
  console.log("Running Query 3...");
  const user = await User.findOne({name: "Ethan"});
  if (!user) {
      console.log("User 'Ethan' not found");
      return;
  } 
  const threads = await Thread.find({author: user._id}, '-_id')
                              .populate('author', 'name email -_id')
                              .populate('subreddit', 'name description -_id');
  console.log(threads);
    // Write code for Query 3 here
}

async function query4() {
  console.log("Running Query 4...");
  try {
      const threads = await Thread.find({}, 'author -_id');
      const users = await User.find({_id: {$in: threads.map(thread => thread.author)}}, 'name email -_id');
      console.log(users);
  } catch (err) {
    console.error("Query 4 failed:", err);
  }
}

async function query5() {
  console.log("Running Query 5...");
  try {
      const threads = await Thread.find({upvotes: {$gte:2 }}, '-_id')
                              .populate('author', 'name email -_id')
                              .populate('subreddit', 'name description -_id');  
      console.log(threads);
  } catch (err) {
    console.error("Query 5 failed:", err);
  }
}


async function query6() {
  console.log("Running Query 6...");
  try {
      const threads = await Thread.find({createdAt: {$gte: new Date("2024-01-01")}}, '-_id')
                              .populate('author', 'name email -_id')
                              .populate('subreddit', 'name description -_id');  
      console.log(threads);
  } catch (err) {
    console.error("Query 6 failed:", err);
  }
}

async function query7() {
  console.log("Running Query 7...");
  try {
      const subreddit = await Subreddit.findOne({name: "devops"});
      const author = await User.findOne({name: "Ethan"});
      if (!subreddit || !author) {
          console.log("Subreddit 'devops' or User 'Ethan' not found");
          return;
      } 
      const thread = await Thread.create({
          title: "Docker and kubernetes?",
          content: "Which one is better for large-scale apps?",
          subreddit: subreddit._id,
          author: author._id,
          upvotes: 0,
          downvotes: 0,
          voteCount: 0,
          createdAt: new Date()
      });
      const threads = await Thread.find({_id: thread._id}, '-_id')
                              .populate('author', 'name email -_id')
                              .populate('subreddit', 'name description -_id');
      console.log(threads);
  } catch (err) {
    console.error("Query 7 failed:", err);
  }
}

async function query8() {
  console.log("Running Query 8...");
  try {
      const thread = await Thread.findOne({title: "Docker and kubernetes?"});
      if (!thread) {
          console.log("Thread not found");
          return;
      }
      thread.title = "Docker vs Kubernetes?";
      await thread.save();
      const updatedThread = await Thread.findOne({_id: thread._id}, '-_id')
                              .populate('author', 'name email -_id')
                              .populate('subreddit', 'name description -_id');
      console.log(updatedThread); 

  } catch (err) {
    console.error("Query 8 failed:", err);
  }
}

async function query9() {
  console.log("Running Query 9...");
  try {
      const user = await User.findOne({name: "Ethan"});
      if (!user) {
          console.log("User 'Ethan' not found");
          return;
      }
      const threads = await Thread.find({author: user._id});
      console.log(`Found ${threads.length} threads by Ethan. Deleting...`); 
      const result = await Thread.deleteMany({author: user._id});
      console.log(`Deleted ${result.deletedCount} threads by Ethan`);
    }
    catch (err) {
    console.error("Query 9 failed:", err);
  }
}

async function query10() {
  console.log("Running Query 10...");
  try {
      const subreddits = await Subreddit.find({});
      for (const subreddit of subreddits) {
          const threadDeleteResult = await Thread.deleteMany({subreddit: subreddit._id});
          console.log(`Deleted ${threadDeleteResult.deletedCount} threads for subreddit ${subreddit.name}`);
      }
      const subredditDeleteResult = await Subreddit.deleteMany({});
      console.log(`Deleted ${subredditDeleteResult.deletedCount} subreddits`);
    }
    catch (err) {
      console.error("Query 10 failed:", err);
  }
}

  async function query11() {
  console.log("Running Query 11...");
  try {
      const result = await Thread.aggregate([
           { $group: { _id: "$author", threadCount: { $sum: 1 } } }          
      ]);
      console.log(result);
    }
    catch (err) {
      console.error("Query 11 failed:", err);
  }
}

  async function query12() {
  console.log("Running Query 12...");
  try {
      const result = await Thread.aggregate([
           { $group: { _id: "$author", threadCount: { $sum: 1 } } }          
      ]
      ).sort({threadCount: -1}).limit(3);

      console.log(result);
    }
    catch (err) {
      console.error("Query 12 failed:", err);
  }
}

// more queries

async function runQueries() {
    // Uncomment the query you want to run
    await query1();
    await query2();
    await query3();
    await query4();
    await query5();
    await query6();
    await query7();
    await query8();
    await query9();
    await query10();
    await query11();
    await query12();
}

async function main() {
  try {
    dotenv.config();
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB");
    await runQueries();
  } catch (err) {
    console.error("DB connection failed:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from DB");
  }
}

main();
/**
 * INKWELL — DATABASE SEED SCRIPT
 * Run: node database/seed.js
 * Seeds sample users, posts, and comments for development.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../backend/.env' });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/blogplatform';

// Inline schemas for seeding (mirrors backend models)
const userSchema = new mongoose.Schema({
  username: String,
  password: String,
  createdAt: { type: Date, default: Date.now }
});

const postSchema = new mongoose.Schema({
  title: String,
  content: String,
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

const commentSchema = new mongoose.Schema({
  text: String,
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
  createdAt: { type: Date, default: Date.now }
});

const User    = mongoose.model('User', userSchema);
const Post    = mongoose.model('Post', postSchema);
const Comment = mongoose.model('Comment', commentSchema);

const samplePosts = [
  {
    title: 'The Art of Slow Writing',
    content: `There is a quiet revolution happening in the world of writing. Amid the ceaseless scroll of social media and the pressure to produce content faster than ever, a growing number of writers are choosing to slow down.\n\nSlow writing isn't about being unproductive—it's about being intentional. It's about sitting with a sentence until it feels exactly right. It's about resisting the urge to publish the first draft and instead letting words breathe and settle.\n\nWhen we slow down, we notice things. The way a metaphor can carry an entire argument. The rhythm of a paragraph. The weight of a single well-chosen word.\n\nThis is the craft of writing—not the hustle of it.`
  },
  {
    title: 'Why Every Programmer Should Keep a Journal',
    content: `Programming is fundamentally a thinking activity. We solve problems, design systems, debug mysteries. But we rarely document our thinking—only our solutions.\n\nA programming journal changes that. Not a changelog, not documentation—a personal record of your thought process. "Why did I try this approach? What confused me? What did I discover?"\n\nOver time, your journal becomes a map of your growth. You can trace how your thinking evolved, which mistakes you keep making, and which moments of clarity changed everything.\n\nStart with five minutes a day. After each debugging session, write what you were thinking. You'll be surprised what you learn about yourself.`
  },
  {
    title: 'The Case for Reading Old Books',
    content: `There is a peculiar bias in our reading habits: we gravitate toward the new. The latest releases, the trending titles, the most-discussed books of this season.\n\nBut old books have something new ones can't: the filter of time. Every book that has survived a century has done so because it contained something worth preserving. The mediocre ones are forgotten. Only the good ones remain.\n\nWhen you read Marcus Aurelius or Montaigne or George Eliot, you're reading writing that has already been tested. It earned its place in the conversation.\n\nThe old books aren't outdated—they're pre-vetted. That's a gift we rarely appreciate.`
  }
];

const sampleComments = [
  'This resonates deeply. The best writing often comes from the slowest thinking.',
  'I never thought about it this way, but you are absolutely right.',
  'Started my programming journal last week because of ideas like this. Already noticing patterns.',
  'The point about time as a filter is profound. We should all read more classics.',
  'Really enjoyed this piece. Looking forward to reading more from you.'
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany(), Post.deleteMany(), Comment.deleteMany()]);
    console.log('Cleared existing data');

    // Create users
    const hashedPass = await bcrypt.hash('password123', 12);
    const users = await User.insertMany([
      { username: 'alice', password: hashedPass },
      { username: 'bob', password: hashedPass },
    ]);
    console.log('Created 2 users (password: password123)');

    // Create posts
    const posts = await Post.insertMany(
      samplePosts.map((p, i) => ({ ...p, author: users[i % users.length]._id }))
    );
    console.log(`Created ${posts.length} posts`);

    // Create comments
    const comments = [];
    for (let i = 0; i < posts.length; i++) {
      for (let j = 0; j < 2; j++) {
        comments.push({
          text: sampleComments[(i * 2 + j) % sampleComments.length],
          author: users[(j + 1) % users.length]._id,
          post: posts[i]._id
        });
      }
    }
    await Comment.insertMany(comments);
    console.log(`Created ${comments.length} comments`);

    console.log('\n✅ Seed complete!');
    console.log('   Login with: alice / password123  or  bob / password123');
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();

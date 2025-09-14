import express from "express";
import methodOverride from "method-override";
import { nanoid } from "nanoid";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import expressLayouts from "express-ejs-layouts" ;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// middleware
app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout");

app.get("/", (req, res) => {
  const sorted = [...posts].sort((a, b) => b.createdAt - a.createdAt);
  res.render("index", { posts: sorted, fmt, sticky: {} });
});

let posts = [
  {
    id: nanoid(),
    author: "Demo User",
    title: "Welcome to the Mini Blog",
    body: "Create, edit, and delete posts—all in memory.",
    createdAt: new Date(),
    updatedAt: null
  }
];

const fmt = d =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(d);
const findPost = id => posts.find(p => p.id === id);

// routes
app.get("/", (req, res) => {
  const sorted = [...posts].sort((a, b) => b.createdAt - a.createdAt);
  res.render("index", { posts: sorted, fmt });
});

app.post("/posts", (req, res) => {
  const { author, title, body } = req.body;
  if (!author?.trim() || !title?.trim() || !body?.trim()) {
    return res.status(400).render("index", {
      posts: [...posts].sort((a, b) => b.createdAt - a.createdAt),
      fmt,
      error: "Please fill out Author, Title, and Content.",
      sticky: { author, title, body }
    });
  }
  posts.push({
    id: nanoid(),
    author: author.trim(),
    title: title.trim(),
    body: body.trim(),
    createdAt: new Date(),
    updatedAt: null
  });
  res.redirect("/");
});

app.get("/posts/:id/edit", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).send("Post not found");
  res.render("edit", { post, fmt });
});

app.put("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).send("Post not found");
  const { author, title, body } = req.body;
  if (!author?.trim() || !title?.trim() || !body?.trim()) {
    return res.status(400).render("edit", { post, fmt, error: "Please fill out Author, Title, and Content." });
  }
  post.author = author.trim();
  post.title = title.trim();
  post.body = body.trim();
  post.updatedAt = new Date();
  res.redirect("/");
});

app.delete("/posts/:id", (req, res) => {
  posts = posts.filter(p => p.id !== req.params.id);
  res.redirect("/");
});

app.listen(PORT, () => {
  console.log(`Mini Blog running at http://localhost:${PORT}`);
});

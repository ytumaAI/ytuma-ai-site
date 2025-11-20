const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const marked = require('marked');

const POSTS_DIR = path.join(__dirname, 'public', 'posts');
const OUTPUT_DIR = path.join(__dirname, 'public', 'blog');
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
const TEMPLATE_PATH = path.join(__dirname, 'public', 'blog-template.html');
const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

const files = fs.readdirSync(POSTS_DIR).filter(f => f.endsWith('.md'));
const posts = files.map(file => {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
  const { data, content } = matter(raw);
  const slug = file.replace('.md','');
  const html = marked.parse(content);
  return { slug, title: data.title, date: data.date, description: data.description, htmlContent: html };
});

posts.forEach(post => {
  const output = template
    .replace(/\{\{title\}\}/g, post.title)
    .replace(/\{\{date\}\}/g, post.date)
    .replace(/\{\{description\}\}/g, post.description)
    .replace(/\{\{content\}\}/g, post.htmlContent);
  fs.writeFileSync(path.join(OUTPUT_DIR, `${post.slug}.html`), output, 'utf8');
});

const indexCards = posts.map(post => `
<article class="blog‑card" data‑aos="fade‑up">
  <h3><a href="./${post.slug}.html">${post.title}</a></h3>
  <small>${post.date}</small>
  <p>${post.description}</p>
</article>
`).join('\n');

const indexTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF‑8">
<meta name="viewport" content="width=device‑width, initial‑scale=1.0">
<title>YTUMA AI — Blog</title>
<link rel="stylesheet" href="../css/style.css">
</head>
<body class="light">
<header class="navbar">
  <div class="logo">YTUMA AI</div>
  <ul class="nav‑links">
    <li><a href="../index.html">Home</a></li>
    <li><a href="../about.html">About</a></li>
    <li><a href="../services.html">Services</a></li>
    <li><a href="../pricing.html">Pricing</a></li>
    <li><a href="./index.html" class="active">Blog</a></li>
    <li><a href="../contact.html">Contact</a></li>
  </ul>
  <div class="toggle‑mode">🌙</div>
</header>
<section class="hero">
  <h1>Blog</h1>
  <p>Insights, stories and updates from YTUMA AI.</p>
</section>
<section class="about">
  <h2>Latest Posts</h2>
  <div class="blog‑grid">
    ${indexCards}
  </div>
</section>
<footer>
  <p>&copy; 2025 YTUMA AI. All rights reserved.</p>
</footer>
<script src="../js/main.js" defer></script>
<script src="https://unpkg.com/aos@2.3.1/dist/aos.js" defer></script>
<script> AOS.init({ once:true, duration:800 }); </script>
</body>
</html>
`;
fs.writeFileSync(path.join(OUTPUT_DIR, 'index.html'), indexTemplate, 'utf8');
console.log('Blog build completed.');

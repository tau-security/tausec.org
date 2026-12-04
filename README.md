# tausec.org

Static site, served by a Cloudflare Worker (assets only, no code). Vanilla HTML/CSS/JS, no build step.

    npx wrangler dev       # local preview
    npx wrangler deploy    # ship

- `public/index.html` + `app.js`: home page. The Tau is a canvas of hex glyphs; scroll drives the figures.
- `public/blog/`, `public/disclosure/`: long-form pages, `blog.js` adds the hex rule.
- `public/_headers`: strict CSP and security headers. Keep it strict: no inline script/style, no `style=""`, no third-party hosts.
- `public/.well-known/security.txt`: contact and policy for reporters.

## Adding a blog post

1. Copy `public/blog/_template.html` to `public/blog/your-slug.html` and replace every CAPITALISED placeholder (title, date, author, summary, slug).
2. Write the post inside `<div class="prose">`. Plain HTML: `<p>`, `<h2>`, `<h3>`, `<pre><code>`, `<ul>`, `<blockquote>`, `<img>`.
3. Add one line to the list in `public/blog/index.html`, newest first: `<li><time datetime="2027-01-31">2027-01-31</time><a href="/blog/your-slug">Post title</a></li>`. The "No posts yet" line hides itself.
4. First post only: the home page does not link to the blog while it is empty. Add `<a href="/blog/">Blog</a>` as the first line inside `<nav class="links">` in `public/index.html`.

The CSP applies to posts too: no inline `<script>`, `<style>` or `style=""`, and images must be files in this repo (put them in `public/blog/img/`). Escape `<` and `&` in code samples as `&lt;` and `&amp;`. The template itself is not deployed (`public/.assetsignore`).

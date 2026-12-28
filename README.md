## Add a blog post

Copy `templates/post.md` into `content/posts/your-slug.md`. Use a filename of lowercase letters, digits and hyphens. Edit the metadata between the two --- lines, then write Markdown underneath.

- Categories: Books, Technology, Society & Policy, Miscellaneous.
- Date: YYYY-MM-DD.
- Set draft: true to preview without publishing. Set draft: false to include in the deployed website.
- Optional image: copy your own image into `src/assets/`, then add `image: /assets/my-photo.jpg` and `imageAlt: A helpful description` to the metadata.
- Supports paragraphs, headings, bold, italics, links, images, lists, blockquotes, inline code and fenced code. Do not include raw HTML or nested YAML.
- Posts are ordered newest first and appear in the homepage, archive and RSS automatically when published.

## Add a book

Copy `templates/book.md` to `content/books/book-slug.md` and edit title, author, genre, status and the short note. Status must be Reading, Finished, or Want to read.

For a long review, copy `templates/book-review.md` into `content/posts/`. The book fields make it appear in the bookshelf automatically. To connect a separately maintained book record with an article, put `review: article-slug` in the book's metadata; the slug is the article filename without .md.

After editing, push the file:

```sh
git add content/
git commit -m "Add a new reading note"
git push
```

You can also create and commit Markdown files from GitHub's web UI. The automatic workflow deploys them.

## Where to make other changes

- `src/content.mjs`: personal bio, social URLs, project details.
- `src/styles.css`: visual theme and layout.
- `src/client.js`: search, filters, theme, reading progress.
- `src/assets/`: images, icons, local fonts; add a résumé PDF here and set resume: "/assets/resume.pdf" in the profile.
- `build.mjs`: HTML templates.
- `src/markdown.mjs`: content format.
- `.github/workflows/pages.yml`: automatic GitHub Pages deployment.

The Animal Farm article is an unpublished draft adapted from your reading reflections. Review it, change draft: false, and commit when ready. Your bookshelf entry remains visible in the public build. Confirm project statistics and employer-related information before public launch; LinkedIn, email and résumé links are intentionally omitted until you supply them.

Fonts are Inter, Lora and DM Mono (open font licenses included). The reading photograph was generated for the site.

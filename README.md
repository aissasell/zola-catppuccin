# zola-catppuccin

A minimal, zero-bundler portfolio and blog theme for [Zola](https://www.getzola.org/) (`0.23+`) built with the official **Catppuccin Latte** (light) and **Catppuccin Mocha** (dark) palettes.

## Features

- Official Catppuccin Latte & Mocha colors powered by native CSS `color-scheme` and `light-dark()`
- Accessible two-state Light / Dark toggle (follows system preference by default, persists overrides, prevents FOUC, works without JS)
- Built-in Sass (SCSS) — zero Node.js or bundler dependencies
- Giallo syntax highlighting (`catppuccin-latte` / `catppuccin-mocha`) for Zola `0.22+`
- Portfolio hero, Projects showcase grid, Blog with pagination, Tags, Atom/RSS feeds, and Callout components
- Client-side search modal built with native `<dialog>` (supports `⌘K` / `/`, light-dismiss, keyboard navigation)

## Installation (as a Git submodule)

```bash
git submodule add -b main https://github.com/aissasell/zola-catppuccin.git themes/zola-catppuccin
```

Then enable it in your site's `config.toml`:

```toml
theme = "zola-catppuccin"
compile_sass = true
build_search_index = true
generate_feeds = true
feed_filenames = ["atom.xml"]
taxonomies = [{ name = "tags", feed = true }]

[search]
index_format = "fuse_json"
include_title = true
include_description = true
include_date = true
include_content = true
truncate_content_length = 4000

[markdown.highlighting]
style = "inline"
light_theme = "catppuccin-latte"
dark_theme = "catppuccin-mocha"
```

## Configuration (`[extra]`)

```toml
[extra]
author = "Your Name"
tagline = "A short bio or tagline for your homepage hero."
hero_avatar = "" # e.g. "images/logo.png" (uses theme placeholder or your static/images/logo.png)
hero_avatar_alt = "" # defaults to extra.author or config.title
recent_posts_limit = 5
featured_projects_limit = 4
footer_text = "Built with [Zola](https://www.getzola.org/) & [zola-catppuccin](https://github.com/aissasell/zola-catppuccin)."
custom_css = ["custom.css"]

nav = [
  { name = "Home", url = "/" },
  { name = "Projects", url = "/projects/" },
  { name = "Blog", url = "/blog/" },
  { name = "About", url = "/about/" },
  { name = "Tags", url = "/tags/" },
]

social = [
  { name = "GitHub", url = "https://github.com/YOUR_USERNAME" },
  { name = "Email", url = "mailto:you@example.com" },
]

# Non-profile links displayed in the footer (not added to JSON-LD Person.sameAs)
footer_links = [
  { name = "Privacy", url = "/privacy/" },
]
```

## Content Structure

- `content/_index.md` — Homepage hero title and intro
- `content/projects/_index.md` — Set `template = "projects.html"` and `page_template = "page.html"`
  - Project front matter supports `extra.featured`, `extra.status`, `extra.stack`, `extra.repo`, `extra.demo`, `extra.docs`
- `content/blog/_index.md` — Blog section (`sort_by = "date"`, `paginate_by = 10`, `generate_feeds = true`)
- `content/about.md` — Standalone About page

## Components

Zola `0.23+` replaces macros and shortcodes with Tera 2 components defined in `templates/components.html`. Callout boxes support `type` (`note`, `tip`, `warning`, `caution`) and an optional `title`:

```markdown
{% <callout type="tip" title="Pro tip"> %}
Override any theme template by placing a file at the same path in your site's `templates/` directory.
{% </callout> %}
```

## Customizing & Overriding

Because Zola resolves files from your site root before checking `themes/zola-catppuccin/`, you can override any template locally in your site repository without modifying the theme.

### Adding custom CSS (without replacing `main.scss`)

Zola replaces files whole rather than merging them, so creating your own `sass/main.scss` would drop the theme's styles unless you re-import them. Instead, load extra stylesheets via `extra.custom_css`:

1. Create `sass/custom.scss` (compiled by Zola to `custom.css` when `compile_sass = true`) or `static/custom.css` in your site root:
   ```scss
   html {
     font-size: 19px;
   }
   ```
2. Register it under `[extra]` in your site's `config.toml`:
   ```toml
   [extra]
   custom_css = ["custom.css"]
   ```

Each entry in `custom_css` is linked with `?h=...` cache-busting right after `main.css`, so your rules cleanly override the theme defaults.

### Hero profile picture / logo

The homepage hero supports an optional framed square profile picture or logo displayed to the **left** of the title, description, intro body, and action buttons on desktop (and stacked above the title on mobile):

- **Disabled (default):** leave `hero_avatar = ""` (or omit it) in `config.toml` to keep the single-column hero.
- **Built-in placeholder:** set `hero_avatar = "images/logo.png"` to display the theme's `static/images/logo.png`.
- **Your own image:** drop your file at `static/images/logo.png` in your site root (Zola automatically overrides the theme's file), or set `hero_avatar` to another `static/` path (e.g. `"images/avatar.webp"`) or an `https://` URL. Optionally customize `hero_avatar_alt`.

## License

MIT

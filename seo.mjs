import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://n-t-raghava.github.io/tanmai-web/';

const absolute = route =>
  new URL(route.split('/').map(encodeURIComponent).join('/'), SITE).href;

const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);

const json = data =>
  JSON.stringify(data).replace(/</g, '\\u003c');

export function addSeo({ dist, profile, projects, posts }) {

  const name = profile.name || 'Tanmai Raghava';

  const homeTitle =
    name + ' | Computer Science, AI & ML | IIT Kharagpur';

  const homeDescription =
    name + ' is a Computer Science student at IIT Kharagpur. Explore his AI and machine learning projects, systems engineering research, open-source work and book reviews.';

  const personId = absolute('about/') + '#person';

  // Personal identity structured data

  const person = {
    '@type': 'Person',
    '@id': personId,
    name,
    url: absolute('about/'),
    description: profile.bio,
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'Indian Institute of Technology Kharagpur'
    },
    sameAs: [
      profile.github,
      profile.linkedin
    ].filter(Boolean)
  };

  // Website structured data

  const website = {
    '@type': 'WebSite',
    '@id': SITE + '#website',
    name: name + ' — Portfolio & Writing',
    url: SITE,
    publisher: { '@id': personId }
  };

  // Collect all pages, projects and blog posts

  const pages = [
    {
      route: '',
      title: homeTitle,
      description: homeDescription,
      schema: {
        '@context': 'https://schema.org',
        '@graph': [website, person]
      }
    },
    {
      route: 'about/',
      title: 'About ' + name + ' | IIT Kharagpur',
      schema: {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        url: absolute('about/'),
        mainEntity: person
      }
    },
    {
      route: 'work/',
      title: 'AI & ML Projects and Research | ' + name
    },
    {
      route: 'writing/',
      title: 'Notes in the Margins — Book Reviews & Essays | ' + name
    },

    ...projects.map(p => ({
      route: 'work/' + p.slug + '/',
      title: p.title + ' | ' + name
    })),

    ...posts.map(p => {
      const route = 'writing/' + p.slug + '/';
      const image = p.image || p.book?.cover;

      const imageUrl = image
        ? new URL(image.replace(/^\/(?!\/)/, ''), SITE).href
        : null;

      const article = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.excerpt,
        datePublished: p.date,
        url: absolute(route),
        mainEntityOfPage: absolute(route),
        author: {
          '@type': 'Person',
          '@id': personId,
          name,
          url: absolute('about/')
        }
      };

      if (imageUrl) {
        article.image = imageUrl;
      }

      if (p.book) {
        article.about = {
          '@type': 'Book',
          name: p.book.title,
          author: {
            '@type': 'Person',
            name: p.book.author
          }
        };
      }

      return {
        route,
        title: p.title + ' | ' + name,
        description: p.excerpt,
        draft: p.draft,
        schema: p.draft ? null : article,
        imageUrl
      };
    })
  ];

  const indexed = [];

  // Inject SEO metadata into generated HTML pages

  for (const page of pages) {

    const file = path.join(dist, page.route, 'index.html');
    let html = fs.readFileSync(file, 'utf8');

    if (page.title) {
      html = html.replace(
        /<title>[\s\S]*?<\/title>/i,
        () => '<title>' + escape(page.title) + '</title>'
      );

      html = html.replace(
        /<meta property="og:title" content="[^"]*">/i,
        () => '<meta property="og:title" content="' +
          escape(page.title) + '">'
      );
    }

    if (page.description) {
      for (const attr of [
        'name="description"',
        'property="og:description"'
      ]) {
        html = html.replace(
          new RegExp('<meta ' + attr + ' content="[^"]*">', 'i'),
          () => '<meta ' + attr + ' content="' +
            escape(page.description) + '">'
        );
      }
    }

    if (page.draft) {

      // Prevent draft articles from being indexed

      html = html.replace(
        '</head>',
        '<meta name="robots" content="noindex,follow"></head>'
      );

    } else {

      const url = absolute(page.route);
      indexed.push(url);

      const tags = [
        '<link rel="canonical" href="' + escape(url) + '">',

        '<meta property="og:url" content="' + escape(url) + '">',

        '<meta property="og:type" content="' +
        (
          page.route.startsWith('writing/') &&
          page.route !== 'writing/'
            ? 'article'
            : 'website'
        ) + '">',

        '<meta property="og:site_name" content="' +
        escape(name + ' — Portfolio & Writing') + '">'
      ];

      // Google Search Console verification
      if (page.route === '') {
        tags.push('<meta name="google-site-verification" content="SBtrp2NEe3gnsugaOaDnjvqcvbT1TiYieHr6qUiHkho" />');
      }

      if (page.imageUrl) {
        tags.push(
          '<meta property="og:image" content="' +
          escape(page.imageUrl) + '">'
        );
      }

      if (page.schema) {
        tags.push(
          '<script type="application/ld+json">' +
          json(page.schema) +
          '</script>'
        );
      }

      html = html.replace(
        '</head>',
        () => tags.join('') + '</head>'
      );
    }

    fs.writeFileSync(file, html);
  }

  // Automatically generate XML sitemap

  fs.writeFileSync(
    path.join(dist, 'sitemap.xml'),

    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +

    indexed.map(url =>
      '  <url><loc>' + escape(url) + '</loc></url>'
    ).join('\n') +

    '\n</urlset>\n'
  );

  // Prevent the 404 page from being indexed

  const errorPage = path.join(dist, '404.html');

  if (fs.existsSync(errorPage)) {
    const html = fs.readFileSync(errorPage, 'utf8');

    fs.writeFileSync(
      errorPage,
      html.replace(
        '</head>',
        '<meta name="robots" content="noindex,follow"></head>'
      )
    );
  }

  console.log(
    'SEO: generated sitemap and canonical metadata for ' +
    indexed.length + ' pages.'
  );
}

<script>
  import { SITE } from "$lib/site";

  const IMAGE = `${SITE.url}/images/logo.png`;
  const ORG_ID = `${SITE.url}/#organization`;
  const WEBSITE_ID = `${SITE.url}/#website`;

  let {
    title,
    description,
    path,
    ogTitle = title,
    ogDescription = description,
    robots = "index, follow",
    pageType = "WebPage",
    breadcrumbName = title.replace(/ - AzureDream$/, "")
  } = $props();

  const normalizedPath = $derived(
    path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`
  );
  const canonical = $derived(`${SITE.url}${normalizedPath}`);

  const jsonLdScript = $derived.by(() => {
    const graph = [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE.name,
        url: `${SITE.url}/`,
        logo: {
          "@type": "ImageObject",
          url: IMAGE,
          width: 628,
          height: 628
        }
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE.url}/`,
        name: SITE.name,
        inLanguage: "zh-CN",
        publisher: { "@id": ORG_ID }
      },
      {
        "@type": pageType,
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: "zh-CN",
        isPartOf: { "@id": WEBSITE_ID },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: IMAGE
        },
        ...(normalizedPath !== "/"
          ? { breadcrumb: { "@id": `${canonical}#breadcrumb` } }
          : {})
      }
    ];

    if (normalizedPath !== "/") {
      graph.push({
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "主页",
            item: `${SITE.url}/`
          },
          {
            "@type": "ListItem",
            position: 2,
            name: breadcrumbName,
            item: canonical
          }
        ]
      });
    }

    const payload = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph
    }).replace(/</g, "\\u003c");

    return `<scr` + `ipt type="application/ld+json">${payload}</scr` + `ipt>`;
  });
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="application-name" content={SITE.name} />
  <meta name="description" content={description} />
  <meta name="robots" content={robots} />
  <link rel="canonical" href={canonical} />
  <meta property="og:title" content={ogTitle} />
  <meta property="og:description" content={ogDescription} />
  <meta property="og:url" content={canonical} />
  <meta property="og:site_name" content={SITE.name} />
  <meta property="og:locale" content="zh_CN" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content={IMAGE} />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="628" />
  <meta property="og:image:height" content="628" />
  <meta property="og:image:alt" content={`${SITE.name} 标志`} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={ogTitle} />
  <meta name="twitter:description" content={ogDescription} />
  <meta name="twitter:image" content={IMAGE} />
  <meta name="twitter:image:alt" content={`${SITE.name} 标志`} />
  {@html jsonLdScript}
</svelte:head>

/**
 * Represents a complete snapshot of a website's data
 */
export class WebsiteData {
  constructor(
    public url: string,
    public title: string = "",
    public fullSource: string = "",
    public textContent: string = "",
    public images: WebsiteImage[] = [],
    public videos: WebsiteVideo[] = [],
    public metaDescription: string = "",
    public metaKeywords: string[] = [],
    public faviconUrl: string = "",
    public ogTags: { [key: string]: string } = {},
    public twitterCards: { [key: string]: string } = {},
    public links: WebsiteLink[] = [],
    public headings: { [key: string]: string[] } = {},
    public loadTime: number = 0,
    public pageSize: number = 0
  ) {}

  toJSON() {
    return JSON.stringify(this, null, 2);
  }
}

class WebsiteImage {
  constructor(
    public src: string,
    public alt: string = "",
    public width: number = 0,
    public height: number = 0,
    public title: string = "",
    public sourceElement: string = "img"
  ) {}
}

class WebsiteVideo {
  constructor(
    public src: string,
    public poster: string = "",
    public width: number = 0,
    public height: number = 0,
    public sourceElement: string = "video"
  ) {}
}

class WebsiteLink {
  constructor(
    public href: string,
    public text: string = "",
    public title: string = "",
    public rel: string = "",
    public target: string = "_self",
    public isInternal: boolean = false
  ) {}
}

/**
 * Main function to scrape a website from URL
 */
export function scrapeWebsite(url: string): WebsiteData {
  const startTime = Date.now();

  try {
    const html = document.documentElement.outerHTML;
    const pageSize = new Blob([html]).size;

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const websiteData = new WebsiteData(url);
    websiteData.fullSource = html;
    websiteData.pageSize = pageSize;
    websiteData.loadTime = Date.now() - startTime;

    websiteData.title = doc.title;
    websiteData.textContent = doc.body.textContent?.trim() || "";

    extractMetaData(doc, websiteData);

    extractImages(doc, websiteData, url);
    extractVideos(doc, websiteData, url);

    extractLinks(doc, websiteData, url);
    extractHeadings(doc, websiteData);

    return websiteData;
  } catch (error) {
    console.error(`Failed to scrape ${url}:`, error);
    throw new Error(`Scraping failed: ${error}`);
  }
}

async function fetchWebsite(url: string): Promise<Response> {
  let l = navigator.language;
  const headers = new Headers({
    Accept: "text/html,application/xhtml+xml,application/xml",
    "Accept-Language": l,
    "User-Agent": navigator.userAgent,
  });

  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("text/html")) {
    throw new Error(`Expected HTML but got ${contentType}`);
  }

  return response;
}

function extractMetaData(doc: Document, websiteData: WebsiteData): void {
  const descriptionMeta = doc.querySelector('meta[name="description"]');
  if (descriptionMeta) {
    websiteData.metaDescription = descriptionMeta.getAttribute("content") || "";
  }

  const keywordsMeta = doc.querySelector('meta[name="keywords"]');
  if (keywordsMeta) {
    websiteData.metaKeywords = (keywordsMeta.getAttribute("content") || "")
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k.length > 0);
  }

  const favicon = doc.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
  if (favicon) {
    websiteData.faviconUrl = new URL(favicon.getAttribute("href") || "", websiteData.url).toString();
  }

  const ogTags: { [key: string]: string } = {};
  doc.querySelectorAll('meta[property^="og:"]').forEach((meta) => {
    const property = meta.getAttribute("property") || "";
    ogTags[property] = meta.getAttribute("content") || "";
  });
  websiteData.ogTags = ogTags;

  const twitterCards: { [key: string]: string } = {};
  doc.querySelectorAll('meta[name^="twitter:"]').forEach((meta) => {
    const name = meta.getAttribute("name") || "";
    twitterCards[name] = meta.getAttribute("content") || "";
  });
  websiteData.twitterCards = twitterCards;
}

function extractImages(doc: Document, websiteData: WebsiteData, baseUrl: string): void {
  doc.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src");
    if (!src) return;

    try {
      const absoluteSrc = new URL(src, baseUrl).toString();

      websiteData.images.push(
        new WebsiteImage(
          absoluteSrc,
          img.getAttribute("alt") || "",
          parseInt(img.getAttribute("width") || "0") || 0,
          parseInt(img.getAttribute("height") || "0") || 0,
          img.getAttribute("title") || "",
          "img"
        )
      );
    } catch (e) {
      console.warn(`Failed to process image with src: ${src}`, e);
    }
  });

  doc.querySelectorAll("picture source").forEach((source) => {
    const srcset = source.getAttribute("srcset");
    if (!srcset) return;

    const firstSrc = srcset.split(",")[0].trim().split(" ")[0];
    const absoluteSrc = new URL(firstSrc, baseUrl).toString();

    websiteData.images.push(new WebsiteImage(absoluteSrc, "", 0, 0, "", "picture"));
  });

  doc.querySelectorAll('*[style*="background-image"]').forEach((element) => {
    const style = element.getAttribute("style");
    if (!style) return;

    const bgImageMatch = style.match(/url\(["']?(.*?)["']?\)/i);
    if (bgImageMatch && bgImageMatch[1]) {
      const absoluteSrc = new URL(bgImageMatch[1], baseUrl).toString();
      websiteData.images.push(new WebsiteImage(absoluteSrc, "", 0, 0, "", "background"));
    }
  });
}

function extractVideos(doc: Document, websiteData: WebsiteData, baseUrl: string): void {
  doc.querySelectorAll("video").forEach((video) => {
    const source = video.querySelector("source");
    const src = video.getAttribute("src") || (source ? source.getAttribute("src") : "");
    if (!src) return;

    const absoluteSrc = new URL(src, baseUrl).toString();

    websiteData.videos.push(
      new WebsiteVideo(
        absoluteSrc,
        video.getAttribute("poster") || "",
        parseInt(video.getAttribute("width") || "0"),
        parseInt(video.getAttribute("height") || "0"),
        "video"
      )
    );
  });

  doc.querySelectorAll("iframe").forEach((iframe) => {
    const src = iframe.getAttribute("src");
    if (!src) return;

    const absoluteSrc = new URL(src, baseUrl).toString();

    if (
      absoluteSrc.includes("youtube.com") ||
      absoluteSrc.includes("youtu.be") ||
      absoluteSrc.includes("vimeo.com") ||
      absoluteSrc.includes("dailymotion.com")
    ) {
      websiteData.videos.push(
        new WebsiteVideo(
          absoluteSrc,
          "",
          parseInt(iframe.getAttribute("width") || "0"),
          parseInt(iframe.getAttribute("height") || "0"),
          "iframe"
        )
      );
    }
  });
}

function extractLinks(doc: Document, websiteData: WebsiteData, baseUrl: string): void {
  doc.querySelectorAll("a[href]").forEach((anchor) => {
    const href = anchor.getAttribute("href");
    if (!href) return;

    let absoluteHref: string;
    try {
      absoluteHref = new URL(href, baseUrl).toString();
    } catch {
      return; // Skip invalid URLs
    }

    const isInternal = absoluteHref.startsWith(new URL(baseUrl).origin);

    websiteData.links.push(
      new WebsiteLink(
        absoluteHref,
        anchor.textContent?.trim() || "",
        anchor.getAttribute("title") || "",
        anchor.getAttribute("rel") || "",
        anchor.getAttribute("target") || "_self",
        isInternal
      )
    );
  });
}

function extractHeadings(doc: Document, websiteData: WebsiteData): void {
  for (let level = 1; level <= 6; level++) {
    const headingElements = doc.querySelectorAll(`h${level}`);
    const headingTexts: string[] = [];

    headingElements.forEach((heading) => {
      const text = heading.textContent?.trim();
      if (text) {
        headingTexts.push(text);
      }
    });

    if (headingTexts.length > 0) {
      websiteData.headings[`h${level}`] = headingTexts;
    }
  }
}

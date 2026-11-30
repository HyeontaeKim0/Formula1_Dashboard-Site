import Parser from "rss-parser";

const FEED_URL = "https://feeds.bbci.co.uk/sport/formula1/rss.xml";

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  publishedLabel: string;
  media: { thumbnail: string }; // 썸네일
}

export async function getNews(): Promise<NewsArticle[]> {
  const response = await fetch(FEED_URL, { next: { revalidate: 600 } });
  if (!response.ok) {
    throw new Error("Failed to fetch news");
  }
  const text = await response.text();
  const parser = new Parser({
    customFields: {
      item: ["media:thumbnail"],
    },
  });
  const feed = await parser.parseString(text);

  return (
    feed.items
      .flatMap((item) => {
        // 제목이나 링크가 없는 기사는 제외
        if (!item.title || !item.link) return [];

        // 원문 주소 경로의 마지막 부분을 id로 사용
        const id = new URL(item.link).pathname
          .split("/")
          .filter(Boolean)
          .at(-1);
        if (!id) return [];

        return [
          {
            id,
            title: item.title,
            description: item.contentSnippet || "",
            publishedLabel: item.isoDate
              ? new Date(item.isoDate).toLocaleString("ko-KR", {
                  timeZone: "Asia/Seoul",
                  dateStyle: "long",
                  timeStyle: "short",
                })
              : "",
            url: item.link,
            source: "BBC Sport",
            publishedAt: item.isoDate || "",
            media: { thumbnail: item["media:thumbnail"]?.$?.url || "" },
          },
        ];
      })
      // 최신 기사가 위로
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  );
}

import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { marked } from "marked";
import { columnOf } from "../../utils/columns";

// AI 日报专属 feed：全文输出。主 feed /rss.xml 中日报只出摘要，
// 想每天在阅读器里读全文日报的订阅者订这个。
export async function GET(context: any) {
  const site = context.site;
  const posts = (await getCollection("blog", ({ data }) => !data.draft))
    .filter((p) => columnOf(p.id) === "daily")
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  const items = await Promise.all(
    posts.map(async (p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      categories: p.data.tags,
      link: new URL(`/blog/${p.id}/`, site).toString(),
      content: await marked.parse(p.body ?? ""),
    })),
  );

  return rss({
    title: "Ze'Yan · AI 日报",
    description: "每日 AI 与科技热点精选（全文）",
    site,
    items,
    customData: `<language>zh-cn</language>`,
  });
}

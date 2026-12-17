import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { marked } from "marked";
import { columnOf } from "../utils/columns";

export async function GET(context: any) {
  const site = context.site;
  const posts = (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const items = await Promise.all(
    posts.map(async (p) => {
      // 主 feed：随笔/雷达全文输出；AI 日报日更，只输出摘要，
      // 避免订阅者每天被全文推送刷屏。日报全文见 /daily/rss.xml。
      const isDaily = columnOf(p.id) === "daily";
      const content = isDaily
        ? undefined
        : await marked.parse(p.body ?? "");
      return {
        title: p.data.title,
        description: p.data.description,
        pubDate: p.data.pubDate,
        // 更新时间：若 updatedDate 晚于 pubDate（跨天）则体现
        customData: p.data.updatedDate
          ? `<updated>${p.data.updatedDate.toISOString()}</updated>`
          : undefined,
        // 按标签生成 <category>
        categories: p.data.tags,
        link: new URL(`/blog/${p.id}/`, site).toString(),
        content,
      };
    }),
  );

  return rss({
    title: "Ze'Yan · 博客",
    description: "技术文章、开源雷达与随笔（AI 日报为摘要，全文订阅见 /daily/rss.xml）",
    site,
    items,
    customData: `<language>zh-cn</language>`,
  });
}

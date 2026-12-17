// src/utils/columns.ts
// 文章栏目判定：以文件名（collection id）前缀为准，不依赖 tags，
// 因为 AI 日报由定时任务生成，frontmatter tags 不保证包含统一标签。
//   ai-daily-*                → AI 日报（每日更新）
//   github-trending-weekly-*  → 开源雷达（每周更新）
//   其余                       → 随笔

export type Column = "daily" | "radar" | "essay";

export const columnOf = (id: string): Column => {
  if (id.startsWith("ai-daily-")) return "daily";
  if (id.startsWith("github-trending-weekly-")) return "radar";
  return "essay";
};

export const columnLabel: Record<Column, string> = {
  daily: "AI 日报",
  radar: "开源雷达",
  essay: "随笔",
};

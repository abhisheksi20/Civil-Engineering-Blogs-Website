import { prisma } from "../../../infrastructure/postgres/prisma.js";

export async function incrementArticleViews(articleId: string) {
  await prisma.article.update({
    where: { id: articleId },
    data: { viewCount: { increment: 1 } },
  });
}

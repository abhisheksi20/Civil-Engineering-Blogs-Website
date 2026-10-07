import type { CreateReportInput } from "@civblogs/shared";
import { AppError } from "../../../shared/errors/app-error.js";
import { prisma } from "../../../infrastructure/postgres/prisma.js";

export async function createReport(reporterId: string, input: CreateReportInput) {
  if (input.targetType === "article") {
    const article = await prisma.article.findUnique({ where: { id: input.targetId } });
    if (!article) throw new AppError(404, "Article not found", "ARTICLE_NOT_FOUND");
  } else {
    const comment = await prisma.comment.findUnique({ where: { id: input.targetId } });
    if (!comment) throw new AppError(404, "Comment not found", "COMMENT_NOT_FOUND");
  }

  const report = await prisma.report.create({
    data: {
      reporterId,
      targetType: input.targetType,
      targetId: input.targetId,
      reason: input.reason,
    },
  });

  return {
    id: report.id,
    targetType: report.targetType,
    targetId: report.targetId,
    reason: report.reason,
    status: report.status,
    createdAt: report.createdAt,
  };
}

export async function listOpenReports() {
  const reports = await prisma.report.findMany({
    where: { status: "open" },
    orderBy: { createdAt: "desc" },
  });
  return reports.map((r) => ({
    id: r.id,
    reporterId: r.reporterId,
    targetType: r.targetType,
    targetId: r.targetId,
    reason: r.reason,
    status: r.status,
    createdAt: r.createdAt,
  }));
}

export async function resolveReport(reportId: string, status: "resolved" | "dismissed") {
  const report = await prisma.report.update({
    where: { id: reportId },
    data: { status },
  });

  if (status === "resolved" && report.targetType === "article") {
    await prisma.article.update({
      where: { id: report.targetId },
      data: { status: "hidden" },
    });
  }
  if (status === "resolved" && report.targetType === "comment") {
    await prisma.comment.update({
      where: { id: report.targetId },
      data: { isHidden: true },
    });
  }

  return {
    id: report.id,
    status: report.status,
  };
}

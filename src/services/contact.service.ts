import { prisma } from "../config/prisma";

export interface CreateContactInput {
  name: string;
  email: string;
  company?: string;
  subject?: string;
  message: string;
}

export async function createContactSubmission(data: CreateContactInput) {
  return prisma.contactSubmission.create({ data });
}

export async function listContactSubmissions(limit = 50) {
  return prisma.contactSubmission.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function findContactSubmissionById(id: string) {
  return prisma.contactSubmission.findUnique({ where: { id } });
}

export async function updateContactSubmissionStatus(
  id: string,
  status: "NEW" | "REVIEWED" | "ARCHIVED"
) {
  return prisma.contactSubmission.update({
    where: { id },
    data: { status },
  });
}

import { prisma } from "../config/prisma";

export interface CreateInquiryInput {
  clientName: string;
  clientEmail: string;
  projectType: string;
  details: string;
}

export interface UpdateInquiryInput {
  clientName?: string;
  clientEmail?: string;
  projectType?: string;
  details?: string;
  isReplied?: boolean;
  repliedAt?: Date | null;
}

export async function createContactInquiry(data: CreateInquiryInput) {
  return prisma.contactInquiry.create({ data });
}

export async function listContactInquiries(options?: {
  isReplied?: boolean;
  limit?: number;
}) {
  return prisma.contactInquiry.findMany({
    where:
      options?.isReplied !== undefined
        ? { isReplied: options.isReplied }
        : undefined,
    orderBy: { createdAt: "desc" },
    take: options?.limit ?? 50,
  });
}

export async function findContactInquiryById(id: string) {
  return prisma.contactInquiry.findUnique({ where: { id } });
}

export async function updateContactInquiry(
  id: string,
  data: UpdateInquiryInput
) {
  const updateData: UpdateInquiryInput = { ...data };

  if (data.isReplied === true && data.repliedAt === undefined) {
    updateData.repliedAt = new Date();
  } else if (data.isReplied === false && data.repliedAt === undefined) {
    updateData.repliedAt = null;
  }

  return prisma.contactInquiry.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteContactInquiry(id: string) {
  return prisma.contactInquiry.delete({ where: { id } });
}

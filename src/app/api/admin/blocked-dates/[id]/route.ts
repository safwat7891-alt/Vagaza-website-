import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireRole(["ADMIN", "STAFF"]);
    await prisma.blockedDate.delete({ where: { id: params.id } });
    return ok({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}

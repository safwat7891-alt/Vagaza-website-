import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./auth";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(status: number, message: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function handleError(err: unknown) {
  if (err instanceof AuthError) return fail(err.status, err.message);
  if (err instanceof ZodError) {
    return fail(400, "Validation failed", { issues: err.flatten() });
  }
  console.error(err);
  return fail(500, "Internal server error");
}

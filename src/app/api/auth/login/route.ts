import { NextRequest } from "next/server";
import { z } from "zod";
import { authenticate, signSession, setSessionCookie } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const user = await authenticate(body.email.toLowerCase(), body.password);
    if (!user) return fail(401, "Invalid email or password");

    const token = await signSession({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });
    await setSessionCookie(token);

    return ok({
      user: { id: user.id, email: user.email, role: user.role, name: user.name },
    });
  } catch (err) {
    return handleError(err);
  }
}

"use server";

import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { autenticacao } from "../../core/auth";

export async function entrar(form: FormData) {
  const email = form.get("email");
  const password = form.get("senha");
  if (typeof email !== "string" || typeof password !== "string") {
    redirect("/login?erro=credenciais");
  }

  try {
    await autenticacao().api.signInEmail({
      body: { email: email.trim(), password },
      headers: await headers(),
    });
  } catch (error) {
    if (!isAPIError(error)) throw error;
    redirect("/login?erro=credenciais");
  }

  redirect("/imoveis");
}

export async function sair() {
  await autenticacao().api.signOut({ headers: await headers() });
  redirect("/login");
}

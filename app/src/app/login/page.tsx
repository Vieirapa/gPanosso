import { entrar } from "./actions";

export default async function Login({ searchParams }: {
  searchParams: Promise<{ erro?: string | string[] }>;
}) {
  const { erro } = await searchParams;
  return (
    <main className="login">
      <section className="panel login-panel">
        <p className="brand">gPanosso</p>
        <h1>Entrar no portal</h1>
        {erro === "credenciais" && <p className="error" role="alert">Confira o e-mail e a senha.</p>}
        <form className="login-form" action={entrar}>
          <label htmlFor="email">E-mail</label>
          <input id="email" name="email" type="email" autoComplete="username" required />
          <label htmlFor="senha">Senha</label>
          <input id="senha" name="senha" type="password" autoComplete="current-password" required />
          <button type="submit">Entrar</button>
        </form>
      </section>
    </main>
  );
}

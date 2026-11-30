import "./zod-pt";
/** Retorno padrão das Server Actions: nunca lançam para a UI. */
export type Resultado<T = undefined> = { ok: true; data: T } | { ok: false; erro: string };

export function ok<T>(data: T): Resultado<T>;
export function ok(): Resultado<undefined>;
export function ok<T>(data?: T): Resultado<T | undefined> {
  return { ok: true, data };
}

export function falha(erro: string): { ok: false; erro: string } {
  return { ok: false, erro };
}

/** Erro de regra de negócio com mensagem pronta para o usuário. */
export class ErroNegocio extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroNegocio";
  }
}

/** Envolve uma action: converte exceções em { ok: false, erro }. */
export async function executar<T>(fn: () => Promise<T>): Promise<Resultado<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof ErroNegocio) return falha(e.message);
    if (e && typeof e === "object" && "issues" in e && Array.isArray((e as { issues: unknown[] }).issues)) {
      const issue = (e as { issues: { message: string; path?: (string | number)[] }[] }).issues[0];
      return falha(issue?.message ?? "Dados inválidos.");
    }
    console.error(e);
    return falha("Erro inesperado. Tente novamente.");
  }
}

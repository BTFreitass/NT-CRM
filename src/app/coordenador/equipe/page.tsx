import { exigirContexto } from "@/lib/auth";
import { listarUsuarios, opcoesCadastroUsuario } from "@/modules/usuarios/usuarios.service";
import { GerenciarUsuarios } from "@/components/usuarios/GerenciarUsuarios";

export const metadata = { title: "Equipe" };

export default async function Page() {
  const ctx = await exigirContexto("COORDENADOR");
  const [usuarios, opcoes] = await Promise.all([listarUsuarios(ctx), opcoesCadastroUsuario(ctx)]);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Equipe</h1>
        <p className="text-sm text-muted-foreground">Cadastre, ative e desative os corretores da sua imobiliária.</p>
      </div>
      <GerenciarUsuarios
        perfilAtual="COORDENADOR"
        imobiliarias={opcoes.imobiliarias}
        correspondentes={[]}
        usuarios={usuarios.map((u) => ({
          id: u.id,
          nome: u.nome,
          email: u.email,
          telefone: u.telefone,
          creci: u.creci,
          ativo: u.ativo,
          imobiliariaId: u.imobiliariaId,
          correspondenteId: u.correspondenteId,
          imobiliaria: u.imobiliaria?.nomeFantasia ?? null,
          perfis: u.perfis.map((p) => p.perfil),
          leads: u._count.leadsResponsavel,
        }))}
      />
    </div>
  );
}

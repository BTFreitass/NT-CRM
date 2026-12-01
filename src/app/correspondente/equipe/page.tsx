import { exigirContexto } from "@/lib/auth";
import { listarUsuarios, opcoesCadastroUsuario } from "@/modules/usuarios/usuarios.service";
import { GerenciarUsuarios } from "@/components/usuarios/GerenciarUsuarios";

export const metadata = { title: "Equipe · Correspondente" };

export default async function CorrespondenteEquipePage() {
  const ctx = await exigirContexto("CORRESPONDENTE");
  const [usuarios, opcoes] = await Promise.all([listarUsuarios(ctx), opcoesCadastroUsuario(ctx)]);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Equipe do Correspondente</h1>
        <p className="text-sm text-muted-foreground">
          Cadastre, ative e desative os analistas e atendentes vinculados ao seu correspondente bancário.
        </p>
      </div>
      <GerenciarUsuarios
        perfilAtual="CORRESPONDENTE"
        imobiliarias={[]}
        correspondentes={opcoes.correspondentes}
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

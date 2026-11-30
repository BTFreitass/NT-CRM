import { exigirContexto } from "@/lib/auth";
import { listarImobiliarias } from "@/modules/imobiliarias/imobiliarias.service";
import { listarUsuarios, opcoesCadastroUsuario } from "@/modules/usuarios/usuarios.service";
import { GerenciarUsuarios } from "@/components/usuarios/GerenciarUsuarios";
import { GerenciarImobiliarias } from "@/components/usuarios/GerenciarImobiliarias";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata = { title: "Usuários e imobiliárias" };

export default async function Page() {
  const ctx = await exigirContexto("GESTOR");
  const [usuarios, opcoes, imobs] = await Promise.all([listarUsuarios(ctx), opcoesCadastroUsuario(ctx), listarImobiliarias(ctx)]);
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Usuários e imobiliárias</h1>
      <Tabs defaultValue="usuarios">
        <TabsList>
          <TabsTrigger value="usuarios">Usuários ({usuarios.length})</TabsTrigger>
          <TabsTrigger value="imobiliarias">Imobiliárias ({imobs.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="usuarios">
          <GerenciarUsuarios
            perfilAtual="GESTOR"
            imobiliarias={opcoes.imobiliarias}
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
        </TabsContent>
        <TabsContent value="imobiliarias">
          <GerenciarImobiliarias
            imobiliarias={imobs.map((i) => ({
              id: i.id,
              razaoSocial: i.razaoSocial,
              nomeFantasia: i.nomeFantasia,
              cnpj: i.cnpj,
              creci: i.creci,
              email: i.email,
              telefone: i.telefone,
              ativa: i.ativa,
              usuarios: i._count.usuarios,
              leads: i._count.leads,
            }))}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

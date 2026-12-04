import Link from "next/link";
import { notFound } from "next/navigation";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { formatarCpf, formatarData, formatarDataHora, formatarMoeda, formatarTelefone } from "@/lib/format";
import { PAINEIS } from "@/lib/paineis";
import { fichaPreCadastro } from "@/modules/precadastros/precadastros.service";
import { TIPOS_DOCUMENTO } from "@/modules/documentos/documentos.service";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SeletorSituacao } from "@/components/shared/SeletorSituacao";
import { PainelDocumentos } from "@/components/shared/PainelDocumentos";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Chat } from "@/components/shared/Chat";
import { mensagensParaChat } from "@/modules/mensagens/mensagens.service";
import { FormsPreCadastro } from "./FormsPreCadastro";
import { BotaoLinkDocumentos } from "./BotaoLinkDocumentos";

const n = (v: unknown) => (v === null || v === undefined ? "" : String(Number(v)).replace(".", ","));

export async function FichaPreCadastro({ perfil, id }: { perfil: Perfil; id: string }) {
  const ctx = await exigirContexto(perfil);
  const f = await fichaPreCadastro(ctx, id);
  if (!f) notFound();
  const { pc } = f;
  const mensagens = await mensagensParaChat(ctx, "PreCadastro", pc.id);
  const base = PAINEIS[perfil].rota;
  const encerrado = pc.situacao.finaliza || pc.situacao.cancela;

  return (
    <div className="grid gap-4">
      <Link href={`${base}/pre-cadastros`} className="text-sm text-muted-foreground hover:underline">
        ← Pré-cadastros
      </Link>
      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Pré-cadastro · análise de crédito</p>
              <h1 className="text-2xl font-semibold">{pc.pessoa.nome}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                <StatusBadge nome={pc.situacao.nome} cor={pc.situacao.cor} />
                <span className="text-muted-foreground">desde {formatarData(pc.criadoEm)}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="w-64">
                <SeletorSituacao perfil={perfil} entidade="PreCadastro" id={pc.id} atual={pc.situacaoId} situacoes={f.situacoes} bloqueado={encerrado} />
              </div>
              {!encerrado && <BotaoLinkDocumentos perfil={perfil} preCadastroId={pc.id} />}
            </div>
          </div>
          <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Cliente</p>
              <p>CPF {formatarCpf(pc.pessoa.cpf)}</p>
              <p className="text-muted-foreground">{formatarTelefone(pc.pessoa.telefone)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Empreendimento</p>
              <p>{pc.empreendimento.nome}</p>
              {pc.lead && (
                <Link href={`${base}/leads/${pc.lead.id}`} className="text-xs text-primary hover:underline">
                  Abrir lead
                </Link>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Corretor</p>
              <p>{pc.corretor.nome}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Correspondente / banco</p>
              <p>{pc.correspondente?.razaoSocial ?? "—"}</p>
              <p className="text-muted-foreground">{pc.banco ?? "banco não definido"}</p>
            </div>
          </div>
          {(pc.valorFinanciamento || pc.parecer) && (
            <div className="grid gap-2 rounded-md bg-muted/60 p-3 text-sm sm:grid-cols-4">
              <p>
                <span className="block text-xs text-muted-foreground">Financiamento</span>
                {formatarMoeda(pc.valorFinanciamento)}
              </p>
              <p>
                <span className="block text-xs text-muted-foreground">Avaliação</span>
                {formatarMoeda(pc.valorAvaliacao)}
              </p>
              <p>
                <span className="block text-xs text-muted-foreground">Prazo / taxa</span>
                {pc.prazoMeses ? `${pc.prazoMeses} meses` : "—"} {pc.taxaJuros ? `· ${Number(pc.taxaJuros).toLocaleString("pt-BR")}% a.a.` : ""}
              </p>
              <p className="sm:col-span-4">
                <span className="block text-xs text-muted-foreground">Parecer</span>
                {pc.parecer ?? "—"}
              </p>
            </div>
          )}
          {pc.reservas.length > 0 && (
            <p className="text-sm">
              Reservas vinculadas:{" "}
              {pc.reservas.map((r) => (
                <Link key={r.id} href={`${base}/reservas/${r.id}`} className="mr-2 text-primary hover:underline">
                  unidade {r.unidade.numero} ({r.situacao.nome})
                </Link>
              ))}
            </p>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="dados">
        <TabsList>
          <TabsTrigger value="dados">Dados financeiros</TabsTrigger>
          <TabsTrigger value="documentos">Documentos ({f.documentos.length})</TabsTrigger>
          <TabsTrigger value="mensagens">Mensagens ({mensagens.length})</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>
        <TabsContent value="dados">
          <FormsPreCadastro
            perfil={perfil}
            id={pc.id}
            correspondentes={f.correspondentes}
            podeParecer={f.podeParecer}
            dados={{
              correspondenteId: pc.correspondenteId ?? "",
              rendaComprovada: n(pc.rendaComprovada),
              fgts: n(pc.fgts),
              entradaDisponivel: n(pc.entradaDisponivel),
              banco: pc.banco ?? "",
              observacoes: pc.observacoes ?? "",
            }}
            parecer={{
              valorAvaliacao: n(pc.valorAvaliacao),
              valorFinanciamento: n(pc.valorFinanciamento),
              subsidio: n(pc.subsidio),
              prazoMeses: pc.prazoMeses ? String(pc.prazoMeses) : "",
              taxaJuros: n(pc.taxaJuros),
              parecer: pc.parecer ?? "",
            }}
          />
        </TabsContent>
        <TabsContent value="documentos">
          <Card>
            <CardContent>
              <PainelDocumentos
                perfil={perfil}
                entidade="PreCadastro"
                entidadeId={pc.id}
                tipos={TIPOS_DOCUMENTO}
                checklist={f.checklist}
                podeAvaliar={f.podeAvaliar}
                usuarioId={ctx.usuarioId}
                categoriaInicial={pc.pessoa.tipoPessoa === "PJ" ? "PJ" : "PF"}
                documentos={f.documentos.map((d) => ({
                  id: d.id,
                  tipo: d.tipo,
                  categoriaPessoa: d.categoriaPessoa,
                  nomeArquivo: d.nomeArquivo,
                  status: d.status,
                  motivoRecusa: d.motivoRecusa,
                  enviadoPor: d.enviadoPor.nome,
                  enviadoPorId: d.enviadoPorId,
                  criadoEm: d.criadoEm.toISOString(),
                  tamanho: d.tamanho,
                }))}
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="mensagens">
          <Card>
            <CardContent>
              <Chat perfil={perfil} entidade="PreCadastro" id={pc.id} usuarioId={ctx.usuarioId} iniciais={mensagens} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="historico">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Histórico</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 text-sm">
                {f.historico.map((h) => (
                  <li key={h.id} className="flex flex-wrap gap-x-2 border-b pb-2 last:border-0">
                    <span className="text-muted-foreground">{formatarDataHora(h.criadoEm)}</span>
                    <span className="font-medium">{h.usuario?.nome ?? "Sistema"}</span>
                    <span>
                      {h.campo}
                      {h.antes !== null && <span className="text-muted-foreground line-through"> {h.antes}</span>}
                      {h.depois !== null && <> → {h.depois}</>}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { formatarData, formatarDataHora, formatarMoeda } from "@/lib/format";
import { PAINEIS } from "@/lib/paineis";
import { fichaComissao } from "@/modules/comissoes/comissoes.service";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SeletorSituacao } from "@/components/shared/SeletorSituacao";
import { PainelDocumentos } from "@/components/shared/PainelDocumentos";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormNotaFiscal } from "./FormNotaFiscal";

export async function FichaComissao({ perfil, id }: { perfil: Perfil; id: string }) {
  const ctx = await exigirContexto(perfil);
  const f = await fichaComissao(ctx, id);
  if (!f) notFound();
  const { c } = f;
  const base = PAINEIS[perfil].rota;
  const encerrada = c.situacao.finaliza || c.situacao.cancela;
  const nome = c.beneficiario === "IMOBILIARIA" ? (c.imobiliaria?.nomeFantasia ?? "Imobiliária") : (c.corretor?.nome ?? "Corretor");
  return (
    <div className="grid gap-4">
      <Link href={`${base}/comissoes`} className="text-sm text-muted-foreground hover:underline">
        ← Comissões
      </Link>
      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Comissão · {c.beneficiario === "IMOBILIARIA" ? "imobiliária" : "corretor"}</p>
              <h1 className="text-2xl font-semibold">{nome}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                <StatusBadge nome={c.situacao.nome} cor={c.situacao.cor} />
                <span className="text-lg font-semibold">{formatarMoeda(c.valor)}</span>
                <span className="text-muted-foreground">
                  {Number(c.percentual).toLocaleString("pt-BR")}% de {formatarMoeda(c.valorBase)}
                </span>
              </div>
            </div>
            {perfil === "GESTOR" && (
              <div className="w-64">
                <SeletorSituacao perfil={perfil} entidade="Comissao" id={c.id} atual={c.situacaoId} situacoes={f.situacoes} bloqueado={encerrada} />
              </div>
            )}
          </div>
          <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Venda</p>
              <p>{c.reserva.pessoa.nome}</p>
              <Link href={`${base}/reservas/${c.reserva.id}`} className="text-xs text-primary hover:underline">
                {c.reserva.unidade.bloco.nome} · unidade {c.reserva.unidade.numero}
              </Link>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pré-requisitos</p>
              <p>{c.reserva.contratoAssinado ? "✓ contrato assinado" : "✗ contrato não assinado"}</p>
              <p>{!c.reserva.repasse ? "✓ sem repasse" : c.reserva.repasse.situacao.finaliza ? "✓ recurso liberado" : `✗ repasse em “${c.reserva.repasse.situacao.nome}”`}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Nota fiscal</p>
              <p>{c.notaFiscal ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pagamento</p>
              <p>{c.pagoEm ? `${formatarData(c.pagoEm)} · ${c.lote?.descricao ?? ""}` : "—"}</p>
              {c.regra && <p className="text-xs text-muted-foreground">Regra: {c.regra.nome}</p>}
            </div>
          </div>
          {c.observacoes && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{c.observacoes}</p>}
        </CardContent>
      </Card>
      {!encerrada && (perfil === "GESTOR" || c.beneficiario === "IMOBILIARIA") && perfil !== "CORRETOR" && <FormNotaFiscal perfil={perfil} id={c.id} atual={c.notaFiscal ?? ""} />}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Documentos (nota fiscal, recibo)</CardTitle>
        </CardHeader>
        <CardContent>
          <PainelDocumentos
            perfil={perfil}
            entidade="Comissao"
            entidadeId={c.id}
            tipos={["Nota fiscal", "Recibo", "Comprovante de pagamento", "Outro"]}
            checklist={[]}
            podeAvaliar={perfil === "GESTOR"}
            usuarioId={ctx.usuarioId}
            documentos={f.documentos.map((d) => ({
              id: d.id,
              tipo: d.tipo,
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
    </div>
  );
}

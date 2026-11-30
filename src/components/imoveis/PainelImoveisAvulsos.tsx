"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Copy, Home, Plus, Rss } from "lucide-react";
import type { FinalidadeImovel, StatusImovelAvulso } from "@/generated/prisma/enums";
import { formatarMoeda } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { alterarStatusImovelAction, criarImovelAvulsoAction } from "@/app/gestor/imoveis/actions";

export type ImovelUI = {
  id: string;
  codigo: string;
  titulo: string;
  tipo: string;
  finalidade: FinalidadeImovel;
  status: StatusImovelAvulso;
  valorVenda: number | null;
  valorLocacao: number | null;
  areaUtil: number | null;
  quartos: number;
  vagas: number;
  bairro: string;
  cidade: string;
  uf: string;
  proprietarioNome: string | null;
  publicarPortais: boolean;
  captadorNome: string | null;
};

export function PainelImoveisAvulsos({
  slug,
  podeAlterarStatus,
  imoveis,
}: {
  slug: string;
  podeAlterarStatus: boolean;
  imoveis: ImovelUI[];
}) {
  const [pendente, startTransition] = useTransition();
  const [codigo, setCodigo] = useState("");
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState("Apartamento");
  const [finalidade, setFinalidade] = useState<FinalidadeImovel>("VENDA");
  const [valorVenda, setValorVenda] = useState("");
  const [valorLocacao, setValorLocacao] = useState("");
  const [areaUtil, setAreaUtil] = useState("");
  const [quartos, setQuartos] = useState("2");
  const [vagas, setVagas] = useState("1");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("Aracaju");
  const [uf, setUf] = useState("SE");
  const [proprietarioNome, setProprietarioNome] = useState("");
  const [publicarPortais, setPublicarPortais] = useState(true);

  function copiarFeedXml() {
    const url = `${window.location.origin}/api/portais/xml/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success("URL do Feed XML (ZAP / VivaReal / OLX) copiada!");
  }

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await criarImovelAvulsoAction({
        codigo,
        titulo,
        tipo,
        finalidade,
        valorVenda,
        valorLocacao,
        areaUtil,
        quartos,
        vagas,
        bairro,
        cidade,
        uf,
        proprietarioNome,
        publicarPortais,
      });
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Imóvel avulso cadastrado!");
      setCodigo("");
      setTitulo("");
      setValorVenda("");
      setValorLocacao("");
      setBairro("");
      setProprietarioNome("");
    });
  }

  return (
    <div className="grid gap-6">
      {/* Feed XML para Portais */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-2.5 text-sm">
            <Rss className="size-4 text-primary" />
            <div>
              <p className="font-medium">Integração XML para Portais (ZAP Imóveis · VivaReal · OLX)</p>
              <code className="text-xs text-muted-foreground">/api/portais/xml/{slug}</code>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={copiarFeedXml}>
            <Copy className="size-3.5" /> Copiar link XML
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 h-fit">
          <CardHeader>
            <CardTitle className="text-base">Captar imóvel avulso / revenda</CardTitle>
            <CardDescription>Cadastre imóveis de terceiros para venda ou locação.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={salvar} className="grid gap-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Código</Label>
                  <Input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="AP-204" required />
                </div>
                <div className="col-span-2 grid gap-1">
                  <Label className="text-xs">Tipo</Label>
                  <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="flex h-9 rounded-md border bg-background px-2 text-sm">
                    {["Apartamento", "Casa", "Cobertura", "Terreno", "Sala Comercial", "Galpão"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Título do anúncio</Label>
                <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Apartamento 3/4 reformado na Atalaia" required />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Finalidade</Label>
                  <select
                    value={finalidade}
                    onChange={(e) => setFinalidade(e.target.value as FinalidadeImovel)}
                    className="flex h-9 rounded-md border bg-background px-2 text-sm"
                  >
                    <option value="VENDA">Venda</option>
                    <option value="LOCACAO">Locação</option>
                    <option value="AMBOS">Venda + Locação</option>
                  </select>
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Venda (R$)</Label>
                  <Input value={valorVenda} onChange={(e) => setValorVenda(e.target.value)} placeholder="450000" />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Locação (R$)</Label>
                  <Input value={valorLocacao} onChange={(e) => setValorLocacao(e.target.value)} placeholder="2500" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Área (m²)</Label>
                  <Input value={areaUtil} onChange={(e) => setAreaUtil(e.target.value)} placeholder="85" />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Quartos</Label>
                  <Input type="number" min={0} value={quartos} onChange={(e) => setQuartos(e.target.value)} />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Vagas</Label>
                  <Input type="number" min={0} value={vagas} onChange={(e) => setVagas(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2">
                <div className="col-span-2 grid gap-1">
                  <Label className="text-xs">Bairro</Label>
                  <Input value={bairro} onChange={(e) => setBairro(e.target.value)} placeholder="Jardins" required />
                </div>
                <div className="col-span-2 grid gap-1">
                  <Label className="text-xs">Cidade</Label>
                  <Input value={cidade} onChange={(e) => setCidade(e.target.value)} required />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">UF</Label>
                  <Input maxLength={2} value={uf} onChange={(e) => setUf(e.target.value)} required />
                </div>
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Proprietário (opcional)</Label>
                <Input value={proprietarioNome} onChange={(e) => setProprietarioNome(e.target.value)} placeholder="Nome do proprietário" />
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={publicarPortais} onChange={(e) => setPublicarPortais(e.target.checked)} />
                Publicar no feed XML dos portais (ZAP / VivaReal / OLX)
              </label>
              <Button type="submit" disabled={pendente}>
                <Plus className="size-4" /> Cadastrar imóvel
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-3 lg:col-span-7 content-start">
          {imoveis.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">Nenhum imóvel avulso cadastrado.</CardContent>
            </Card>
          ) : (
            imoveis.map((im) => (
              <Card key={im.id}>
                <CardContent className="grid gap-2 py-4 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold flex items-center gap-2">
                        <Home className="size-4 text-primary" />
                        <span className="font-mono text-xs text-muted-foreground">{im.codigo}</span>
                        {im.titulo}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {im.tipo} · {im.bairro}, {im.cidade}/{im.uf} · {im.quartos} qts · {im.vagas} vaga(s)
                        {im.areaUtil ? ` · ${im.areaUtil} m²` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {im.publicarPortais && <Badge variant="outline">XML Portais</Badge>}
                      <Badge variant={im.status === "DISPONIVEL" ? "default" : "secondary"}>{im.status}</Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex gap-3 text-sm font-semibold">
                      {im.valorVenda && <span>Venda: {formatarMoeda(im.valorVenda)}</span>}
                      {im.valorLocacao && <span>Locação: {formatarMoeda(im.valorLocacao)}/mês</span>}
                    </div>
                    {podeAlterarStatus && (
                      <select
                        value={im.status}
                        disabled={pendente}
                        onChange={(e) =>
                          startTransition(async () => {
                            const r = await alterarStatusImovelAction(im.id, e.target.value as StatusImovelAvulso);
                            if (!r.ok) toast.error(r.erro);
                          })
                        }
                        className="h-8 rounded-md border bg-background px-2 text-xs"
                      >
                        {["DISPONIVEL", "RESERVADO", "VENDIDO", "ALUGADO", "INATIVO"].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ChevronDown, Loader2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { atualizarLeadAction, criarLeadAction, verificarDuplicidadeAction } from "@/app/actions/leads";
import { dadosLeadSchema, ESTADOS_CIVIS, novoLeadSchema, novoLeadSemEmpreendimentoSchema, ORIGENS } from "@/modules/leads/leads.schema";
import { apenasDigitos } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Entrada = z.input<typeof novoLeadSchema>;
const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs";

export type ValoresLead = Partial<Record<keyof Entrada, string>>;

export function FormLead({
  perfil,
  base,
  modo,
  leadId,
  inicial,
  empreendimentos,
  corretores,
  empreendimentoOpcional = false,
}: {
  perfil: Perfil;
  base: string;
  modo: "novo" | "editar";
  leadId?: string;
  inicial?: ValoresLead;
  empreendimentos: { id: string; nome: string }[];
  corretores?: { id: string; nome: string }[];
  /** Painel Consórcio: lead sem empreendimento é permitido. */
  empreendimentoOpcional?: boolean;
}) {
  const router = useRouter();
  const [mais, setMais] = useState(modo === "editar");
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [pendente, startTransition] = useTransition();

  const schema = modo === "novo" ? (empreendimentoOpcional ? novoLeadSemEmpreendimentoSchema : novoLeadSchema) : dadosLeadSchema;
  const form = useForm<Entrada>({
    resolver: zodResolver(schema as typeof novoLeadSchema),
    defaultValues: {
      origem: "Cadastro manual",
      empreendimentoId: empreendimentos.length === 1 ? empreendimentos[0].id : "",
      ...inicial,
    } as Entrada,
  });
  const { register, formState, setValue, getValues } = form;
  const e = formState.errors as Record<string, { message?: string } | undefined>;

  async function checarDuplicidade() {
    if (modo !== "novo") return;
    const { telefone, email, cpf } = getValues();
    const tel = apenasDigitos(String(telefone ?? ""));
    if (tel.length < 10 && !email && !cpf) return;
    const r = await verificarDuplicidadeAction(perfil, { telefone: tel, email: String(email ?? ""), cpf: String(cpf ?? "") });
    setAviso(r.ok && r.data.existe ? r.data.mensagem : "");
  }

  async function buscarCep() {
    const cep = apenasDigitos(String(getValues("cep") ?? ""));
    if (cep.length !== 8) return;
    setBuscandoCep(true);
    try {
      const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const d = await resp.json();
      if (d.erro) toast.error("CEP não encontrado.");
      else {
        setValue("endereco", d.logradouro || "");
        setValue("bairro", d.bairro || "");
        setValue("cidade", d.localidade || "");
        setValue("uf", d.uf || "");
      }
    } catch {
      toast.error("Não foi possível consultar o CEP agora.");
    } finally {
      setBuscandoCep(false);
    }
  }

  const enviar = form.handleSubmit((dados) =>
    startTransition(async () => {
      setErro(null);
      if (modo === "novo") {
        const r = await criarLeadAction(perfil, dados);
        if (!r.ok) return setErro(r.erro);
        toast.success(r.data.pessoaReaproveitada ? "Lead criado. A pessoa já existia e o cadastro foi reaproveitado." : "Lead criado.");
        router.push(`${base}/leads/${r.data.id}`);
      } else {
        const r = await atualizarLeadAction(perfil, leadId!, dados);
        if (!r.ok) return setErro(r.erro);
        toast.success("Dados salvos.");
        router.refresh();
      }
    }),
  );

  const campo = (nome: keyof Entrada, rotulo: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`f-${nome}`}>{rotulo}</Label>
      <Input id={`f-${nome}`} {...register(nome)} {...props} />
      {e[nome]?.message && <p className="text-xs text-destructive">{e[nome]?.message}</p>}
    </div>
  );

  return (
    <form onSubmit={enviar} className="grid gap-5" noValidate>
      {erro && (
        <Alert variant="destructive">
          <AlertDescription>{erro}</AlertDescription>
        </Alert>
      )}
      {aviso && (
        <Alert>
          <TriangleAlert />
          <AlertDescription>{aviso}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor="f-tipoPessoa">Tipo de cliente (Pessoa Física / Jurídica)</Label>
          <select id="f-tipoPessoa" className={sel} {...register("tipoPessoa")}>
            <option value="PF">Pessoa Física (PF · CPF)</option>
            <option value="PJ">Pessoa Jurídica (PJ · CNPJ)</option>
          </select>
        </div>
        {campo("nome", "Nome / Contato *", { autoFocus: modo === "novo" })}
        {campo("telefone", "Telefone *", { inputMode: "tel", placeholder: "(79) 99999-0000", onBlur: checarDuplicidade })}
        {campo("razaoSocial", "Razão Social (para PJ)", { placeholder: "Opcional para Pessoa Física" })}
        {campo("cnpj", "CNPJ (para PJ)", { inputMode: "numeric", placeholder: "00.000.000/0001-00" })}
        {campo("email", "E-mail", { type: "email", onBlur: checarDuplicidade })}
        <div className="grid gap-1.5">
          <Label htmlFor="f-empreendimentoId">Empreendimento{modo === "novo" && !empreendimentoOpcional ? " *" : ""}</Label>
          <select id="f-empreendimentoId" className={sel} {...register("empreendimentoId")}>
            <option value="">{empreendimentoOpcional ? "Nenhum (opcional)" : "Selecione…"}</option>
            {empreendimentos.map((x) => (
              <option key={x.id} value={x.id}>
                {x.nome}
              </option>
            ))}
          </select>
          {e.empreendimentoId?.message && <p className="text-xs text-destructive">{e.empreendimentoId.message}</p>}
        </div>
        {modo === "novo" && corretores && (
          <div className="grid gap-1.5">
            <Label htmlFor="f-corretorId">Corretor responsável</Label>
            <select id="f-corretorId" className={sel} {...register("corretorId")}>
              <option value="">{perfil === "GESTOR" ? "Sem corretor (distribuir depois)" : "Selecione…"}</option>
              {corretores.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <button type="button" className="flex w-fit items-center gap-1 text-sm font-medium text-primary" onClick={() => setMais(!mais)}>
        <ChevronDown className={cn("size-4 transition", mais && "rotate-180")} /> Mais informações
      </button>

      {mais && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="grid gap-1.5">
            <Label htmlFor="f-origem">Origem</Label>
            <select id="f-origem" className={sel} {...register("origem")}>
              {[...new Set([...(inicial?.origem ? [inicial.origem] : []), ...ORIGENS])].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          {campo("midia", "Mídia", { placeholder: "Meta, Google, Portal…" })}
          {campo("pdv", "PDV", { placeholder: "Estande, plantão…" })}
          {campo("tags", "Tags (separadas por vírgula)", { placeholder: "MCMV, FGTS" })}
          {campo("cpf", "CPF", { inputMode: "numeric", onBlur: checarDuplicidade })}
          {campo("rendaFamiliar", "Renda familiar (R$)", { inputMode: "decimal", placeholder: "5.000,00" })}
          <div className="grid gap-1.5">
            <Label htmlFor="f-estadoCivil">Estado civil</Label>
            <select id="f-estadoCivil" className={sel} {...register("estadoCivil")}>
              <option value="">—</option>
              {[...new Set([...(inicial?.estadoCivil ? [inicial.estadoCivil] : []), ...ESTADOS_CIVIS])].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          {campo("profissao", "Profissão")}
          {campo("nascimento", "Nascimento", { type: "date" })}
          <div className="grid gap-1.5">
            <Label htmlFor="f-cep">CEP</Label>
            <div className="relative">
              <Input id="f-cep" inputMode="numeric" placeholder="49000-000" {...register("cep", { onBlur: buscarCep })} />
              {buscandoCep && <Loader2 className="absolute right-2 top-2.5 size-4 animate-spin text-muted-foreground" />}
            </div>
            {e.cep?.message && <p className="text-xs text-destructive">{e.cep.message}</p>}
          </div>
          <div className="sm:col-span-2">{campo("endereco", "Endereço")}</div>
          {campo("numero", "Número")}
          {campo("bairro", "Bairro")}
          <div className="grid grid-cols-[1fr_4.5rem] gap-2">
            {campo("cidade", "Cidade")}
            {campo("uf", "UF", { maxLength: 2 })}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={pendente}>
          {pendente && <Loader2 className="animate-spin" />} {modo === "novo" ? "Cadastrar lead" : "Salvar dados"}
        </Button>
        {modo === "novo" && (
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

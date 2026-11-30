import type { resumoPdv } from "@/modules/pdv/pdv.service";
import type { ResumoPdvUI } from "./PainelPdv";

export function serializarResumoPdv(r: Awaited<ReturnType<typeof resumoPdv>>): ResumoPdvUI {
  return {
    corretorDaVez: r.corretorDaVez
      ? {
          id: r.corretorDaVez.id,
          corretorNome: r.corretorDaVez.corretor.nome,
          empreendimentoNome: r.corretorDaVez.empreendimento?.nome ?? null,
          atendimentos: r.corretorDaVez.atendimentos,
        }
      : null,
    plantoesAtivos: r.plantoesAtivos.map((p) => ({
      id: p.id,
      corretorId: p.corretorId,
      corretorNome: p.corretor.nome,
      empreendimentoNome: p.empreendimento?.nome ?? null,
      status: p.status,
      posicao: p.posicao,
      atendimentos: p.atendimentos,
      checkInEm: p.checkInEm.toISOString(),
    })),
    corretoresForaDoPlantao: r.corretoresForaDoPlantao.map((c) => ({ id: c.id, nome: c.nome })),
    todosCorretores: r.todosCorretores.map((c) => ({ id: c.id, nome: c.nome })),
    empreendimentos: r.empreendimentos,
    visitasHoje: r.visitasHoje.map((v) => ({
      id: v.id,
      pessoaNome: v.pessoa.nome,
      telefone: v.pessoa.telefone,
      corretorNome: v.corretor?.nome ?? null,
      empreendimentoNome: v.empreendimento?.nome ?? null,
      criadoEm: v.criadoEm.toISOString(),
    })),
  };
}

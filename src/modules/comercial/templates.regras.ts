export const TEMPLATES_WHATSAPP_PADRAO = [
  {
    id: "padrao-boas-vindas",
    titulo: "Boas-vindas",
    texto: "Olá {{nome}}! Sou {{corretor}} da equipe comercial. Recebi seu interesse no {{empreendimento}} e já separei as melhores opções para você. Podemos conversar agora?",
  },
  {
    id: "padrao-visita",
    titulo: "Convidar para visita",
    texto: "Oi {{nome}}, tudo bem? Gostaria de agendar uma visita ao decorado do {{empreendimento}} esta semana? Posso reservar o melhor horário para você!",
  },
  {
    id: "padrao-simulacao",
    titulo: "Oferecer simulação",
    texto: "Olá {{nome}}! Posso montar uma simulação de financiamento sem compromisso para o {{empreendimento}} (com entrada facilitada e uso de FGTS). Qual faixa de parcela fica ideal para você?",
  },
  {
    id: "padrao-followup",
    titulo: "Retorno (follow-up)",
    texto: "Oi {{nome}}, passando para saber se conseguiu avaliar as condições do {{empreendimento}}. Se tiver qualquer dúvida, estou à disposição!",
  },
];

export function renderizarTemplateMensagem(
  texto: string,
  vars: { nome: string; empreendimento: string; corretor: string },
): string {
  return texto
    .replace(/\{\{\s*nome\s*\}\}/gi, vars.nome)
    .replace(/\{\{\s*empreendimento\s*\}\}/gi, vars.empreendimento)
    .replace(/\{\{\s*corretor\s*\}\}/gi, vars.corretor);
}

export function montarLinkWhatsApp(telefone: string, mensagem: string): string {
  const digitos = telefone.replace(/\D/g, "");
  const e164 = digitos.startsWith("55") ? digitos : `55${digitos}`;
  return `https://wa.me/${e164}?text=${encodeURIComponent(mensagem)}`;
}

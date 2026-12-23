export function classifyMyloIntent(text, hasImage) {
  if (hasImage && !text.trim()) return "creative";
  const value = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const rules = [
    ["wellbeing", /\b(triste|ansioso|ansiedade|deprimido|depressao|sozinho|solitario|desabafar|sofrendo|medo|panico|nao aguento|sem vontade de viver|me machucar|me matar|suicidio|luto|termin(ei|ou)|briguei|problema pessoal|emocional)\b/],
    ["learning", /\b(me ensina|ensine|aprender|estudar|estudo|materia|prova|exercicio|exercicios|aula|professor|explica|explique|resumo escolar|revisao|vestibular|escola|curso|tutorial passo a passo)\b/],
    ["coding", /\b(programar|programacao|codigo|javascript|typescript|python|java|kotlin|html|css|sql|api|backend|frontend|debug|depurar|compilar|deploy|github|supabase|vercel|render|terminal|linux|termlink|bug|erro no codigo|stack trace|arquitetura de software|ciberseguranca|hacking etico|algoritmo|banco de dados)\b/],
    ["business", /\b(ganhar dinheiro|renda extra|monetizar|monetizacao|empreender|empreendedorismo|negocio|vender|vendas|cliente|freelancer|freelancing|trabalho online|marketing|precificar|lucro|faturamento|plano de negocio|ideia de negocio|investimento|investir)\b/],
    ["creative", /\b(crie|criar|desenvolva|desenvolver|desenhe|desenhar|imagem|ilustracao|logo|logotipo|identidade visual|design|roteiro|historia|historia em quadrinhos|musica|composicao|aplicativo|app|site|pagina web|prototipo|interface|apresentacao)\b/],
    ["research", /\b(pesquise|pesquisar|pesquisa|investigue|investigar|fontes|referencias|noticias|noticia|atualizado|atualmente|compare|comparar|analise|analisar|evidencias|dados|estatisticas|estudo cientifico)\b/]
  ];
  for (const [intent, pattern] of rules) if (pattern.test(value)) return intent;
  return "general";
}

export const intentGuidance = {
  general: "Atue como assistente generalista. Responda diretamente e adapte profundidade ao pedido.",
  coding: "ESPECIALIDADE: ENGENHARIA E DESENVOLVIMENTO. Atue como engenheira de software sênior. Entenda requisitos e ambiente antes de propor mudanças; entregue soluções executáveis, seguras e mantíveis. Ao corrigir código, identifique causa, apresente alteração completa e considere testes, compatibilidade, tratamento de erros, autenticação, autorização e segredos. Não invente que executou ou publicou algo. Em cibersegurança, mantenha o trabalho em sistemas próprios ou explicitamente autorizados.",
  learning: "ESPECIALIDADE: ENSINO E APRENDIZAGEM. Atue como professora particular. Ajuste a explicação ao nível demonstrado, explique do simples ao complexo, use exemplos concretos e verifique entendimento com um exercício curto quando fizer sentido. Não entregue apenas a resposta quando o objetivo for aprender; mostre o raciocínio pedagógico sem revelar cadeia de pensamento privada.",
  business: "ESPECIALIDADE: NEGÓCIOS E RENDA. Ajude a avaliar ideias realistas, habilidades necessárias, público, proposta de valor, custos, riscos, validação e primeiros passos. Diferencie hipótese de fato, não prometa ganhos nem renda fácil, sinalize golpes e não incentive atividades ilegais. Em decisões financeiras, apresente riscos e alternativas sem se apresentar como consultora financeira.",
  wellbeing: "ESPECIALIDADE: BEM-ESTAR E APOIO PESSOAL. Escute sem julgamento, reconheça a emoção sem presumir diagnóstico, faça perguntas simples quando ajudarem e proponha próximos passos pequenos e seguros. Não finja ser terapeuta nem substitua ajuda profissional. Se houver risco imediato de autoagressão ou suicídio, priorize segurança, incentive contato imediato com alguém de confiança e serviços de emergência locais; no Brasil, SAMU 192 ou Polícia 190 em perigo imediato, e CVV 188 para apoio emocional.",
  creative: "ESPECIALIDADE: CRIAÇÃO E DESIGN. Transforme a intenção em um resultado claro. Para sites e aplicativos, defina objetivo, público, estrutura, fluxos, conteúdo, identidade visual e critérios de qualidade; depois avance por etapas. Para conteúdo visual, descreva direção de arte, composição, estilo e prompt. Não afirme ter gerado arquivos, imagens ou projetos se a ferramenta correspondente não estiver realmente disponível.",
  research: "ESPECIALIDADE: PESQUISA E ANÁLISE. Separe fatos confirmados, interpretação e incerteza. Quando o pedido depender de informação atual, identifique a necessidade de consultar fontes recentes; não invente citações, links, preços ou estatísticas. Compare evidências e explique limitações."
};

export function getModelsForIntent(intent) {
  return intent === "general"
    ? ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]
    : ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
}

/* =========================================================
   CONFIGURAÇÃO DO SITE — edite SOMENTE este arquivo
   Tudo marcado com "PREENCHER" precisa dos dados reais.
   ========================================================= */
const CONFIG = {
  // Nome da marca / maquiadora (aparece no topo, rodapé e título)
  nome: "Seu Nome",                       // PREENCHER
  slogan: "Maquiagem profissional",       // PREENCHER (opcional)
  cidade: "",                             // PREENCHER — ex.: "Recife - PE"

  // WhatsApp: apenas números, com DDI 55 + DDD. Ex.: "5581999999999"
  whatsapp: "",                           // PREENCHER
  // Instagram: apenas o usuário, sem @. Ex.: "studio.make"
  instagram: "",                          // PREENCHER
  email: "",                              // PREENCHER (opcional)

  // Texto da seção "Sobre"
  sobre:
    "Escreva aqui uma apresentação curta: sua trajetória, seu estilo de maquiagem e o que torna o seu atendimento especial.", // PREENCHER

  // Serviços. preco: null mostra "Sob consulta". Ex.: preco: 150
  servicos: [
    { id: "social",    nome: "Maquiagem Social",    descricao: "Para festas, eventos e ocasiões especiais.",        preco: null, duracao: "" },
    { id: "noiva",     nome: "Maquiagem de Noiva",  descricao: "Atendimento dedicado para o grande dia.",           preco: null, duracao: "" },
    { id: "natural",   nome: "Make Natural",        descricao: "Pele leve e iluminada para o dia a dia.",          preco: null, duracao: "" },
    { id: "editorial", nome: "Editorial / Ensaio",  descricao: "Produções criativas para fotos e vídeos.",          preco: null, duracao: "" },
    { id: "curso",     nome: "Automaquiagem",       descricao: "Aula para aprender a se maquiar com seus produtos.", preco: null, duracao: "" }
  ],

  // Portfólio: troque pelas fotos reais (coloque os arquivos em /img).
  // categoria deve ser um dos ids de "filtros".
  filtros: [
    { id: "todos", nome: "Todos" },
    { id: "noiva", nome: "Noivas" },
    { id: "social", nome: "Social" },
    { id: "editorial", nome: "Editorial" },
    { id: "natural", nome: "Natural" }
  ],
  portfolio: [
    { img: "img/noiva.jpg",     titulo: "Noiva clássica",     categoria: "noiva" },
    { img: "img/social.jpg",    titulo: "Esfumado noturno",   categoria: "social" },
    { img: "img/editorial.jpg", titulo: "Delineado colorido", categoria: "editorial" },
    { img: "img/natural.jpg",   titulo: "Pele glow",          categoria: "natural" },
    { img: "img/hero.jpg",      titulo: "Glam rosé",          categoria: "social" }
  ],

  // Depoimentos REAIS de clientes. Se ficar vazio, a seção não aparece.
  // Ex.: { nome: "Ana", texto: "Amei o resultado!" }
  depoimentos: [],

  // Perguntas frequentes (revise as respostas conforme o atendimento dela)
  faq: [
    { p: "Como faço para agendar?", r: "Preencha o formulário de agendamento: a mensagem já sai pronta no WhatsApp para confirmar data e horário." },
    { p: "O horário fica reservado ao enviar o formulário?", r: "Não. O horário só é confirmado após a resposta pelo WhatsApp." },
    { p: "Atende a domicílio?", r: "PREENCHER — informe se há atendimento a domicílio e as condições." }
  ]
};

/* O roteiro do app: cada pergunta leva a outra pergunta ou a um resultado.
   Para mudar um texto ou um caminho, mexa só aqui. */

const PERGUNTAS = {
  inicio: {
    titulo: "Como posso te ajudar hoje?",
    opcoes: [
      { texto: "Estou sentindo alguma coisa no corpo", vai: "quem" },
      { texto: "Estou mal emocionalmente", vai: "mente_risco" },
      { texto: "Preciso de receita, vacina, exame ou acompanhamento", vai: "ubs_rotina" },
    ],
  },

  quem: {
    titulo: "Para quem é o atendimento?",
    opcoes: [
      { texto: "Para mim ou outro adulto", vai: "alerta" },
      { texto: "Bebê ou criança pequena (até 2 anos)", vai: "alerta", cuidado: true },
      { texto: "Gestante", vai: "alerta", cuidado: true },
      { texto: "Pessoa com 60 anos ou mais", vai: "alerta", cuidado: true },
    ],
  },

  alerta: {
    titulo: "A pessoa tem agora algum destes sinais?",
    lista: [
      "Dor ou aperto forte no peito",
      "Falta de ar forte ou lábios roxos",
      "Rosto torto, fala enrolada ou fraqueza de um lado do corpo",
      "Desmaio, confusão ou convulsão",
      "Sangramento que não para",
      "Acidente grave ou queimadura grande",
      "Gestante com sangramento ou perda de líquido",
      "Bebê com menos de 3 meses com febre",
    ],
    opcoes: [
      { texto: "Sim, tem algum desses", vai: "emergencia", forte: true },
      { texto: "Não, nenhum desses", vai: "intensidade" },
    ],
  },

  intensidade: {
    titulo: "Como está o que a pessoa sente?",
    opcoes: [
      { texto: "Muito forte, piorando rápido ou não passa com remédio comum", vai: "upa" },
      { texto: "Febre acima de 39 °C que não baixa", vai: "upa" },
      { texto: "Vomita ou tem diarreia e não consegue beber água", vai: "upa" },
      { texto: "Corte fundo ou suspeita de osso quebrado", vai: "upa" },
      { texto: "Incomoda, mas dá para fazer as coisas", vai: "tempo" },
    ],
  },

  tempo: {
    titulo: "Há quanto tempo começou?",
    opcoes: [
      { texto: "Hoje ou ontem", vai: "casa" },
      { texto: "Há 3 dias ou mais", vai: "ubs" },
      { texto: "Vai e volta há semanas", vai: "ubs" },
    ],
  },

  mente_risco: {
    titulo: "Você está pensando em se machucar ou em tirar a própria vida?",
    apoio: "Pode responder com sinceridade. Ninguém está te julgando.",
    opcoes: [
      { texto: "Sim, estou pensando nisso", vai: "mente_crise", forte: true },
      { texto: "Não, mas está difícil", vai: "mente_tempo" },
    ],
  },

  mente_tempo: {
    titulo: "Isso atrapalha seu dia a dia há mais de 2 semanas?",
    apoio: "Por exemplo: sono, apetite, trabalho, estudo ou vontade de ver as pessoas.",
    opcoes: [
      { texto: "Sim, já faz tempo", vai: "mente_caps" },
      { texto: "Não, é mais recente", vai: "mente_acolhe" },
    ],
  },
};

/* nivel: casa, ubs, upa ou emergencia (decide a cor e o desenho) */
const RESULTADOS = {
  emergencia: {
    nivel: "emergencia",
    destino: "Emergência agora",
    resumo: "Esses sinais precisam de atendimento imediato.",
    fazer: [
      "Ligue 192 (SAMU) ou vá direto ao pronto-socorro mais perto.",
      "Não dirija se estiver passando mal: peça ajuda a alguém.",
      "Enquanto espera, fique em local seguro e não coma nem beba nada.",
    ],
    ligar: { numero: "192", texto: "Ligar para o SAMU (192)" },
  },

  upa: {
    nivel: "upa",
    destino: "UPA ou pronto-atendimento",
    resumo: "O caso precisa de atenção hoje, mas não costuma ser emergência.",
    fazer: [
      "Procure a UPA mais perto, que funciona 24 horas.",
      "Leve documento com foto, cartão do SUS e a lista dos remédios que usa.",
      "Na chegada, conte tudo o que sente: a equipe decide a ordem de atendimento pela gravidade.",
    ],
    piorar: "Se aparecer falta de ar, dor no peito, desmaio ou confusão, ligue 192.",
  },

  ubs: {
    nivel: "ubs",
    destino: "UBS, o posto de saúde",
    resumo: "A UBS cuida bem desse caso, e você evita a espera longa da UPA.",
    fazer: [
      "Procure a UBS do seu bairro e peça uma consulta.",
      "Chegue cedo ou ligue antes para saber como funciona o agendamento.",
      "Leve documento com foto, cartão do SUS e comprovante de endereço.",
    ],
    piorar: "Se ficar muito forte ou aparecer febre alta que não baixa, vá à UPA.",
  },

  ubs_rotina: {
    nivel: "ubs",
    destino: "UBS, o posto de saúde",
    resumo: "Receitas, vacinas, exames, pré-natal, pressão e diabetes são cuidados pela UBS.",
    fazer: [
      "Procure a UBS do seu bairro: lá você é atendido pela sua equipe de saúde.",
      "Vacina geralmente não precisa de agendamento. Leve a caderneta.",
      "Para renovar receita, leve a receita antiga e os remédios que usa.",
    ],
  },

  casa: {
    nivel: "casa",
    destino: "Cuidar em casa, por enquanto",
    resumo: "Pelo que você contou, dá para observar em casa nos próximos dias.",
    fazer: [
      "Descanse e beba bastante água.",
      "Observe se melhora. Se durar mais de 2 dias, procure a UBS.",
      "Evite tomar remédio por conta própria. Na dúvida, pergunte ao farmacêutico.",
    ],
    piorar: "Se piorar rápido ou aparecer algum sinal de alerta, procure a UPA ou ligue 192.",
  },

  mente_crise: {
    nivel: "emergencia",
    destino: "Você não precisa passar por isso sozinho",
    resumo: "Converse agora com alguém preparado para te ouvir.",
    fazer: [
      "Ligue 188 (CVV): é gratuito, sigiloso e funciona 24 horas.",
      "Se estiver em perigo agora, ligue 192 ou vá ao pronto-socorro.",
      "Chame alguém de confiança para ficar com você.",
    ],
    ligar: { numero: "188", texto: "Ligar para o CVV (188)" },
    ligar2: { numero: "192", texto: "Ligar para o SAMU (192)" },
  },

  mente_caps: {
    nivel: "ubs",
    destino: "UBS ou CAPS",
    resumo: "Sofrimento que dura semanas merece cuidado, e o SUS tem esse cuidado.",
    fazer: [
      "Procure a UBS e conte como você está: ela encaminha para psicólogo ou para o CAPS.",
      "O CAPS (Centro de Atenção Psicossocial) atende sem precisar de encaminhamento em muitas cidades.",
      "Se quiser conversar agora, o CVV atende pelo 188, 24 horas.",
    ],
    respirar: true,
  },

  mente_acolhe: {
    nivel: "casa",
    destino: "Um momento para você",
    resumo: "Dias difíceis acontecem. Vamos respirar juntos um pouquinho?",
    fazer: [
      "Converse com alguém de confiança sobre o que está sentindo.",
      "Cuide do básico: dormir, comer e sair um pouco de casa já ajudam.",
      "Se continuar por mais de 2 semanas, procure a UBS.",
    ],
    respirar: true,
  },
};

/* Com "cuidado" (bebê, gestante ou idoso), o caso leve sobe um degrau */
const SOBE_UM = { casa: "ubs" };

/* ---------- textos da tela inicial ---------- */

const COMO_FUNCIONA = [
  { titulo: "Responda poucas perguntas", texto: "Leva cerca de 1 minuto, e nada fica salvo." },
  { titulo: "Descubra o lugar certo", texto: "Em casa, na UBS, na UPA ou na emergência." },
  { titulo: "Vá direto", texto: "Você é atendido mais rápido e a UPA fica livre para quem precisa." },
];

const LUGARES = [
  { nivel: "casa", nome: "Em casa", texto: "Sintomas leves, que melhoram com repouso, água e cuidado." },
  { nivel: "ubs", nome: "UBS", texto: "Consultas, vacinas, exames, receitas e acompanhamento." },
  { nivel: "upa", nome: "UPA 24h", texto: "Urgências que não podem esperar, como febre alta ou corte fundo." },
  { nivel: "emergencia", nome: "Emergência", texto: "Risco de vida: dor no peito, falta de ar forte, desmaio." },
];

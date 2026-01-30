// Dados simulados para o aplicativo
const EscolaDeBolso = {
  dados: null,

  // ===============================
  // CONFIG (FALTAS + CONSELHO)
  // ===============================
  LIMITE_ALERTA_PERCENT: 30, // regra: >= 30% do limite permitido
  STORAGE_PREFIX_CONSELHO: "conselho_notificado_aluno_",

  // Inicializar dados no localStorage se não existirem
  init: function () {
    if (!localStorage.getItem("escolaDeBolsoData")) {
      const initialData = {
        alunos: [
          { id: 1, nome: "Rebeca Silva", turma: "2º ano do ensino médio", humor: "tedio", presenca: [true, true, true, false, true], limiteFaltasPermitido: 60 },
          { id: 2, nome: "Carlos Mendes", turma: "3º ano do ensino médio", humor: "alegria", presenca: [true, true, true, true, true], limiteFaltasPermitido: 60 },
          { id: 3, nome: "Ana Paula Costa", turma: "1º ano do ensino médio", humor: "tristeza", presenca: [true, false, true, true, false], limiteFaltasPermitido: 60 },
          { id: 4, nome: "João Pedro Almeida", turma: "2º ano do ensino médio", humor: "focado", presenca: [true, true, false, true, true], limiteFaltasPermitido: 60 },
          { id: 5, nome: "Maria Eduarda Lima", turma: "3º ano do ensino médio", humor: "empolgado", presenca: [true, true, true, true, true], limiteFaltasPermitido: 60 }
        ],
        mensagens: [
          { id: 1, alunoId: 1, alunoNome: "Rebeca Silva", conteudo: "Estou com dificuldade em matemática, poderia me ajudar?", data: "23/01/2025", lida: false },
          { id: 2, alunoId: 3, alunoNome: "Ana Paula Costa", conteudo: "Não estou me sentindo bem esta semana.", data: "22/10/2025", lida: true },
          { id: 3, alunoId: 2, alunoNome: "Carlos Mendes", conteudo: "A aula de hoje foi excelente!", data: "20/10/2025", lida: true }
        ],
        comunicados: [
          { id: 1, titulo: "Reunião de pais e mestres", conteudo: "Convite para reunião mensal de pais e mestres que ocorrerá no dia 30/10 às 19h no auditório da escola.", data: "24/10/2025" },
          { id: 2, titulo: "Feriado escolar", conteudo: "Informamos que não haverá aula no dia 15/11 devido ao feriado nacional. As aulas serão retomadas normalmente no dia 16/11.", data: "20/10/2025" },
          { id: 3, titulo: "Campanha do agasalho", conteudo: "Estamos arrecadando agasalhos para doação. As doações podem ser entregues na secretaria da escola até o dia 30/10.", data: "15/10/2025" }
        ],
        humorAluno: { estado: "tedio", data: "25/10/2025", mensagem: "Estou me sentindo entediado esta semana." }
      };

      localStorage.setItem("escolaDeBolsoData", JSON.stringify(initialData));
    }

    this.carregarDados();

    // blindagem: se vier quebrado do storage, recria
    if (!this.dados || !Array.isArray(this.dados.alunos)) {
      localStorage.removeItem("escolaDeBolsoData");
      return this.init();
    }

    this.inicializarPagina();
  },

  // Carregar dados do localStorage
  carregarDados: function () {
    const data = localStorage.getItem("escolaDeBolsoData");
    this.dados = data ? JSON.parse(data) : null;

    // garantias
    if (this.dados) {
      if (!Array.isArray(this.dados.mensagens)) this.dados.mensagens = [];
      if (!Array.isArray(this.dados.comunicados)) this.dados.comunicados = [];
      if (!Array.isArray(this.dados.alunos)) this.dados.alunos = [];
      if (!this.dados.humorAluno) this.dados.humorAluno = { estado: null, data: "", mensagem: "" };
    }
  },

  // Salvar dados no localStorage
  salvarDados: function () {
    localStorage.setItem("escolaDeBolsoData", JSON.stringify(this.dados));
  },

  // Inicializar a página atual
  inicializarPagina: function () {
    const pagina = window.location.pathname.split("/").pop();

    switch (pagina) {
      case "aluno.html":
        this.inicializarPaginaAluno();
        break;
      case "responsavel.html":
        this.inicializarPaginaResponsavel();
        break;
      case "instituicao.html":
        this.inicializarPaginaInstituicao();
        break;
      case "index.html":
      default:
        break;
    }
  },

  // Página do aluno
  inicializarPaginaAluno: function () {
    const opcoesHumor = document.querySelectorAll(".mood-option");
    opcoesHumor.forEach((opcao) => {
      opcao.addEventListener("click", () => {
        const humor = opcao.getAttribute("data-mood");
        this.definirHumorAluno(humor);
      });
    });

    this.habilitarScrollHumor();

    const btnSalvarHumor = document.getElementById("saveMoodBtn");
    if (btnSalvarHumor) {
      btnSalvarHumor.addEventListener("click", () => this.salvarHumorAluno());
    }

    const btnEnviarMensagem = document.getElementById("sendMessageBtn");
    if (btnEnviarMensagem) {
      btnEnviarMensagem.addEventListener("click", () => this.enviarMensagemAluno());
    }

    this.carregarHumorAluno();
    this.carregarMensagensAluno();
    this.aplicarSelecaoHumorInicial();
  },

  habilitarScrollHumor: function () {
    const carrosselHumor = document.querySelector(".mood-options-grid");
    if (!carrosselHumor) return;

    carrosselHumor.addEventListener(
      "wheel",
      (event) => {
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

        event.preventDefault();
        carrosselHumor.scrollBy({ left: event.deltaY, behavior: "smooth" });
      },
      { passive: false }
    );
  },

  // Página do responsável
  inicializarPaginaResponsavel: function () {
    this.carregarHumorAlunoResponsavel();
  },

  // Página da instituição
  inicializarPaginaInstituicao: function () {
    const btnEnviarComunicado = document.getElementById("sendAnnouncementBtn");
    if (btnEnviarComunicado) {
      btnEnviarComunicado.addEventListener("click", () => this.enviarComunicado());
    }

    const botoesFiltro = document.querySelectorAll(".btn-filter");
    botoesFiltro.forEach((botao) => {
      botao.addEventListener("click", () => {
        botoesFiltro.forEach((b) => b.classList.remove("active"));
        botao.classList.add("active");

        const filtro = botao.getAttribute("data-filter");
        this.filtrarMensagens(filtro);
      });
    });

    this.carregarMensagensInstituicao();
    this.carregarComunicadosInstituicao();

    // se tu tiver usando render dinâmico
    this.renderizarListaAlunosInstituicao();
    this.aplicarRegraConselhoTutelar();
  },

  // Aplicar seleção visual inicial do humor
  aplicarSelecaoHumorInicial: function () {
    const estado = this.dados?.humorAluno?.estado;
    if (!estado) return;

    const opcoesHumor = document.querySelectorAll(".mood-option");
    opcoesHumor.forEach((opcao) => {
      if (opcao.getAttribute("data-mood") === estado) opcao.classList.add("selected");
    });

    const displayHumor = document.getElementById("currentMood");
    if (displayHumor) displayHumor.textContent = this.formatarHumor(estado);

    this.humorTemporario = estado;
  },

  definirHumorAluno: function (humor) {
    const opcoesHumor = document.querySelectorAll(".mood-option");
    opcoesHumor.forEach((opcao) => opcao.classList.remove("selected"));

    opcoesHumor.forEach((opcao) => {
      if (opcao.getAttribute("data-mood") === humor) opcao.classList.add("selected");
    });

    const displayHumor = document.getElementById("currentMood");
    if (displayHumor) displayHumor.textContent = this.formatarHumor(humor);

    this.humorTemporario = humor;
  },

  salvarHumorAluno: function () {
    if (!this.humorTemporario) {
      alert("Por favor, selecione um humor antes de salvar.");
      return;
    }

    this.dados.humorAluno = {
      estado: this.humorTemporario,
      data: this.formatarData(new Date()),
      mensagem: this.gerarMensagemHumor(this.humorTemporario)
    };

    const alunoIndex = this.dados.alunos.findIndex((aluno) => aluno.id === 1);
    if (alunoIndex !== -1) this.dados.alunos[alunoIndex].humor = this.humorTemporario;

    this.salvarDados();
    this.carregarHumorAluno();
    alert("Seu humor foi salvo com sucesso!");
  },

  carregarHumorAluno: function () {
    const displayHumor = document.getElementById("currentMood");
    if (!displayHumor) return;

    const estado = this.dados?.humorAluno?.estado;
    displayHumor.textContent = this.formatarHumor(estado);
  },

  carregarHumorAlunoResponsavel: function () {
    const humorAluno = this.dados?.humorAluno;
    if (!humorAluno) return;

    const iconeHumor = document.getElementById("studentMoodIcon");
    const textoHumor = document.getElementById("studentMoodText");
    const dataHumor = document.getElementById("studentMoodDate");
    const mensagemHumor = document.getElementById("studentMoodMessage");

    if (iconeHumor) {
      iconeHumor.className = "mood-icon-large";
      const estado = humorAluno.estado;

      if (estado === "alegria" || estado === "empolgado") iconeHumor.classList.add("happy");
      else if (estado === "tristeza" || estado === "raiva" || estado === "tedio") iconeHumor.classList.add("sad");
      else iconeHumor.classList.add("neutral");

      let icone;
      switch (estado) {
        case "alegria":
          icone = "fa-laugh-beam";
          break;
        case "empolgado":
          icone = "fa-grin-stars";
          break;
        case "focado":
          icone = "fa-user-check";
          break;
        case "tedio":
          icone = "fa-meh-blank";
          break;
        case "tristeza":
          icone = "fa-frown";
          break;
        case "raiva":
          icone = "fa-angry";
          break;
        default:
          icone = "fa-meh";
      }
      iconeHumor.innerHTML = `<i class="fas ${icone}"></i>`;
    }

    if (textoHumor) textoHumor.textContent = this.formatarHumor(humorAluno.estado);
    if (dataHumor) dataHumor.textContent = `Registrado em: ${humorAluno.data || "-"}`;
    if (mensagemHumor) mensagemHumor.textContent = `"${humorAluno.mensagem || ""}"`;
  },

  enviarMensagemAluno: function () {
    const input = document.getElementById("messageText");
    if (!input) return;

    const textoMensagem = input.value.trim();
    if (!textoMensagem) {
      alert("Por favor, digite uma mensagem antes de enviar.");
      return;
    }

    const novaMensagem = {
      id: this.dados.mensagens.length + 1,
      alunoId: 1,
      alunoNome: "Rebeca Silva",
      conteudo: textoMensagem,
      data: this.formatarData(new Date()),
      lida: false
    };

    this.dados.mensagens.unshift(novaMensagem);
    this.salvarDados();

    input.value = "";
    this.carregarMensagensAluno();
    alert("Mensagem enviada com sucesso!");
  },

  carregarMensagensAluno: function () {
    const listaMensagens = document.getElementById("messageList");
    if (!listaMensagens) return;

    const mensagensAluno = this.dados.mensagens.filter((msg) => msg.alunoId === 1);

    if (mensagensAluno.length === 0) {
      listaMensagens.innerHTML = '<p class="no-messages">Nenhuma mensagem enviada ainda.</p>';
      return;
    }

    let html = "";
    mensagensAluno.forEach((mensagem) => {
      html += `
        <div class="message-item">
          <div class="message-header">
            <strong>Enviado em: ${mensagem.data}</strong>
          </div>
          <div class="message-content">${mensagem.conteudo}</div>
        </div>
      `;
    });

    listaMensagens.innerHTML = html;
  },

  carregarMensagensInstituicao: function () {
    const listaMensagens = document.getElementById("inboxList");
    if (!listaMensagens) return;

    if (this.dados.mensagens.length === 0) return;

    let html = "";
    this.dados.mensagens.forEach((mensagem) => {
      const classeLida = mensagem.lida ? "" : "unread";
      html += `
        <div class="inbox-item ${classeLida}">
          <div class="message-header">
            <strong>${mensagem.alunoNome}</strong>
            <span class="message-date">${mensagem.data}</span>
          </div>
          <div class="message-content">${mensagem.conteudo}</div>
        </div>
      `;
    });

    listaMensagens.innerHTML = html;
  },

  filtrarMensagens: function (filtro) {
    const itensMensagem = document.querySelectorAll(".inbox-item");

    itensMensagem.forEach((item) => {
      switch (filtro) {
        case "unread":
          item.style.display = item.classList.contains("unread") ? "block" : "none";
          break;
        case "read":
          item.style.display = !item.classList.contains("unread") ? "block" : "none";
          break;
        default:
          item.style.display = "block";
      }
    });
  },

  // ✅ enviarComunicado sem duplicação e com guardas
  enviarComunicado: function () {
    const titleEl = document.getElementById("announcementTitle");
    const msgEl = document.getElementById("announcementMessage");

    if (!titleEl || !msgEl) {
      console.error("Campos do comunicado não encontrados no HTML (#announcementTitle / #announcementMessage).");
      return;
    }

    const titulo = titleEl.value.trim();
    const conteudo = msgEl.value.trim();

    if (!titulo || !conteudo) {
      alert("Por favor, preencha todos os campos antes de enviar.");
      return;
    }

    if (!Array.isArray(this.dados.comunicados)) this.dados.comunicados = [];

    const novoComunicado = {
      id: this.dados.comunicados.length + 1,
      titulo,
      conteudo,
      data: this.formatarData(new Date())
    };

    this.dados.comunicados.unshift(novoComunicado);
    this.salvarDados();

    titleEl.value = "";
    msgEl.value = "";

    this.carregarComunicadosInstituicao();
    alert("Comunicado enviado com sucesso!");
  },

  carregarComunicadosInstituicao: function () {
    const listaComunicados = document.getElementById("announcementList");
    if (!listaComunicados) return;

    const comunicados = Array.isArray(this.dados.comunicados) ? this.dados.comunicados : [];

    if (comunicados.length === 0) {
      listaComunicados.innerHTML = "<p>Nenhum comunicado enviado ainda.</p>";
      return;
    }

    // mostra os 3 mais recentes
    let html = "";
    comunicados.slice(0, 3).forEach((comunicado) => {
      html += `
        <div class="announcement">
          <div class="announcement-header">
            <h4>${comunicado.titulo}</h4>
            <span class="announcement-date">${comunicado.data}</span>
          </div>
          <p>${comunicado.conteudo}</p>
        </div>
      `;
    });

    listaComunicados.innerHTML = html;
  },

  // ===============================
  // FUNÇÕES AUXILIARES
  // ===============================
  formatarHumor: function (humor) {
    if (!humor) return "Neutro 🙂";

    const formatos = {
      alegria: "Alegria 😊",
      empolgado: "Empolgado 🤩",
      focado: "Focado 🎯",
      tedio: "Tédio 😑",
      tristeza: "Tristeza 😔",
      raiva: "Raiva 😠"
    };

    return formatos[humor] || "Neutro 🙂";
  },

  formatarData: function (data) {
    const dia = String(data.getDate()).padStart(2, "0");
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
  },

  gerarMensagemHumor: function (humor) {
    const mensagens = {
      alegria: "Estou me sentindo muito feliz e animado!",
      empolgado: "Estou empolgado com as atividades da escola!",
      focado: "Estou focado e determinado nos meus estudos.",
      tedio: "Estou me sentindo entediado com as aulas.",
      tristeza: "Estou me sentindo triste e desanimado.",
      raiva: "Estou me sentindo irritado e com raiva."
    };
    return mensagens[humor] || "Registro de humor salvo.";
  },

  // ===============================
  // FALTAS + CONSELHO TUTELAR
  // ===============================
  contarFaltas: function (presencaArray) {
    if (!Array.isArray(presencaArray)) return 0;
    return presencaArray.filter((p) => p === false).length;
  },

  calcularPercentualLimiteUsado: function (faltas, limite) {
    if (!Number.isFinite(faltas) || !Number.isFinite(limite) || limite <= 0) return 0;
    return (faltas / limite) * 100;
  },

  mapearHumorParaClasse: function (humor) {
    if (humor === "alegria" || humor === "empolgado") return "happy";
    if (humor === "tristeza" || humor === "raiva" || humor === "tedio") return "sad";
    return "neutral";
  },

  formatarHumorInstituicao: function (humor) {
    const nomes = {
      alegria: "Feliz",
      empolgado: "Feliz",
      focado: "Neutro",
      tedio: "Triste",
      tristeza: "Triste",
      raiva: "Triste"
    };
    return nomes[humor] || "Neutro";
  },

  classeStatusFaltas: function (percentUsed) {
    if (percentUsed >= this.LIMITE_ALERTA_PERCENT) return "danger";
    if (percentUsed >= this.LIMITE_ALERTA_PERCENT * 0.8) return "warn";
    return "ok";
  },

  renderizarListaAlunosInstituicao: function () {
    const container = document.querySelector(".students-list");
    if (!container) return;

    let html = "";

    this.dados.alunos.forEach((aluno) => {
      const faltas = this.contarFaltas(aluno.presenca);
      const limite = Number(aluno.limiteFaltasPermitido ?? 10);
      const percentUsed = this.calcularPercentualLimiteUsado(faltas, limite);

      const humorClasse = this.mapearHumorParaClasse(aluno.humor);
      const humorTexto = this.formatarHumorInstituicao(aluno.humor);

      html += `
        <div class="student-item"
             data-student-id="${aluno.id}"
             data-absences="${faltas}"
             data-limit="${limite}">
          <div class="student-avatar"><i class="fas fa-user-circle"></i></div>
          <div class="student-info">
            <h4>${aluno.nome}</h4>
            <p>${aluno.turma}</p>
            <div class="student-status">
              <span class="status-mood ${humorClasse}">Humor: ${humorTexto}</span>
              <span class="status-attendance js-attendance">
                Faltas: ${faltas}/${limite} (${percentUsed.toFixed(1)}% do limite)
              </span>
              <span class="status-alert js-alert-badge" style="display:none;">
                <i class="fas fa-triangle-exclamation"></i> Conselho Tutelar
              </span>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  foiNotificadoConselho: function (alunoId) {
    const key = `${this.STORAGE_PREFIX_CONSELHO}${alunoId}`;
    return localStorage.getItem(key) === "1";
  },

  marcarNotificadoConselho: function (alunoId) {
    const key = `${this.STORAGE_PREFIX_CONSELHO}${alunoId}`;
    localStorage.setItem(key, "1");
  },

  notificarConselhoTutelar: async function (payload) {
    console.log("📣 Notificação ao Conselho Tutelar (SIMULADO):", payload);
    await new Promise((r) => setTimeout(r, 250));
    return { ok: true };
  },

  aplicarRegraConselhoTutelar: async function () {
    const itens = document.querySelectorAll(".student-item");
    if (!itens.length) return;

    for (const item of itens) {
      const alunoId = Number(item.getAttribute("data-student-id"));
      const faltas = Number(item.getAttribute("data-absences"));
      const limite = Number(item.getAttribute("data-limit"));

      const percentUsed = this.calcularPercentualLimiteUsado(faltas, limite);

      // atualiza pílula de faltas
      const attendanceEl = item.querySelector(".js-attendance");
      if (attendanceEl) {
        attendanceEl.classList.remove("ok", "warn", "danger");
        attendanceEl.classList.add(this.classeStatusFaltas(percentUsed));
        attendanceEl.textContent = `Faltas: ${faltas}/${limite} (${percentUsed.toFixed(1)}% do limite)`;
      }

      // badge Conselho
      const badgeEl = item.querySelector(".js-alert-badge");
      const isRisk = percentUsed >= this.LIMITE_ALERTA_PERCENT;

      item.classList.toggle("is-risk", isRisk);
      if (badgeEl) badgeEl.style.display = isRisk ? "inline-flex" : "none";

      // notifica só uma vez
      if (isRisk && alunoId && !this.foiNotificadoConselho(alunoId)) {
        const aluno = this.dados.alunos.find((a) => a.id === alunoId);

        const payload = {
          alunoId,
          alunoNome: aluno?.nome ?? "Aluno",
          turma: aluno?.turma ?? "",
          faltas,
          limitePermitido: limite,
          percentualLimiteUsado: Number(percentUsed.toFixed(2)),
          regra: `>= ${this.LIMITE_ALERTA_PERCENT}% do limite permitido`,
          data: this.formatarData(new Date())
        };

        const res = await this.notificarConselhoTutelar(payload);
        if (res && res.ok) this.marcarNotificadoConselho(alunoId);
      }
    }
  }
};

// Inicializar a aplicação quando a página carregar
document.addEventListener("DOMContentLoaded", function () {
  EscolaDeBolso.init();
});
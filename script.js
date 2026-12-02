"use strict";

/* ==========================================================
   Portfólio de Bruno Parente — comportamento da página
   1) Período atual do curso (muda sozinho a cada semestre)
   2) Janelas de contato (e-mail e WhatsApp)
   3) Envio do formulário de e-mail
   4) Movimento suave ao trocar de página
   5) Abertura do WhatsApp com mensagem pronta
   ========================================================== */

/* 1) Período atual: do 1º ao 8º, trocando em janeiro e em julho.
      Para ajustar, mude o ano e o semestre em que você começou
      (1 = jan–jun, 2 = jul–dez). */
(function () {
  var INICIO_ANO = 2026;
  var INICIO_SEMESTRE = 2;

  var el = document.getElementById("periodo");
  if (!el) return;

  var hoje = new Date();
  var semestreAtual = hoje.getMonth() < 6 ? 1 : 2;
  var periodo = (hoje.getFullYear() - INICIO_ANO) * 2 + (semestreAtual - INICIO_SEMESTRE) + 1;
  periodo = Math.max(1, Math.min(8, periodo));
  el.textContent = periodo + "º Período";
})();

/* 2) Abrir e fechar as janelas de contato */
(function () {
  var aberta = null;

  function abrir(id, evento) {
    var janela = document.getElementById(id);
    if (!janela) return;
    if (evento) evento.preventDefault();
    aberta = janela;
    janela.hidden = false;
    document.body.classList.add("travado");
    janela.scrollTop = 0;
    var campo = janela.querySelector("input[type='text']");
    if (campo) campo.focus();
  }

  function fechar() {
    if (!aberta) return;
    aberta.hidden = true;
    aberta = null;
    document.body.classList.remove("travado");
  }

  document.querySelectorAll("[data-abrir]").forEach(function (botao) {
    botao.addEventListener("click", function (evento) {
      abrir(botao.getAttribute("data-abrir"), evento);
    });
  });

  document.querySelectorAll("[data-fechar]").forEach(function (botao) {
    botao.addEventListener("click", fechar);
  });

  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") fechar();
  });
})();

/* 3) Formulário de e-mail (enviado pelo serviço FormSubmit para o meu Gmail) */
(function () {
  var EMAIL = "Bparente2007@gmail.com";

  var form = document.getElementById("form-mensagem");
  if (!form) return;
  var status = document.getElementById("status-msg");
  var botao = document.getElementById("enviar-msg");

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (form.elements["_honey"].value) return;

    var nome = form.elements["nome"].value.trim();
    var email = form.elements["email"].value.trim();
    var mensagem = form.elements["mensagem"].value.trim();

    if (!nome || !mensagem || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.className = "status erro";
      status.textContent = "Preencha nome, um e-mail válido e a mensagem.";
      return;
    }

    status.className = "status";
    status.textContent = "Enviando...";
    botao.disabled = true;

    fetch("https://formsubmit.co/ajax/" + EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: nome,
        email: email,
        message: mensagem,
        _subject: "Nova mensagem do portfólio — " + nome,
        _template: "table"
      })
    })
      .then(function (resposta) { return resposta.json(); })
      .then(function (dados) {
        if (dados.success === true || dados.success === "true") {
          status.className = "status ok";
          status.textContent = "Mensagem enviada! Obrigado, respondo em breve.";
          form.reset();
        } else {
          throw new Error("falha");
        }
      })
      .catch(function () {
        status.className = "status erro";
        status.textContent = "Não consegui enviar agora. Você pode escrever direto para ";
        var link = document.createElement("a");
        link.href = "mailto:" + EMAIL;
        link.textContent = EMAIL;
        status.appendChild(link);
        status.appendChild(document.createTextNode("."));
      })
      .then(function () { botao.disabled = false; });
  });
})();

/* 4) Movimento suave ao trocar de página: o conteúdo some devagar e a
      página nova entra deslizando (a entrada é feita no style.css). */
(function () {
  window.addEventListener("pageshow", function (evento) {
    if (evento.persisted) document.body.classList.remove("saindo");
  });

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.addEventListener("click", function (evento) {
    var link = evento.target.closest ? evento.target.closest("a[href]") : null;
    if (!link) return;
    if (evento.defaultPrevented || evento.button !== 0) return;
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;

    var destino = new URL(link.href, window.location.href);
    if (!/^(https?|file):$/.test(destino.protocol)) return;
    if (destino.origin !== window.location.origin) return;
    if (destino.pathname === window.location.pathname) return;

    evento.preventDefault();
    document.body.classList.add("saindo");
    setTimeout(function () { window.location.href = destino.href; }, 260);
  });
})();

/* 5) WhatsApp: pede o nome e abre a conversa com a mensagem pronta */
(function () {
  /* Código do país + DDD + número, só dígitos */
  var NUMERO = "5581996460492";

  var form = document.getElementById("form-whatsapp");
  if (!form) return;
  var campo = document.getElementById("wa-nome");
  var previa = document.getElementById("wa-previa");
  var status = document.getElementById("status-wa");

  function texto() {
    var nome = campo.value.trim() || "(seu nome)";
    return "Olá, Bruno Parente! Me chamo " + nome + ", gostaria de entrar em contato com você.";
  }

  function atualizar() { previa.textContent = texto(); }

  document.querySelectorAll("[data-abrir='pagina-whatsapp']").forEach(function (botao) {
    botao.addEventListener("click", function () {
      status.className = "status";
      status.textContent = "";
      atualizar();
    });
  });

  campo.addEventListener("input", atualizar);

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (!campo.value.trim()) {
      status.className = "status erro";
      status.textContent = "Digite seu nome para continuar.";
      campo.focus();
      return;
    }

    var url = "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(texto());
    window.open(url, "_blank", "noopener");

    status.className = "status ok";
    status.textContent = "Abrindo o WhatsApp... Se não abrir, ";
    var link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "clique aqui";
    status.appendChild(link);
    status.appendChild(document.createTextNode("."));
  });

  atualizar();
})();

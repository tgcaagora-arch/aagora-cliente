/*
 * Prosa ligada ao Supabase gratuito de teste.
 *
 * Somente o endereço público e a chave publicável ficam neste arquivo.
 * A chave publicável não abre conversa sozinha: quem entra precisa de uma
 * sessão, e as regras de acesso por linha decidem o que cada conta lê.
 * Nenhuma senha de conta, senha do banco ou chave secreta entra aqui.
 */
(function (global) {
  'use strict';

  var CONFIG = {
    url: 'https://bcfcipmijmgwcpwkmled.supabase.co',
    publishableKey: 'sb_publishable_-NDxu6ryHYuCyJ_8wH0mbQ_Eudgothw',
    contasTeste: [
      { rotulo: 'Conta Teste A', email: 'prosa.teste.a.20261223@example.com' },
      { rotulo: 'Conta Teste B', email: 'prosa.teste.b.20261223@example.com' },
      { rotulo: 'Conta Teste C', email: 'prosa.teste.c.20261223@example.com' }
    ]
  };

  function criarCliente(opcoes) {
    opcoes = opcoes || {};
    var base = String(opcoes.url || CONFIG.url).replace(/\/$/, '');
    var chave = opcoes.publishableKey || CONFIG.publishableKey;
    var buscar = opcoes.fetch || global.fetch;
    var token = opcoes.token || '';
    var usuario = opcoes.usuario || null;

    async function requisitar(caminho, config) {
      config = config || {};
      var cabecalhos = {
        apikey: chave,
        Authorization: 'Bearer ' + (config.token || token || chave),
        Accept: 'application/json'
      };
      if (config.corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
      if (config.prefer) cabecalhos.Prefer = config.prefer;

      var resposta = await buscar(base + caminho, {
        method: config.metodo || 'GET',
        headers: cabecalhos,
        body: config.corpo === undefined ? undefined : JSON.stringify(config.corpo)
      });
      var texto = await resposta.text();
      var dados = null;
      if (texto) {
        try { dados = JSON.parse(texto); } catch (_) { dados = texto; }
      }
      if (!resposta.ok) {
        var mensagem = (dados && (dados.message || dados.msg || dados.error_description || dados.error)) ||
          ('O Supabase de teste respondeu HTTP ' + resposta.status + '.');
        var erro = new Error(mensagem);
        erro.status = resposta.status;
        erro.dados = dados;
        throw erro;
      }
      return dados;
    }

    async function entrar(email, senha) {
      var dados = await requisitar('/auth/v1/token?grant_type=password', {
        metodo: 'POST',
        token: chave,
        corpo: { email: email, password: senha }
      });
      token = dados.access_token;
      usuario = dados.user;
      return { token: token, usuario: usuario };
    }

    function definirSessao(sessao) {
      token = sessao && sessao.token ? sessao.token : '';
      usuario = sessao && sessao.usuario ? sessao.usuario : null;
    }

    function sessao() {
      return token && usuario ? { token: token, usuario: usuario } : null;
    }

    async function perfilAtual() {
      if (!usuario) throw new Error('Entre numa conta fictícia primeiro.');
      var dados = await requisitar(
        '/rest/v1/profiles?select=id,username,display_name,role&id=eq.' +
          encodeURIComponent(usuario.id)
      );
      if (!dados || !dados.length) throw new Error('O perfil da conta fictícia não foi encontrado.');
      return dados[0];
    }

    async function listarPerfis() {
      return requisitar(
        '/rest/v1/profiles?select=id,username,display_name,role' +
          '&username=like.teste.%25&order=username'
      );
    }

    async function listarPresencas() {
      return requisitar('/rest/v1/presence?select=user_id,status,phrase,updated_at');
    }

    async function listarContatos() {
      return requisitar(
        '/rest/v1/contact_requests?select=id,requester_id,target_id,status,created_at,updated_at'
      );
    }

    async function listarBloqueios() {
      return requisitar('/rest/v1/blocks?select=blocker_id,blocked_id,created_at');
    }

    async function listarConversas() {
      return requisitar(
        '/rest/v1/conversations?select=id,kind,title,created_by,created_at,last_message_at' +
          '&order=last_message_at.desc.nullslast,created_at.desc'
      );
    }

    async function listarParticipantes() {
      return requisitar(
        '/rest/v1/conversation_participants?select=conversation_id,user_id,role,joined_at,last_read_at'
      );
    }

    async function listarMensagens(conversaId) {
      return requisitar(
        '/rest/v1/messages?select=id,conversation_id,sender_id,kind,body,created_at,edited_at,deleted_at' +
          '&conversation_id=eq.' + encodeURIComponent(conversaId) +
          '&order=created_at.asc'
      );
    }

    async function enviarMensagem(conversaId, texto) {
      if (!usuario) throw new Error('Entre numa conta fictícia primeiro.');
      var dados = await requisitar('/rest/v1/messages?select=id,conversation_id,sender_id,kind,body,created_at', {
        metodo: 'POST',
        prefer: 'return=representation',
        corpo: {
          conversation_id: conversaId,
          sender_id: usuario.id,
          kind: 'texto',
          body: texto
        }
      });
      return dados && dados[0];
    }

    async function bloquear(outroId) {
      if (!usuario) throw new Error('Entre numa conta fictícia primeiro.');
      return requisitar('/rest/v1/blocks', {
        metodo: 'POST',
        corpo: { blocker_id: usuario.id, blocked_id: outroId }
      });
    }

    async function desbloquear(outroId) {
      if (!usuario) throw new Error('Entre numa conta fictícia primeiro.');
      return requisitar(
        '/rest/v1/blocks?blocker_id=eq.' + encodeURIComponent(usuario.id) +
          '&blocked_id=eq.' + encodeURIComponent(outroId),
        { metodo: 'DELETE' }
      );
    }

    async function atualizarPresenca(status) {
      if (!usuario) throw new Error('Entre numa conta fictícia primeiro.');
      return requisitar('/rest/v1/presence?user_id=eq.' + encodeURIComponent(usuario.id), {
        metodo: 'PATCH',
        prefer: 'return=representation',
        corpo: { status: status }
      });
    }

    async function carregarTela() {
      var perfil = await perfilAtual();
      var resultados = await Promise.all([
        listarPerfis(),
        listarPresencas(),
        listarContatos(),
        listarBloqueios(),
        listarConversas(),
        listarParticipantes()
      ]);
      return {
        perfil: perfil,
        perfis: resultados[0] || [],
        presencas: resultados[1] || [],
        contatos: resultados[2] || [],
        bloqueios: resultados[3] || [],
        conversas: resultados[4] || [],
        participantes: resultados[5] || []
      };
    }

    return {
      entrar: entrar,
      definirSessao: definirSessao,
      sessao: sessao,
      perfilAtual: perfilAtual,
      listarPerfis: listarPerfis,
      listarPresencas: listarPresencas,
      listarContatos: listarContatos,
      listarBloqueios: listarBloqueios,
      listarConversas: listarConversas,
      listarParticipantes: listarParticipantes,
      listarMensagens: listarMensagens,
      enviarMensagem: enviarMensagem,
      bloquear: bloquear,
      desbloquear: desbloquear,
      atualizarPresenca: atualizarPresenca,
      carregarTela: carregarTela
    };
  }

  var api = { CONFIG: CONFIG, criarCliente: criarCliente };
  global.ProsaSupabase = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

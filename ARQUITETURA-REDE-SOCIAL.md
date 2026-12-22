# Àagora — rede social, subdomínios e backend (pronto para ligar)

Domínio principal `aagoraplay.com.br` = rede social Àagora, feed-first, sem anúncios
no feed e sem impulsionamento pago. Da rede social a pessoa acessa Universo (globo)
e Jogar (quatro jogos + baixar cliente). No jogo, rede social sem carga de Ads.

## Subdomínios (criar registro só quando o serviço existir — nada de 404)
| Subdomínio | Papel | Serviço previsto | Registro DNS ao ligar |
|---|---|---|---|
| `aagoraplay.com.br` | Rede social, feed, portal público | GitHub Pages (atual) | A/AAAA já salvos |
| `www` | Espelho do principal | GitHub Pages | CNAME já salvo |
| `contas.` | Login, cadastro, recuperação, perfil, sessões | Supabase Auth (domínio customizado depois) | CNAME para o host do Auth |
| `api.` | API da rede social e dos jogos | Supabase / Workers | CNAME para o host da API |
| `comunidade.` | Feed/app social dedicado (quando separar do principal) | Pages/Workers | CNAME para o host |
| `universo.` | Globo/exploração dedicado | Pages/Workers | CNAME para o host |
| `jogar.` | Entrada dos jogos web | Pages/Workers | CNAME para o host |
| `atualizacoes.` | Manifest e pacotes do cliente | Drive hoje; R2/Releases depois | CNAME para o host |
| `midia.` | Vídeo/foto em alta na web, mídia ripada do cliente | Cloudflare R2 + CDN | CNAME para o bucket/CDN |
| `email.` / MX | E-mail transacional e de contato | Provedor de e-mail | MX + SPF/DKIM/DMARC do provedor |
| `empresas.` | Comercial, contratos, patrocínio, cosméticos B2B | Página/CRM | CNAME para o host |
| `status.` | Status dos serviços | Monitor | CNAME para o monitor |

## Contas, senhas e dados — segurança
- Senha NUNCA em texto puro e nunca guardada por nós: Supabase Auth com hash forte
  (bcrypt/argon2 do provedor), recuperação por e-mail, sessões com refresh token.
- Login social (Google/Meta) só via OAuth oficial quando Felipe criar as contas.
- Banco Postgres com Row Level Security: cada usuário só lê/escreve o que é dele;
  conta 0001 master/moderadora com papel explícito.
- Chave pública/anon no cliente; service_role NUNCA no cliente, portal ou Git.
- Tabelas: profiles, follows, posts (300), comments, reactions, media, blocks,
  reports, user_algorithm (interesses, filtros, feed travado), consents,
  cosmetics_inventory, orders, contracts, patch_notes.
- Dados do algoritmo do usuário: interesses declarados e inferidos, sempre
  visíveis/editáveis pela pessoa, exportáveis e apagáveis (LGPD).
- Métricas só agregadas para produto; contrato de aceitação explicita uso dos dados,
  finalidade, retenção (mídia ripada do cliente expira em 6h) e revogação.

## Algoritmo
Explicável e sem Ads: canal do servidor 100% primeiro; depois seguir,
consagrações, comentários, recência, exploração e diversidade de nações/regiões.
Cada post mostra o motivo. Modos: Para você, Seguindo, Recentes, Em alta.
Feed travável/filtrável pela pessoa. Nenhum post sobe por pagamento.

## Monetização sem poluir o feed
- Cosméticos dos jogos e do perfil (ilustrações como alma), packs e itens.
- Contratos com empresas/patrocínio fora do feed: página Empresas, eventos e
  cosméticos patrocinados identificados, nunca post impulsionado disfarçado.
- Portal público pode ter campanhas dos próprios jogos; feed da comunidade, não.

## Para ligar (precisa de Felipe)
1. Criar conta/projeto Supabase free e passar URL pública + chave anon.
2. Criar bucket R2 quando a mídia crescer.
3. Adicionar registros DNS da tabela, um subdomínio por serviço que nascer.
Nenhuma conta criada, nenhum serviço contratado, nenhum DNS novo nesta etapa.


## Mundo aberto e desbloqueio (correção de Felipe)
Não é criar jogos na comunidade. O Universo é mundo aberto para entrar/explorar;
conforme a exploração, a pessoa desbloqueia acesso e esse acesso cai num dos
quatro jogos (Duelo, Autochess, Age Agora, Virada) e, futuramente, nos próximos
jogos. `universo.` é o endereço dedicado desse mundo quando o serviço ligar;
o botão na rede social principal entra nele. Progresso/desbloqueios sincronizam
por conta entre web e cliente. Cliente baixa no domínio principal e abre na
home da Community, com acesso a jogos e universo.

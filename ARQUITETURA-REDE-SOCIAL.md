# Rede social Àagora — arquitetura pronta (backend pendente)
Portal feed-first em aagoraplay.com.br. Sem anúncios no feed, sem impulsionamento pago.
Algoritmo explicável: canal do servidor 100% primeiro; depois seguir, consagrações,
comentários, recência, exploração e diversidade. Cada post mostra o motivo.
Backend recomendado: Supabase (Auth, Postgres com RLS, Storage/Realtime).
Tabelas: profiles, follows, posts (300), comments, reactions, media, reports, blocks, patch_notes.
Conta 0001 master/moderadora. Mídia web em alta qualidade; no cliente, ripagem e balões.
Nunca service_role no cliente; só chave pública/anon com RLS. Sem login fingido até ligar.

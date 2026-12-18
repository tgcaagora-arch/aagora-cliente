# Aagora - Cliente

Cliente jogavel offline do Aagora. Demo liberado: 4 faccoes (Trabalhista, Liberal, Conservadora, Social-Democrata), Brasilia/esfera federal.

## Estrutura
- src/telas: home, campeoes, decks, mundo-aberto, lobby, duelo
- src/game: regras, cartas, movimento, cenario, vitoria
- src/assets: arquivos reais do projeto em baixa resolucao
- docs: organograma, dinamica

## Linguagem
Objetos nomeados pelo dominio: Faccao, Campeao, Carta, CartaMestre, Peca, Cenario, Rodada, Ordem, CondicaoVitoria. Sem enfeite nao funcional.

## Regras centrais
- Sem dado, sem movimento livre: carta concede ordem, cenario condiciona.
- Cartas mestres fora dos decks, reveladas a cada turno.
- Cada card e um campeao com colecao unica, reimaginacoes e foil futuros.

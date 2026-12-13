CREATE TABLE register (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    descricao TEXT,
    tipo TEXT NOT NULL
);

INSERT INTO register (nome, descricao, tipo)
VALUES (
    'tank',
    'O Robo Tank é um robô do tipo pesado, com ataques fortes e muita vida; entretanto, gasta muita energia. É a escolha certa para quem gosta de botar pra quebrar.',
    'pesado'
);
INSERT INTO register (nome, descricao, tipo)
VALUES (
    'velocista',
    'Um robo que é focado principalmente em rapidez, sua velocidade de recuperação de energia é incomparável aos outros.',
	'rapido'
);
INSERT INTO register (nome, descricao, tipo)
VALUES (
    'artilheiro',
    'O artilheiro é um robo de ataque excepcional, seu ataque é o mais destrutivo da lista.',
    'ataque'
);

SELECT * FROM register;

CREATE TABLE acoes (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	nome TEXT NOT NULL,
	descricao TEXT NOT NULL,
	tipo TEXT NOT NULL,
);

INSERT INTO acoes (nome, descricao, tipo)
VALUES (
	'Ataque Rápido',
    'Um golpe ágil e econômico que consome 10 de energia e causa entre 10 e 15 de dano base ao oponente.',
    'ataque'
),
(
    'Ataque Pesado',
    'Um golpe devastador que consome 25 de energia e causa entre 25 e 35 de dano base ao oponente.',
    'ataque'
),
(
    'Defender',
    'Ativa uma postura defensiva ao custo de 5 de energia, reduzindo em 70% o dano do próximo ataque recebido.',
    'defesa'
),
(
    'Recarregar',
    'Não gasta energia e restaura 25 pontos de energia (mais bônus do robô), mas deixa o robô vulnerável a receber 20% a mais de dano.',
    'suporte'
);

SELECT * FROM register;
SELECT * FROM acoes;

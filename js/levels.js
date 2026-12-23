export const LEVELS = [
    {
        number: 1,
        name: "Setor Órbita",
        bgColor: "#090a0f",      // Fundo escuro azulado
        killsToBoss: 15,         // Quantos inimigos destruir antes do Chefão
        spawnRate: 45,           // Velocidade com que inimigos surgem (menor = mais rápido)
        enemySpeedMultiplier: 1.0,
        bossHp: 40
    },
    {
        number: 2,
        name: "Cinturão de Asteroides",
        bgColor: "#140b18",      // Fundo levemente roxo
        killsToBoss: 25,
        spawnRate: 35,
        enemySpeedMultiplier: 1.3,
        bossHp: 75
    },
    {
        number: 3,
        name: "Nebulosa Vermelha",
        bgColor: "#1a090d",      // Fundo avermelhado
        killsToBoss: 35,
        spawnRate: 28,
        enemySpeedMultiplier: 1.6,
        bossHp: 120
    },
    {
        number: 4,
        name: "Núcleo Alienígena",
        bgColor: "#071717",      // Fundo verde-petróleo
        killsToBoss: 50,
        spawnRate: 22,
        enemySpeedMultiplier: 1.9,
        bossHp: 180
    }
];

// Retorna os dados do nível atual (se passar do último, gera níveis infinitos mais difíceis)
export function getLevelConfig(levelNumber) {
    const found = LEVELS.find(l => l.number === levelNumber);
    if (found) return found;

    const extra = levelNumber - LEVELS.length;
    return {
        number: levelNumber,
        name: `Espaço Profundo ${levelNumber}`,
        bgColor: "#090a0f",
        killsToBoss: 50 + (extra * 15),
        spawnRate: Math.max(15, 22 - extra * 2),
        enemySpeedMultiplier: 1.9 + (extra * 0.2),
        bossHp: 180 + (extra * 50)
    };
}

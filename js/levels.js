export const LEVELS = [
    {
        number: 1,
        name: "Setor Órbita",
        bgColor: "#090a0f",
        killsToBoss: 15,
        spawnRate: 45,
        enemySpeedMultiplier: 1.0,
        bossHp: 40,
        bossName: "SENTINELA ORBITAL",
        bossStyle: "sentinel",
        bgTheme: "orbit",
        enemyTypes: ['basic']
    },
    {
        number: 2,
        name: "Cinturão de Asteroides",
        bgColor: "#140b18",
        killsToBoss: 25,
        spawnRate: 35,
        enemySpeedMultiplier: 1.25,
        bossHp: 75,
        bossName: "DESTRUIDOR SOLAR",
        bossStyle: "solar",
        bgTheme: "asteroids",
        enemyTypes: ['basic', 'zigzag']
    },
    {
        number: 3,
        name: "Nebulosa Vermelha",
        bgColor: "#1a090d",
        killsToBoss: 35,
        spawnRate: 28,
        enemySpeedMultiplier: 1.5,
        bossHp: 120,
        bossName: "COLOSSO CARMESIM",
        bossStyle: "colossus",
        bgTheme: "nebula",
        enemyTypes: ['basic', 'zigzag', 'tank']
    },
    {
        number: 4,
        name: "Núcleo Alienígena",
        bgColor: "#071717",
        killsToBoss: 50,
        spawnRate: 22,
        enemySpeedMultiplier: 1.8,
        bossHp: 180,
        bossName: "SOBERANO CÓSMICO",
        bossStyle: "sovereign",
        bgTheme: "alien",
        enemyTypes: ['zigzag', 'tank']
    }
];

export function getLevelConfig(levelNumber) {
    const found = LEVELS.find(l => l.number === levelNumber);
    if (found) return found;

    const extra = levelNumber - LEVELS.length;
    const styles = ["sentinel", "solar", "colossus", "sovereign"];
    return {
        number: levelNumber,
        name: `Espaço Profundo ${levelNumber}`,
        bgColor: "#090a0f",
        killsToBoss: 50 + (extra * 15),
        spawnRate: Math.max(15, 22 - extra * 2),
        enemySpeedMultiplier: 1.8 + (extra * 0.2),
        bossHp: 180 + (extra * 50),
        bossName: `TITÃ CÓSMICO NV.${levelNumber}`,
        bossStyle: styles[(levelNumber - 1) % styles.length],
        enemyTypes: ['basic', 'zigzag', 'tank']
    };
}

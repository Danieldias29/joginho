export function drawUI(ctx, canvas, state, player) {
    ctx.textBaseline = 'alphabetic';

    // --- TELA INICIAL ---
    if (!state.started) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Título do Jogo
        ctx.fillStyle = '#00d2ff';
        ctx.font = 'bold 38px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DEFENSOR ESTELAR', canvas.width / 2, canvas.height / 2 - 60);

        // Recorde Atual
        ctx.fillStyle = '#ffea00';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(`Recorde: ${state.highScore}`, canvas.width / 2, canvas.height / 2 - 10);

        // Instrução pulsante
        const pulse = 0.5 + Math.abs(Math.sin(state.frameCount * 0.05)) * 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText('Toque na tela para iniciar', canvas.width / 2, canvas.height / 2 + 55);

        return;
    }

    // --- HUD DURANTE A PARTIDA ---
    // Pontos atuais
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Pontos: ${state.score}`, 20, 35);

    // Recorde discreto logo abaixo dos pontos
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '14px sans-serif';
    ctx.fillText(`Recorde: ${state.highScore}`, 20, 54);

    ctx.fillStyle = '#00d2ff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Fase ${state.currentLevel}: ${state.levelData.name}`, 20, 74);

    // Vidas em corações (Canto superior direito)
    ctx.fillStyle = '#ff3366';
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'right';
    const hearts = '♥'.repeat(Math.max(0, player.lives));
    ctx.fillText(hearts, canvas.width - 20, 35);

    // Barra de tempo do Power-Up de arma
    if (player.weaponLevel > 1) {
        const barWidth = 100;
        const progress = player.weaponTimer / 480;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(20, 62, barWidth, 7);
        ctx.fillStyle = '#ff9f1c';
        ctx.fillRect(20, 62, barWidth * progress, 7);
    }

    // --- TELA DE GAME OVER ---
    if (state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FIM DE JOGO', canvas.width / 2, canvas.height / 2 - 40);

        ctx.font = '22px sans-serif';
        ctx.fillText(`Pontuação Final: ${state.score}`, canvas.width / 2, canvas.height / 2 + 5);

        // Destaca se houve novo recorde
        if (state.isNewRecord) {
            ctx.fillStyle = '#ffea00';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText('★ NOVO RECORDE! ★', canvas.width / 2, canvas.height / 2 + 40);
        } else {
            ctx.fillStyle = '#aaaaaa';
            ctx.font = '18px sans-serif';
            ctx.fillText(`Melhor Pontuação: ${state.highScore}`, canvas.width / 2, canvas.height / 2 + 40);
        }

        ctx.fillStyle = '#00d2ff';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('Toque na tela para jogar novamente', canvas.width / 2, canvas.height / 2 + 95);
    }
        if (!state.bossActive) {
        ctx.fillStyle = '#aaaaaa';
        ctx.font = '12px sans-serif';
        ctx.fillText(`Inimigos: ${state.levelKills}/${state.levelData.killsToBoss}`, 20, 92);
        }

        if (state.levelBannerTimer > 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, canvas.height / 2 - 45, canvas.width, 90);

        ctx.fillStyle = '#00d2ff';
        ctx.font = 'bold 30px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`FASE ${state.currentLevel}`, canvas.width / 2, canvas.height / 2 - 5);

        ctx.fillStyle = '#ffffff';
        ctx.font = '18px sans-serif';
        ctx.fillText(state.levelData.name, canvas.width / 2, canvas.height / 2 + 25);
    }
}

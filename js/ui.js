export function drawUI(ctx, canvas, state, player) {
    ctx.textBaseline = 'alphabetic';

    // --- TELA INICIAL ---
  
    // --- HUD DURANTE A PARTIDA (Canto Superior Esquerdo) ---
    ctx.textAlign = 'left';

    // 1. Pontos atuais
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Pontos: ${state.score}`, 20, 35);

    // 2. Recorde
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '14px sans-serif';
    ctx.fillText(`Recorde: ${state.highScore}`, 20, 54);

    // 3. Nome da Fase
    ctx.fillStyle = '#00d2ff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`Fase ${state.currentLevel}: ${state.levelData.name}`, 20, 74);

    // 4. Objetivo da Fase (agora alinhado à esquerda corretamente)
    if (!state.bossActive) {
        ctx.fillStyle = '#ffea00';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(`Objetivo: ${state.levelKills}/${state.levelData.killsToBoss} inimigos`, 20, 92);
    } else {
        ctx.fillStyle = '#ff007f';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(`Objetivo: Derrote o Chefão!`, 20, 92);
    }

    // 5. Barra de tempo do Power-Up (reposicionada para y = 102 para não cobrir textos)
    if (player.weaponLevel > 1) {
        const barWidth = 100;
        const progress = player.weaponTimer / 480;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(20, 102, barWidth, 7);
        ctx.fillStyle = '#ff9f1c';
        ctx.fillRect(20, 102, barWidth * progress, 7);
    }

    // --- HUD (Canto Superior Direito) ---
    ctx.fillStyle = '#ff3366';
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'right';
    const hearts = '♥'.repeat(Math.max(0, player.lives));
    ctx.fillText(hearts, canvas.width - 20, 35);

    // --- BANNER DE TRANSIÇÃO DE FASE ---
    if (state.levelBannerTimer > 0 && !state.gameOver) {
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

    // --- TELA DE GAME OVER (Sempre por último) ---
    if (state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FIM DE JOGO', canvas.width / 2, canvas.height / 2 - 40);

        ctx.font = '22px sans-serif';
        ctx.fillText(`Pontuação Final: ${state.score}`, canvas.width / 2, canvas.height / 2 + 5);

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
        // --- TELA DE VITÓRIA (ZEROU O JOGO) ---
    if (state.victory) {
        ctx.fillStyle = 'rgba(0, 15, 25, 0.85)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#ffea00';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★ PARABÉNS! ★', canvas.width / 2, canvas.height / 2 - 70);

        ctx.fillStyle = '#00f5d4';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('VOCÊ ZEROU O JOGO!', canvas.width / 2, canvas.height / 2 - 30);

        ctx.fillStyle = '#ffffff';
        ctx.font = '20px sans-serif';
        ctx.fillText(`Pontuação Final: ${state.score}`, canvas.width / 2, canvas.height / 2 + 20);

        if (state.isNewRecord) {
            ctx.fillStyle = '#ffea00';
            ctx.font = 'bold 18px sans-serif';
            ctx.fillText('NOVO RECORDE GALÁCTICO!', canvas.width / 2, canvas.height / 2 + 55);
        } else {
            ctx.fillStyle = '#aaaaaa';
            ctx.font = '16px sans-serif';
            ctx.fillText(`Recorde Atual: ${state.highScore}`, canvas.width / 2, canvas.height / 2 + 55);
        }

        ctx.fillStyle = '#00d2ff';
        ctx.font = 'bold 19px sans-serif';
        ctx.fillText('Toque na tela para jogar novamente', canvas.width / 2, canvas.height / 2 + 110);
    }
        // Barra de Carga do Tiro Especial
    const specBarY = player.weaponLevel > 1 ? 116 : 104;
    const specWidth = 100;
    const specProgress = Math.min(1, state.specialCharge / state.specialMax);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(20, specBarY, specWidth, 7);

    ctx.fillStyle = specProgress >= 1 ? '#ffea00' : '#00f5d4';
    ctx.fillRect(20, specBarY, specWidth * specProgress, 7);

    ctx.fillStyle = specProgress >= 1 ? '#ffea00' : '#aaaaaa';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(specProgress >= 1 ? '⚡ ESPECIAL PRONTO!' : 'Energia Especial', 20, specBarY + 19);

}

class ArtHistoryGame {
    constructor() {
        this.mainCanvas = document.getElementById('mainCanvas');
        this.overlayCanvas = document.getElementById('overlayCanvas');
        this.mainCtx = this.mainCanvas.getContext('2d');
        this.overlayCtx = this.overlayCanvas.getContext('2d');
        
        this.canvasWidth = 700;
        this.canvasHeight = 500;
        
        this.mainCanvas.width = this.canvasWidth;
        this.mainCanvas.height = this.canvasHeight;
        this.overlayCanvas.width = this.canvasWidth;
        this.overlayCanvas.height = this.canvasHeight;
        
        this.currentTool = 'visible';
        this.blendMode = 'source-over';
        this.opacity = 0.7;
        
        this.layers = {
            visible: true,
            sketch: false,
            hidden: false,
            star: false
        };
        
        this.discoveredClues = [];
        this.totalClues = 5;
        
        this.cluePositions = [
            { x: 150, y: 180, radius: 30, id: 1, symbol: '☽', name: '月亮符号', hint: '月相周期' },
            { x: 350, y: 120, radius: 30, id: 2, symbol: '★', name: '北极星', hint: '导航之星' },
            { x: 520, y: 250, radius: 30, id: 3, symbol: '☉', name: '太阳标记', hint: '黄道十二宫' },
            { x: 220, y: 350, radius: 30, id: 4, symbol: '♈', name: '白羊座', hint: '春分点' },
            { x: 480, y: 380, radius: 30, id: 5, symbol: 'Ω', name: '欧米伽', hint: '终结与开始' }
        ];
        
        this.codexPhrases = ['VERITAS', 'IN', 'ARTE', 'HIDDEN', 'TRUTH'];
        this.currentCodexIndex = 0;
        
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.scanEffect = document.getElementById('scanEffect');
        this.crosshair = document.getElementById('crosshair');
        
        this.initializeUI();
        this.drawInitialScene();
    }
    
    initializeUI() {
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectTool(e.target.closest('.tool-btn').dataset.tool);
            });
        });
        
        document.getElementById('blendMode').addEventListener('change', (e) => {
            this.blendMode = e.target.value;
            this.redraw();
        });
        
        document.getElementById('opacitySlider').addEventListener('input', (e) => {
            this.opacity = e.target.value / 100;
            document.getElementById('opacityValue').textContent = e.target.value + '%';
            this.redraw();
        });
        
        document.querySelectorAll('.layer-controls input').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const layerId = e.target.id.replace('layer-', '');
                this.layers[layerId] = e.target.checked;
                this.redraw();
            });
        });
        
        document.getElementById('codexSubmit').addEventListener('click', () => {
            this.checkCodex();
        });
        
        document.getElementById('codexInput').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.checkCodex();
        });
        
        document.getElementById('startGame').addEventListener('click', () => {
            document.getElementById('storyPanel').classList.add('hidden');
        });
        
        document.getElementById('restartGame').addEventListener('click', () => {
            this.resetGame();
        });
        
        this.mainCanvas.addEventListener('mousemove', (e) => {
            const rect = this.mainCanvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
            this.updateCrosshair();
        });
        
        this.mainCanvas.addEventListener('click', (e) => {
            const rect = this.mainCanvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            this.checkClueClick(clickX, clickY);
        });
    }
    
    selectTool(tool) {
        this.currentTool = tool;
        document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tool="${tool}"]`).classList.add('active');
        
        this.scanEffect.classList.toggle('active', tool === 'uv' || tool === 'ir');
        
        if (tool === 'uv') {
            this.scanEffect.style.background = 'linear-gradient(90deg, transparent 0%, rgba(147, 51, 234, 0.3) 50%, transparent 100%)';
        } else if (tool === 'ir') {
            this.scanEffect.style.background = 'linear-gradient(90deg, transparent 0%, rgba(239, 68, 68, 0.3) 50%, transparent 100%)';
        }
        
        this.redraw();
    }
    
    updateCrosshair() {
        this.crosshair.style.left = this.mouseX + 'px';
        this.crosshair.style.top = this.mouseY + 'px';
        
        const canReveal = this.layers.hidden || this.layers.sketch || this.currentTool !== 'visible';
        this.crosshair.classList.toggle('active', canReveal);
    }
    
    drawInitialScene() {
        this.drawRenaissancePainting();
    }
    
    drawRenaissancePainting() {
        const ctx = this.mainCtx;
        
        ctx.fillStyle = '#2c1810';
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        this.drawBackground();
        this.drawForeground();
    }
    
    drawBackground() {
        const ctx = this.mainCtx;
        
        const skyGradient = ctx.createLinearGradient(0, 0, 0, this.canvasHeight * 0.6);
        skyGradient.addColorStop(0, '#1a1a3e');
        skyGradient.addColorStop(0.5, '#2d2d5a');
        skyGradient.addColorStop(1, '#4a3728');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight * 0.6);
        
        this.drawStars(ctx);
        this.drawMoon(ctx);
    }
    
    drawStars(ctx) {
        const stars = [
            { x: 120, y: 80, r: 2 },
            { x: 200, y: 50, r: 1.5 },
            { x: 280, y: 90, r: 2 },
            { x: 350, y: 60, r: 2.5 },
            { x: 420, y: 85, r: 1.5 },
            { x: 500, y: 55, r: 2 },
            { x: 580, y: 75, r: 2 },
            { x: 180, y: 120, r: 1.5 },
            { x: 450, y: 110, r: 2 }
        ];
        
        ctx.fillStyle = '#ffffff';
        stars.forEach(star => {
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
            ctx.fill();
        });
        
        this.drawStarPattern(ctx);
    }
    
    drawStarPattern(ctx) {
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.1)';
        ctx.lineWidth = 1;
        
        const patternPoints = [
            { x: 120, y: 80 },
            { x: 350, y: 60 },
            { x: 580, y: 75 },
            { x: 450, y: 110 },
            { x: 180, y: 120 },
            { x: 120, y: 80 }
        ];
        
        ctx.beginPath();
        ctx.moveTo(patternPoints[0].x, patternPoints[0].y);
        for (let i = 1; i < patternPoints.length; i++) {
            ctx.lineTo(patternPoints[i].x, patternPoints[i].y);
        }
        ctx.stroke();
        
        const centerX = 350;
        const centerY = 90;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 80, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    drawMoon(ctx) {
        ctx.fillStyle = '#e8dcc8';
        ctx.beginPath();
        ctx.arc(150, 180, 45, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#d4c4a8';
        ctx.beginPath();
        ctx.arc(165, 170, 40, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#e8dcc8';
        ctx.beginPath();
        ctx.arc(140, 190, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(160, 200, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(175, 185, 6, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawForeground() {
        const ctx = this.mainCtx;
        
        const groundGradient = ctx.createLinearGradient(0, this.canvasHeight * 0.55, 0, this.canvasHeight);
        groundGradient.addColorStop(0, '#3d2817');
        groundGradient.addColorStop(1, '#1a0f0a');
        ctx.fillStyle = groundGradient;
        ctx.fillRect(0, this.canvasHeight * 0.55, this.canvasWidth, this.canvasHeight * 0.45);
        
        this.drawBuilding(ctx);
        this.drawFigures(ctx);
        this.drawLandscape(ctx);
    }
    
    drawBuilding(ctx) {
        ctx.fillStyle = '#8b7355';
        ctx.fillRect(200, 280, 300, 180);
        
        ctx.fillStyle = '#6b5344';
        ctx.fillRect(200, 280, 300, 30);
        
        for (let i = 0; i < 5; i++) {
            for (let j = 0; j < 4; j++) {
                ctx.fillStyle = '#5a4535';
                ctx.fillRect(220 + i * 55, 330 + j * 40, 40, 30);
                
                ctx.fillStyle = '#4a3828';
                ctx.fillRect(225 + i * 55, 335 + j * 40, 30, 20);
            }
        }
        
        ctx.fillStyle = '#c9a96e';
        ctx.beginPath();
        ctx.moveTo(350, 180);
        ctx.lineTo(420, 280);
        ctx.lineTo(280, 280);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#a88a4e';
        ctx.beginPath();
        ctx.moveTo(350, 200);
        ctx.lineTo(395, 280);
        ctx.lineTo(305, 280);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#6b5344';
        ctx.beginPath();
        ctx.arc(350, 240, 25, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#c9a96e';
        ctx.beginPath();
        ctx.moveTo(350, 215);
        ctx.lineTo(350, 265);
        ctx.strokeStyle = '#c9a96e';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(325, 240);
        ctx.lineTo(375, 240);
        ctx.stroke();
        
        ctx.lineWidth = 1;
    }
    
    drawFigures(ctx) {
        this.drawFigure(ctx, 120, 380, '#2d1f15');
        this.drawFigure(ctx, 550, 390, '#1a1a2e');
        this.drawFigure(ctx, 350, 420, '#3d2817');
    }
    
    drawFigure(ctx, x, y, color) {
        ctx.fillStyle = color;
        
        ctx.beginPath();
        ctx.arc(x, y - 70, 15, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillRect(x - 8, y - 55, 16, 40);
        
        ctx.beginPath();
        ctx.moveTo(x - 8, y - 15);
        ctx.lineTo(x - 25, y + 20);
        ctx.lineTo(x - 15, y + 20);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + 8, y - 15);
        ctx.lineTo(x + 25, y + 20);
        ctx.lineTo(x + 15, y + 20);
        ctx.closePath();
        ctx.fill();
    }
    
    drawLandscape(ctx) {
        ctx.fillStyle = '#2d5a27';
        ctx.beginPath();
        ctx.moveTo(0, this.canvasHeight * 0.55);
        ctx.quadraticCurveTo(50, this.canvasHeight * 0.5, 100, this.canvasHeight * 0.58);
        ctx.quadraticCurveTo(150, this.canvasHeight * 0.52, 200, this.canvasHeight * 0.55);
        ctx.lineTo(200, this.canvasHeight);
        ctx.lineTo(0, this.canvasHeight);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#1e401a';
        ctx.beginPath();
        ctx.moveTo(500, this.canvasHeight * 0.55);
        ctx.quadraticCurveTo(550, this.canvasHeight * 0.5, 600, this.canvasHeight * 0.56);
        ctx.quadraticCurveTo(650, this.canvasHeight * 0.51, 700, this.canvasHeight * 0.55);
        ctx.lineTo(700, this.canvasHeight);
        ctx.lineTo(500, this.canvasHeight);
        ctx.closePath();
        ctx.fill();
        
        this.drawTrees(ctx);
    }
    
    drawTrees(ctx) {
        ctx.fillStyle = '#2d5a27';
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(30 + i * 20, this.canvasHeight * 0.58);
            ctx.lineTo(45 + i * 20, this.canvasHeight * 0.45);
            ctx.lineTo(60 + i * 20, this.canvasHeight * 0.58);
            ctx.closePath();
            ctx.fill();
        }
        
        for (let i = 0; i < 2; i++) {
            ctx.beginPath();
            ctx.moveTo(620 + i * 30, this.canvasHeight * 0.56);
            ctx.lineTo(635 + i * 30, this.canvasHeight * 0.42);
            ctx.lineTo(650 + i * 30, this.canvasHeight * 0.56);
            ctx.closePath();
            ctx.fill();
        }
    }
    
    drawHiddenLayer() {
        const ctx = this.overlayCtx;
        ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        ctx.globalAlpha = this.opacity;
        ctx.globalCompositeOperation = this.blendMode;
        
        if (this.currentTool === 'uv') {
            this.drawUVLayer(ctx);
        } else if (this.currentTool === 'ir') {
            this.drawIRLayer(ctx);
        } else if (this.currentTool === 'chemical') {
            this.drawChemicalLayer(ctx);
        }
        
        if (this.layers.sketch) {
            this.drawSketchLayer(ctx);
        }
        
        if (this.layers.hidden) {
            this.drawSecretSymbols(ctx);
        }
        
        if (this.layers.star) {
            this.drawStarChart(ctx);
        }
        
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    }
    
    drawUVLayer(ctx) {
        ctx.fillStyle = 'rgba(147, 51, 234, 0.15)';
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        ctx.strokeStyle = 'rgba(147, 51, 234, 0.4)';
        ctx.lineWidth = 2;
        
        this.cluePositions.forEach(clue => {
            ctx.beginPath();
            ctx.arc(clue.x, clue.y, clue.radius + 10, 0, Math.PI * 2);
            ctx.stroke();
        });
        
        ctx.fillStyle = 'rgba(147, 51, 234, 0.6)';
        ctx.font = 'bold 24px serif';
        ctx.textAlign = 'center';
        this.cluePositions.forEach(clue => {
            ctx.fillText(clue.symbol, clue.x, clue.y + 8);
        });
    }
    
    drawIRLayer(ctx) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
        ctx.lineWidth = 1;
        
        const gridSize = 40;
        for (let x = 0; x < this.canvasWidth; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.canvasHeight);
            ctx.stroke();
        }
        for (let y = 0; y < this.canvasHeight; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.canvasWidth, y);
            ctx.stroke();
        }
        
        ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
        ctx.font = '12px monospace';
        this.cluePositions.forEach((clue, index) => {
            ctx.fillText(`(${clue.x}, ${clue.y})`, clue.x - 30, clue.y + 35);
        });
    }
    
    drawChemicalLayer(ctx) {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        ctx.fillStyle = 'rgba(59, 130, 246, 0.3)';
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * this.canvasWidth;
            const y = Math.random() * this.canvasHeight;
            const r = Math.random() * 3 + 1;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)';
        ctx.lineWidth = 1.5;
        this.cluePositions.forEach((clue, i) => {
            if (i < this.cluePositions.length - 1) {
                const nextClue = this.cluePositions[i + 1];
                ctx.beginPath();
                ctx.moveTo(clue.x, clue.y);
                ctx.lineTo(nextClue.x, nextClue.y);
                ctx.stroke();
            }
        });
    }
    
    drawSketchLayer(ctx) {
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(0, this.canvasHeight * 0.6);
        ctx.lineTo(this.canvasWidth, this.canvasHeight * 0.6);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.canvasWidth / 2, 0);
        ctx.lineTo(this.canvasWidth / 2, this.canvasHeight);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(this.canvasWidth, this.canvasHeight);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.canvasWidth, 0);
        ctx.lineTo(0, this.canvasHeight);
        ctx.stroke();
        
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, this.canvasHeight * 0.3);
        ctx.lineTo(this.canvasWidth, this.canvasHeight * 0.3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, this.canvasHeight * 0.9);
        ctx.lineTo(this.canvasWidth, this.canvasHeight * 0.9);
        ctx.stroke();
    }
    
    drawSecretSymbols(ctx) {
        ctx.fillStyle = 'rgba(255, 200, 100, 0.7)';
        ctx.font = 'bold 16px serif';
        ctx.textAlign = 'center';
        
        const symbols = [
            { x: 150, y: 180, text: '☽' },
            { x: 350, y: 120, text: '★' },
            { x: 520, y: 250, text: '☉' },
            { x: 220, y: 350, text: '♈' },
            { x: 480, y: 380, text: 'Ω' }
        ];
        
        symbols.forEach(symbol => {
            ctx.fillText(symbol.text, symbol.x, symbol.y + 6);
            
            ctx.strokeStyle = 'rgba(255, 200, 100, 0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(symbol.x, symbol.y, 35, 0, Math.PI * 2);
            ctx.stroke();
        });
        
        ctx.fillStyle = 'rgba(255, 200, 100, 0.5)';
        ctx.font = '10px monospace';
        const codeWords = ['LUNA', 'POLARIS', 'SOL', 'ARIES', 'OMEGA'];
        symbols.forEach((symbol, i) => {
            ctx.fillText(codeWords[i], symbol.x, symbol.y + 25);
        });
    }
    
    drawStarChart(ctx) {
        ctx.strokeStyle = 'rgba(100, 200, 255, 0.5)';
        ctx.lineWidth = 1.5;
        
        const centerX = 350;
        const centerY = 100;
        
        for (let r = 30; r <= 150; r += 30) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        for (let angle = 0; angle < 360; angle += 30) {
            const rad = angle * Math.PI / 180;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(centerX + Math.cos(rad) * 150, centerY + Math.sin(rad) * 150);
            ctx.stroke();
        }
        
        ctx.fillStyle = 'rgba(100, 200, 255, 0.8)';
        const starPositions = [
            { x: centerX, y: centerY - 100, label: 'P' },
            { x: centerX + 87, y: centerY - 50, label: 'A' },
            { x: centerX + 87, y: centerY + 50, label: 'L' },
            { x: centerX, y: centerY + 100, label: 'I' },
            { x: centerX - 87, y: centerY + 50, label: 'S' },
            { x: centerX - 87, y: centerY - 50, label: '*' }
        ];
        
        starPositions.forEach(star => {
            ctx.beginPath();
            ctx.arc(star.x, star.y, 5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(star.label, star.x, star.y - 12);
        });
    }
    
    checkClueClick(x, y) {
        if (!this.layers.hidden && this.currentTool === 'visible') return;
        
        this.cluePositions.forEach(clue => {
            const distance = Math.sqrt((x - clue.x) ** 2 + (y - clue.y) ** 2);
            if (distance <= clue.radius + 10 && !this.discoveredClues.includes(clue.id)) {
                this.discoverClue(clue);
            }
        });
    }
    
    discoverClue(clue) {
        this.discoveredClues.push(clue.id);
        
        const cluesList = document.getElementById('cluesList');
        const clueItem = document.createElement('div');
        clueItem.className = 'clue-item';
        clueItem.innerHTML = `<strong>${clue.symbol} ${clue.name}</strong><br>${clue.hint}`;
        cluesList.appendChild(clueItem);
        
        this.updateProgress();
    }
    
    updateProgress() {
        const progress = this.discoveredClues.length / this.totalClues * 100;
        document.getElementById('progressFill').style.width = progress + '%';
        document.getElementById('progressText').textContent = 
            `${this.discoveredClues.length}/${this.totalClues} 线索已发现`;
        
        if (this.discoveredClues.length === this.totalClues) {
            setTimeout(() => {
                document.getElementById('victoryPanel').classList.remove('hidden');
            }, 500);
        }
    }
    
    checkCodex() {
        const input = document.getElementById('codexInput').value.toUpperCase().trim();
        const resultDiv = document.getElementById('codexResult');
        
        if (input === this.codexPhrases[this.currentCodexIndex]) {
            resultDiv.className = 'codex-result success';
            resultDiv.textContent = `正确！发现密码片段 ${this.currentCodexIndex + 1}/${this.codexPhrases.length}`;
            
            this.currentCodexIndex++;
            document.getElementById('codexInput').value = '';
            
            if (this.currentCodexIndex >= this.codexPhrases.length) {
                setTimeout(() => {
                    document.getElementById('victoryPanel').classList.remove('hidden');
                }, 1000);
            }
        } else {
            resultDiv.className = 'codex-result error';
            resultDiv.textContent = '密码不正确，请继续探索画作寻找线索';
        }
        
        setTimeout(() => {
            resultDiv.style.display = 'none';
        }, 3000);
    }
    
    redraw() {
        this.drawInitialScene();
        this.drawHiddenLayer();
    }
    
    resetGame() {
        this.discoveredClues = [];
        this.currentCodexIndex = 0;
        this.layers = {
            visible: true,
            sketch: false,
            hidden: false,
            star: false
        };
        
        document.getElementById('layer-visible').checked = true;
        document.getElementById('layer-sketch').checked = false;
        document.getElementById('layer-hidden').checked = false;
        document.getElementById('layer-star').checked = false;
        
        document.getElementById('cluesList').innerHTML = '';
        document.getElementById('codexInput').value = '';
        document.getElementById('progressFill').style.width = '0%';
        document.getElementById('progressText').textContent = '0/5 线索已发现';
        
        document.getElementById('victoryPanel').classList.add('hidden');
        document.getElementById('storyPanel').classList.remove('hidden');
        
        this.selectTool('visible');
        this.redraw();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ArtHistoryGame();
});
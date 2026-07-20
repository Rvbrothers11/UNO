const colors = ['red', 'blue', 'green', 'yellow'];
const values = ['0', '1', '1', '2', '2', '3', '3', '4', '4', '5', '5', '6', '6', '7', '7', '8', '8', '9', '9', 'skip', 'skip', 'reverse', 'reverse', 'draw2', 'draw2'];
const wilds = ['wild', 'wild', 'wild', 'wild', 'wild4', 'wild4', 'wild4', 'wild4'];

let deck = [];
let discardPile = [];
let players = {
    player: [],
    bot1: [],
    bot2: [],
    bot3: [],
    bot4: []
};

let currentTurn = 'player';
const turnOrder = ['player', 'bot1', 'bot2', 'bot3', 'bot4'];

const stylePatch = document.createElement('style');
stylePatch.innerHTML = `
    .center-value { font-size: 24px !important; text-align: center; line-height: 1; word-wrap: break-word; padding: 5px; }
    .corner { font-size: 11px !important; }
`;
document.head.appendChild(stylePatch);

const catchBtn = document.createElement('button');
catchBtn.id = 'catch-button';
catchBtn.textContent = 'CATCH!';
catchBtn.style.background = '#8e44ad';
document.querySelector('.player-controls').appendChild(catchBtn);

const resetBtn = document.createElement('button');
resetBtn.id = 'reset-btn';
resetBtn.textContent = 'NEW GAME';
resetBtn.style.background = '#2c3e50';
document.querySelector('.player-controls').appendChild(resetBtn);

const endTurnBtn = document.createElement('button');
endTurnBtn.id = 'end-turn-button';
endTurnBtn.textContent = 'END TURN';
endTurnBtn.style.background = '#e67e22';
endTurnBtn.classList.add('hidden'); 
document.querySelector('.player-controls').appendChild(endTurnBtn);

let playDirection = 1; 
let pendingDraw = 0; 
let unoStatus = { player: false, bot1: false, bot2: false, bot3: false, bot4: false };
let currentStackedValue = null;
let accumulatedSkips = 0;
let hasPlayedThisTurn = false;
let turnPlayedValue = null;
let hasDrawnThisTurn = false;

function safeDraw(playerKey, amount) {
    for (let i = 0; i < amount; i++) {
        if (deck.length === 0) {
            const topCard = discardPile.pop();
            deck = [...discardPile];
            discardPile = [topCard];
            shuffleDeck();
            if (deck.length === 0) break;
        }
        players[playerKey].push(deck.pop());
    }
}

function buildDeck() {
    deck = [];
    for (let color of colors) {
        for (let value of values) {
            deck.push({ color: color, value: value, type: 'normal' });
        }
    }
    for (let wild of wilds) {
        deck.push({color: 'black', value: wild, type: 'wild'});
    }
}

function shuffleDeck() {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function dealCards() {
    for (let i = 0; i < 7; i++) {
        for (let key in players) {
            players[key].push(deck.pop());
        }
    }
}

function renderHands() {
    const hexColors = { 'red': '#e74c3c', 'blue': '#3498db', 'green': '#2ecc71', 'yellow': '#f1c40f', 'black': '#2c3e50' };
    const playerHandDiv = document.getElementById('hand-player');
    playerHandDiv.innerHTML = '';

    players.player.forEach((card, index) => {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        cardEl.style.backgroundColor = hexColors[card.color];
        cardEl.onclick = () => playCard(index);

        let displayValue = getCardDisplay(card.value);

        cardEl.innerHTML = `
            <span class="corner top-left">${displayValue}</span>
            <div class="center-oval">
                <span class="center-value">${displayValue}</span>
            </div>
            <span class="corner bottom-right">${displayValue}</span>
        `;
        playerHandDiv.appendChild(cardEl);
    });

    const bots = ['bot1', 'bot2', 'bot3', 'bot4'];
    bots.forEach(botId => {
        const botHandDiv = document.getElementById(`hand-${botId}`);
        const countSpan = document.getElementById(`count-${botId}`);
        if (botHandDiv && countSpan) {
            botHandDiv.innerHTML = '';
            countSpan.textContent = players[botId].length;
            players[botId].forEach(() => {
                const cardEl = document.createElement('div');
                cardEl.className = 'card card-back';
                cardEl.textContent = 'UNO';
                botHandDiv.appendChild(cardEl);
            });
        }
    });
}

function updateDiscardPileUI() {
    const topCard = discardPile[discardPile.length - 1];
    const discardDiv = document.getElementById('discard-pile');
    discardDiv.innerHTML = '';
    const startCardEl = document.createElement('div');
    startCardEl.className = 'card';
    const hexColors = { 'red': '#e74c3c', 'blue': '#3498db', 'green': '#2ecc71', 'yellow': '#f1c40f', 'black': '#2c3e50'};
    
    const activeColor = topCard.chosenColor || topCard.color;
    startCardEl.style.backgroundColor = hexColors[activeColor];

    let displayValue = getCardDisplay(topCard.value);

    startCardEl.innerHTML = `
        <span class="corner top-left">${displayValue}</span>
        <div class="center-oval">
            <span class="center-value">${displayValue}</span>
        </div>
        <span class="corner bottom-right">${displayValue}</span>
    `;
    discardDiv.appendChild(startCardEl);
}

function getCardDisplay(cardValue) {
    if (cardValue === 'wild4') return '+4';
    if (cardValue === 'draw2') return '+2';
    if (cardValue === 'wild') return 'WILD';
    if (cardValue === 'reverse') return '⇄';
    if (cardValue === 'skip') return '⊘';
    return cardValue.toUpperCase();
}

function isValidMove(selectedCard) {
    if (pendingDraw > 0) {
        return selectedCard.value === currentStackedValue;
    }   
    const topCard = discardPile[discardPile.length - 1];
    if (selectedCard.type === 'wild') return true;
    
    const activeColor = topCard.chosenColor || topCard.color; 
    return selectedCard.color === activeColor || selectedCard.value === topCard.value;
}

function applyCardAction(card) {
    if (card.value === 'reverse') {
        playDirection *= -1; 
        document.getElementById('game-message').textContent = "Direction Reversed!";
    } 
    else if (card.value === 'skip') {
        accumulatedSkips += 1;
    } 
    else if (card.value === 'draw2') {
        pendingDraw += 2;
        currentStackedValue = 'draw2';
    } 
    else if (card.value === 'wild4') {
        pendingDraw += 4;
        currentStackedValue = 'wild4';
    }
}

function playCard(index) {
    if (currentTurn !== 'player') return;
    const selectedCard = players.player[index];

    if (hasPlayedThisTurn) {
        if (selectedCard.value !== turnPlayedValue) {
            document.getElementById('game-message').textContent = "You can only stack cards of the exact same value!";
            return;
        }
    } 
    else {
        if (!isValidMove(selectedCard)) {
            document.getElementById('game-message').textContent = "Nope! Color or number must match. Try again!";
            return;
        }
    }

    players.player.splice(index, 1);
    discardPile.push(selectedCard);
    renderHands();

    hasPlayedThisTurn = true;
    turnPlayedValue = selectedCard.value;
    endTurnBtn.classList.remove('hidden');
    document.getElementById('draw-button').classList.add('hidden');

    if (players.player.length === 1 && unoStatus['player'] !== 'safe') {
        unoStatus['player'] = 'vulnerable';
    }

    if (selectedCard.type === 'wild') {
        document.getElementById('color-picker').classList.remove('hidden');
        document.getElementById('game-message').textContent = "Choose a color!";
    } 
    else {
        updateDiscardPileUI();
        applyCardAction(selectedCard);
        document.getElementById('game-message').textContent = "Play another matching card or click End Turn.";
    }
}

document.querySelectorAll('.color-btn').forEach(btn => {
    btn.onclick = (e) => {
        const chosenColor = e.target.getAttribute('data-color');
        const topCard = discardPile[discardPile.length - 1];
        
        topCard.chosenColor = chosenColor; 
        document.getElementById('color-picker').classList.add('hidden'); 
        updateDiscardPileUI(); 
        
        applyCardAction(topCard);
        document.getElementById('game-message').textContent = `You chose ${chosenColor.toUpperCase()}!`;
    };
});

endTurnBtn.onclick = () => {
    if (currentTurn !== 'player') return;
    if (!document.getElementById('color-picker').classList.contains('hidden')) return;
    passTurn();
};

document.getElementById('draw-button').onclick = () => {
    if (currentTurn !== 'player' || hasDrawnThisTurn) return;
    if (pendingDraw > 0) {
        document.getElementById('game-message').textContent = `You drew ${pendingDraw} cards!`;
        safeDraw('player', pendingDraw);
        pendingDraw = 0;
        currentStackedValue = null;
        renderHands();
        setTimeout(() => passTurn(), 1000);
        return;
    }

    safeDraw('player', 1);
    renderHands();
    hasDrawnThisTurn = true;
    document.getElementById('game-message').textContent = "You drew a card.";
    document.getElementById('draw-button').classList.add('hidden');
    endTurnBtn.classList.remove('hidden');
    
};

function passTurn() {
    for (let key in players) {
        if (players[key].length === 0) {
            document.getElementById('turn-indicator').textContent = `${key.toUpperCase()} WINS!`;
            document.getElementById('game-message').textContent = "Game Over!";
            currentTurn = 'game_over';
            return;
        }
    }

    let currentIndex = turnOrder.indexOf(currentTurn);
    let step = 1 + accumulatedSkips; 
    accumulatedSkips = 0;
    
    currentIndex = (currentIndex + (step * playDirection) + turnOrder.length) % turnOrder.length;
    currentTurn = turnOrder[currentIndex];

    document.getElementById('turn-indicator').textContent = `${currentTurn.toUpperCase()}'s Turn`;

    hasPlayedThisTurn = false;
    hasDrawnThisTurn = false;
    turnPlayedValue = null;

    endTurnBtn.classList.add('hidden');
    document.getElementById('draw-button').classList.remove('hidden');

    if (currentTurn !== 'player') {
        setTimeout(playBotTurn, 1500);
    } 
    else {
        document.getElementById('turn-indicator').textContent = "Your Turn!";
        if (pendingDraw > 0) {
            let canStack = players.player.some(c => c.value === currentStackedValue);
            if (canStack) {
                document.getElementById('game-message').textContent = `Stack a +${currentStackedValue==='draw2'?2:4} or click Draw to take ${pendingDraw} cards!`;
            } 
            else {
                document.getElementById('game-message').textContent = `You must draw ${pendingDraw} cards! Click Draw.`;
            }
        } 
        else {
            document.getElementById('game-message').textContent = "Play a card or draw.";
        }
        if (players.player.length > 1) unoStatus['player'] = false; 
    }
}

function playBotTurn() {
    if (currentTurn === 'game_over') return;
    let botHand = players[currentTurn];
    let playedCards = [];

    if (pendingDraw > 0) {
        let canStackPenalty = botHand.some(c => c.value === currentStackedValue);
        if (canStackPenalty) {
            for (let i = botHand.length - 1; i >= 0; i--) {
                if (botHand[i].value === currentStackedValue) {
                    playedCards.push(botHand.splice(i, 1)[0]);
                }
            }
        } else {
            document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} draws ${pendingDraw} cards!`;
            safeDraw(currentTurn, pendingDraw);
            pendingDraw = 0;
            currentStackedValue = null;
            updateDiscardPileUI();
            renderHands();
            setTimeout(() => passTurn(), 1500);
            return;
        }
    } else {
        let firstCardIndex = botHand.findIndex(c => isValidMove(c));
        if (firstCardIndex !== -1) {
            let matchValue = botHand[firstCardIndex].value;
            for (let i = botHand.length - 1; i >= 0; i--) {
                if (botHand[i].value === matchValue) {
                    playedCards.push(botHand.splice(i, 1)[0]);
                }
            }
        }
    }

    if (playedCards.length > 0) {
        let wasStacking = pendingDraw > 0;
        playedCards.forEach(card => {
            if (card.type === 'wild') {
                card.chosenColor = colors[Math.floor(Math.random() * colors.length)];
            }
            discardPile.push(card);
            applyCardAction(card);
        });
        
        updateDiscardPileUI();
        renderHands();

        if (botHand.length === 1) {
            if (Math.random() > 0.2) {
                unoStatus[currentTurn] = 'safe';
                document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} yells UNO!`;
            } 
            else {
                unoStatus[currentTurn] = 'vulnerable';
                document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} played a card... (They forgot UNO!)`;
            }
        } 
        else {
            if (wasStacking) {
                document.getElementById('game-message').textContent = `Oh no! ${currentTurn.toUpperCase()} stacked! Next player draws ${pendingDraw}!`;
            }
            else {
                document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} played ${playedCards.length} card(s).`;
            }
        }

        setTimeout(() => passTurn(), 2000);
    } 
    else {
        safeDraw(currentTurn, 1);
        document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} drew a card.`;
        updateDiscardPileUI();
        renderHands();
        setTimeout(() => passTurn(), 1500);
    }
}

function startGame() {
    document.getElementById('turn-indicator').textContent = "Dealing Cards...";
    buildDeck();
    shuffleDeck();
    dealCards();

    let startingCard = deck.pop();
    while (startingCard.type === 'wild' || startingCard.value === 'skip' || startingCard.value === 'reverse' || startingCard.value === 'draw2') {
        deck.unshift(startingCard);
        startingCard = deck.pop();
    }
    discardPile.push(startingCard);

    updateDiscardPileUI();
    renderHands();

    setTimeout(() => {
        document.getElementById('turn-indicator').textContent = "Your Turn!";
        document.getElementById('game-message').textContent = "Play a card that matches color or value.";
    }, 1000);
}

document.getElementById('uno-button').onclick = () => {
    if (players.player.length <= 2) {
        unoStatus['player'] = 'safe';
        document.getElementById('game-message').textContent = "You yelled UNO!";
    }
};

document.getElementById('catch-button').onclick = () => {
    let caughtSomeone = false;
    for (let key in players) {
        if (players[key].length === 1 && unoStatus[key] === 'vulnerable') {
            document.getElementById('game-message').textContent = `Caught ${key.toUpperCase()}! They draw 2.`;
            safeDraw(key, 2);
            unoStatus[key] = 'safe'; 
            caughtSomeone = true;
            renderHands();
        }
    }
    if (!caughtSomeone) document.getElementById('game-message').textContent = "Nobody to catch!";
};

setInterval(() => {
    if(currentTurn === 'game_over') return;
    
    let vulnerablePlayer = Object.keys(players).find(key => players[key].length === 1 && unoStatus[key] === 'vulnerable');
    
    if (vulnerablePlayer) { 
        setTimeout(() => {
            if (unoStatus[vulnerablePlayer] === 'vulnerable' && players[vulnerablePlayer].length === 1) { 
                let catcher = ['bot1','bot2','bot3','bot4'][Math.floor(Math.random()*4)];
                if(catcher === vulnerablePlayer) return; 
                
                document.getElementById('game-message').textContent = `${catcher.toUpperCase()} caught ${vulnerablePlayer.toUpperCase()}! Draw 2.`;
                safeDraw(vulnerablePlayer, 2);
                unoStatus[vulnerablePlayer] = 'safe';
                renderHands();
            }
        }, Math.random() * 2000 + 1500);
    }
}, 2000);

function resetGame() {
    deck = [];
    discardPile = [];
    
    players = {
        player: [], bot1: [], bot2: [], bot3: [], bot4: []
    };

    currentTurn = 'player';
    playDirection = 1;
    pendingDraw = 0;
    accumulatedSkips = 0;
    currentStackedValue = null;
    hasPlayedThisTurn = false;
    hasDrawnThisTurn = false;
    turnPlayedValue = null;
    unoStatus = { player: false, bot1: false, bot2: false, bot3: false, bot4: false};

    endTurnBtn.classList.add('hidden');
    document.getElementById('draw-button').classList.remove('hidden');
    document.getElementById('color-picker').classList.add('hidden');
    
    startGame(); 
}

resetBtn.onclick = resetGame;

startGame();
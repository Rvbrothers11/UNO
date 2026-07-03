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

let playDirection = 1; 
let pendingDraw = 0; 
let unoStatus = { player: false, bot1: false, bot2: false, bot3: false, bot4: false };

const endTurnBtn = document.createElement('button');
endTurnBtn.id = 'end-turn-button';
endTurnBtn.textContent = 'END TURN';
endTurnBtn.style.background = '#e67e22';
endTurnBtn.classList.add('hidden'); // Hidden until you stack
document.querySelector('.player-controls').appendChild(endTurnBtn);

let cardsPlayedThisTurn = 0;
let currentStackedValue = null;
let accumulatedSkips = 0; 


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

        let displayValue = card.value.toUpperCase();
        if (card.value === 'wild4') displayValue = '+4';
        else if (card.value === 'draw2') displayValue = '+2';
        else if (card.value === 'wild') displayValue = 'WILD';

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

function isValidMove(selectedCard) {
    const topCard = discardPile[discardPile.length - 1];
    
    if (selectedCard.type === 'wild') return true;
    
    // Check against chosen color if a wild was just played
    const activeColor = topCard.chosenColor || topCard.color; 
    return selectedCard.color === activeColor || selectedCard.value === topCard.value;
}

function playCard(index) {
    if (currentTurn !== 'player') return;
    const selectedCard = players.player[index];
    
    if (isValidMove(selectedCard)) {
        players.player.splice(index, 1);
        discardPile.push(selectedCard);
        renderHands(); 
        
        if (players.player.length === 1 && unoStatus['player'] !== 'safe') {
            unoStatus['player'] = 'vulnerable';
        }

        if (selectedCard.type === 'wild') {
            document.getElementById('color-picker').classList.remove('hidden');
            document.getElementById('game-message').textContent = "Choose a color!";
        } else {
            updateDiscardPileUI();
            let skip = applyCardAction(selectedCard);
            passTurn(skip);
        }
    }
    else {
        document.getElementById('game-message').textContent = "Nope! Color or number must match. Try again!";
             document.getElementById('game-message').style.color = "#e74c3c";
        setTimeout(() => {
            document.getElementById('game-message').style.color = "#f1c40f";
            document.getElementById('game-message').textContent = "Play a card that matches color or value.";
        }, 1500);
    }
}

document.querySelectorAll('.color-btn').forEach(btn => {
    btn.onclick = (e) => {
        const chosenColor = e.target.getAttribute('data-color');
        const topCard = discardPile[discardPile.length - 1];
        
        topCard.chosenColor = chosenColor; 
        document.getElementById('color-picker').classList.add('hidden'); 
        updateDiscardPileUI(); 
        
        let skip = applyCardAction(topCard);
        document.getElementById('game-message').textContent = `You chose ${chosenColor.toUpperCase()}!`;
        passTurn(skip); 
    };
});


// Color Picker Menu Logic
document.querySelectorAll('.color-btn').forEach(btn => {
    btn.onclick = (e) => {
        const chosenColor = e.target.getAttribute('data-color');
        const topCard = discardPile[discardPile.length - 1];
        
        topCard.chosenColor = chosenColor; 
        
        document.getElementById('color-picker').classList.add('hidden'); 
        updateDiscardPileUI(); 
        
        document.getElementById('game-message').textContent = `You chose ${chosenColor.toUpperCase()}! Waiting for bots...`;
        passTurn(); 
    };
});

// Draw Card Button Logic
document.getElementById('draw-button').onclick = () => {
    if (currentTurn !== 'player') return;
    if (deck.length > 0) {
        players.player.push(deck.pop());
        renderHands();
        document.getElementById('game-message').textContent = "You drew a card.";
        passTurn();
    }
};

function passTurn(skip = false) {
    for (let key in players) {
        if (players[key].length === 0) {
            document.getElementById('turn-indicator').textContent = `${key.toUpperCase()} WINS!`;
            document.getElementById('game-message').textContent = "Game Over!";
            currentTurn = 'game_over';
            return;
        }
    }

    let currentIndex = turnOrder.indexOf(currentTurn);
    let step = skip ? 2 : 1;
    
    currentIndex = (currentIndex + (step * playDirection) + turnOrder.length) % turnOrder.length;
    currentTurn = turnOrder[currentIndex];

    document.getElementById('turn-indicator').textContent = `${currentTurn.toUpperCase()}'s Turn`;
    
    if (pendingDraw > 0) {
        document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} draws ${pendingDraw} cards!`;
        for(let i=0; i<pendingDraw; i++) {
            if(deck.length > 0) players[currentTurn].push(deck.pop());
        }
        pendingDraw = 0;
        renderHands();
        setTimeout(() => passTurn(false), 1500); 
        return;
    }

    if (currentTurn !== 'player') {
        setTimeout(playBotTurn, 1500);
    } else {
        document.getElementById('turn-indicator').textContent = "Your Turn!";
        document.getElementById('game-message').textContent = "Play a card or draw.";
        if (players.player.length > 1) unoStatus['player'] = false; 
    }
}


function playBotTurn() {
    if (currentTurn === 'game_over') return;
    let botHand = players[currentTurn];
    let playedCardIndex = -1;

    for (let i = 0; i < botHand.length; i++) {
        if (isValidMove(botHand[i])) { playedCardIndex = i; break; }
    }
    
    if (playedCardIndex !== -1) {
        let selectedCard = botHand.splice(playedCardIndex, 1)[0];
        
        if (selectedCard.type === 'wild') {
            selectedCard.chosenColor = colors[Math.floor(Math.random() * colors.length)];
        }
        
        discardPile.push(selectedCard);
        updateDiscardPileUI();
        renderHands();

        if (botHand.length === 1) {
            if (Math.random() > 0.2) {
                unoStatus[currentTurn] = 'safe';
                document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} yells UNO!`;
            } else {
                unoStatus[currentTurn] = 'vulnerable';
                document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} played a card... (They forgot UNO!)`;
            }
        } else {
            document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} played a card.`;
        }

        let skip = applyCardAction(selectedCard);
        setTimeout(() => passTurn(skip), 1500);
    } else {
        if (deck.length > 0) botHand.push(deck.pop());
        document.getElementById('game-message').textContent = `${currentTurn.toUpperCase()} drew a card.`;
        updateDiscardPileUI();
        renderHands();
        setTimeout(() => passTurn(false), 1500);
    }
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

    let displayValue = topCard.value.toUpperCase();
    if (topCard.value === 'wild4') displayValue = '+4';
    else if (topCard.value === 'draw2') displayValue = '+2';
    else if (topCard.value === 'wild') displayValue = 'WILD';

    startCardEl.innerHTML = `
        <span class="corner top-left">${displayValue}</span>
        <div class="center-oval">
            <span class="center-value">${displayValue}</span>
        </div>
        <span class="corner bottom-right">${displayValue}</span>
    `;
    
    discardDiv.appendChild(startCardEl);
}

function startGame() {
    document.getElementById('turn-indicator').textContent = "Dealing Cards...";
    buildDeck();
    shuffleDeck();
    dealCards();

    let startingCard = deck.pop();
    while (startingCard.type === 'wild') {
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

function getCardDisplay(cardValue) {
    if (cardValue === 'wild4') return '+4';
    if (cardCard === 'draw2') return '+2';
    if (cardValue === 'wild') return 'WILD';
    if (cardValue === 'reverse') return '⇄';
    if (cardValue === 'skip') return '⊘';
    return cardValue.toUpperCase();
}

function applyCardAction(card) {
    if (card.value === 'reverse') {
        playDirection *= -1; 
        document.getElementById('game-message').textContent = "Direction Reversed!";
    } else if (card.value === 'skip') {
        accumulatedSkips += 1;
    } else if (card.value === 'draw2') {
        pendingDraw += 2;
    } else if (card.value === 'wild4') {
        pendingDraw += 4;
    }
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
            for(let i=0; i<2; i++) if (deck.length>0) players[key].push(deck.pop());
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
                for(let i=0; i<2; i++) if (deck.length>0) players[vulnerablePlayer].push(deck.pop());
                unoStatus[vulnerablePlayer] = 'safe';
                renderHands();
            }
        }, Math.random() * 2000 + 1500);
    }
}, 2000);


startGame();
const colors = ['red', 'blue', 'green', 'yellow'];
const values = ['0', '1', '1', '2', '2', '3', '3', '4', '4', '5', '5', '6', '6', '7', '7', '8', '8', '9', '9', 'skip', 'skip', 'reverse', 'reverse', 'draw2', 'draw2'];
const wilds = ['wild', 'wild', 'wild', 'wild', 'wild4', 'wild4', 'wild4', 'wild4',];

let deck = [];
let discardPile = [];
let players = {
    player: [],
    bot1: [],
    bot2: [],
    bot3: [],
    bot4: []
};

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

    player.player.forEach(card => {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        cardEl.style.backgroundColor = hexColors[card.color];
        cardEl.style.color = 'white';

        if (card.value === 'wild4') {
            cardEl.textContent = '+4';
        }
        else if (card.value === 'draw2') {
            cardEl.textContent = '+2';
        }
        else {
            cardEl.textContent = card.value.toUpperCase();
        }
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

    const discardDiv = document.getElementById('discard-pile');
    discardDiv.innerHTML = '';
    const startCardEl = document.createElement('div');
    startCardEl.className = 'card';
    const hexColors = { 'red': '#e74c3c', 'blue': '#3498db', 'green': '#2ecc71', 'yellow': '#f1c40f' }; 
    startCardEl.style.backgroundColor = hexColors[startingCard.color];
    startCardEl.style.color = 'white';
    startCardEl.textContent = startingCard.value.toUpperCase();
    discardDiv.appendChild(startCardEl);

    renderHands();

    setTimeout(() => {
        document.getElementById('turn-indicator').textContent = "Your Turn!";
        document.getElementById('game-message').textContent = "Play a card that matches color or value.";
    }, 1000);
}

startGame();
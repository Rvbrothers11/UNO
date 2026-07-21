UNO

<img width="1872" height="1170" alt="image" src="https://github.com/user-attachments/assets/8f9e6f50-6201-40c9-9456-4cb9d9993f4a" />

<img width="1280" height="707" alt="image" src="https://github.com/user-attachments/assets/35b42171-2e62-4d3b-9272-45d2794e6180" />

A easy to use, 1 person UNO game built directly for your web browser. This project was built for #horizons!

I always wanted to play uno online, but without the hassle of downloading a new app or going through various logins and other annoying things. So I created my own UNO website. 
For now I have kept this a 1 player game, with plans for a multiplayer extension coming up soon. YAYYYYY!

**How to play / Rules of the Game:**
**Our Custom UNO Rules**
**The Basics**

* The game starts with 7 cards dealt to you and all 4 bots.
* The ultimate goal is to empty your hand before anyone else.
* On your turn, you must play a card that matches the color, number, or symbol of the card currently on top of the discard pile.
* If you cannot make a move, you have to click "Draw Card". If the card you just pulled can be played, you can drop it imediatelly. If not, click the "End Turn" button to pass.

**Standard Action Cards**

* **Skip:** Skips the turn of the next player in the rotation.
* **Reverse:** Reverses the current direction of play.
* **+2 (Draw 2):** Hits the next player with a 2-card penalty.
* **Wild:** Allows you to change the active color on the board.
* **Wild +4:** Allows you to change the active color and hits the next player with a 4-card penalty.

**Custom Stacking Mechanics**

* **Multi-Card Combos:** You can play multiple cards in a single turn as long as they have the exact same face value (for example, dropping two Green 7s and a Blue 7 at the same time). Just click them one after the other. The effects stack, meaning playing three Skip cards will literally skip the next three people. You must click "End Turn" when you are finished building your stack.
* **Penalty Deflection:** If the person before you plays a +2 or +4, you are forced to draw unless you can defend yourelf. To deflect the attack, you must play the exact same type of penalty card on top of it (+2 on a +2, or +4 on a +4). This adds your penalty to the running total and passes it to the next victim. If you cannot stack to save yourself, you have to hit Draw to take the total accumulated penalty cards.

**UNO and The Catch Rule**

* The moment you play your second-to-last card, you must click the "UNO!" button.
* If you forget to click it, your status becomes vunerable.
* If you notice a bot has 1 card left and forgot to call it, hit the "CATCH!" button. If you successfully catch them, they are forced to draw 2 penalty cards.
* The bots are also scanning for this, so if you forget to call UNO, they will catch you and force you to draw 2 as well.

To use it locally:

Clone or download this repository to your computer. Double-click the index.html file to open it in any modern web browser (Chrome, Safari, Firefox, etc.). YAY It works!!!

To use the site (link): (https://uno-green.vercel.app/)

How It Works: This project is built from scratch using the core languages of the web:

HTML: Structures the different views (Dashboard, Notes, Tools). CSS: Uses CSS Grid to create a flawless, responsive button layout. JavaScript: The brain of the app. It handles the mathematical logic, and uses the browser's localStorage API to save your history and data.

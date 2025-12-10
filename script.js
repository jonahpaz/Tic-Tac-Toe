const gameboard = (function Gameboard() {
    const rows = 3;
    const columns = 3;
    const gameboard = [];
    const startBoard = () => {
        for (let i = 0; i < rows; i++) {
            gameboard[i] = [];
            for (let j = 0; j < columns; j++) {
                gameboard[i].push(Cell());
            }
        }
    }
    startBoard();
    const getBoard = () => gameboard;

    const markCell = (row, column, currentPlayer) => {
        if (gameboard[row][column].getMarker() === "") {
            gameboard[row][column].setMarker(currentPlayer);
            return true;
        } else {
            console.log(
                "This position is already marked. Please, try again"
            );
            return false;
        }
    }

    const getBoardConsole = () => {
        let consoleGameboard = gameboard.map(
            row => row.map (
                cell => cell.getMarker()
            )
        );
        console.log(consoleGameboard);
    }

    const winningAreas  = [];
    const startWinningAreas = () => {

    
        for (let i = 0; i < rows; i++) {
            let winningArea = gameboard[i];
            winningAreas.push(winningArea);
        }
        for (let j = 0; j < columns; j++) {
            let winningArea =  [];
            for (let i = 0; i < rows; i++) {
                winningArea.push(gameboard[i][j]);
            }
            winningAreas.push(winningArea);
        }
        //The diagonal winning areas of a Tic Tac Toe
        //could've been easily obtained like this:

        //diagonalLeftUpWinningArea = 
        //      [gameboard[0][0], gameboardp[1][1], gameboard[2][2]];
        //diagonalRightDownWinningArea = 
        //      [gameboard[0][2], gameboardp[1][1], gameboard[2][0]];

        //But I wanted to figure out a code that could get me all 
        //posible diagonal lines of any given matrix.

        //The maximum number of diagonals of a matrix is iqual to
        //rows plus columns minus one. In this case 3+3-1 = 5.

        //"k" moves the diagonal downwards. So it has to iterate 5 times.
        //"x" represents the mismatch corretion needed in "i" to count all
        //diagonals. You can try to uncomment the two lines of code (**) 
        //bellow and change x = 0 (**) so that "i" starts at 0 and see how 
        //it leaves out some diagonals. You also have to comment one line (**).
        
        const winningStrike = 3;
        let x = (columns - 1)*(-1); //newGame x
        for (let k = 0; k < columns+rows-1; k++) {
            let winningArea = [];
            let j = 0;
            for (let i = x; i < rows; i++) {
                
                if (i>=0 && i<rows && j>=0 && j<columns) {
                    // winningArea.push([i,j]); //(**)
                    winningArea.push(gameboard[i][j]); //(**) to check again
                }
                j++;
            }
            x++;
            // console.log(winningArea); //(**)
            if (winningArea.length === winningStrike) {
                winningAreas.push(winningArea);
            }
            
        }

        x = (columns - 1)*(-1); //(**)
        for (let k = 0; k < columns+rows-1; k++) {
            let winningArea = [];
            let j = 2;
            for (let i = x; i < rows; i++) {
                
                if (i>=0 && i<rows && j>=0 && j<columns) {
                    // winningArea.push([i,j]); //(**)
                    winningArea.push(gameboard[i][j]); //(**) to check what I explained above you have to comment this line
                }
                j--;
            }
            x++;
            // console.log(winningArea); //(**)
            if (winningArea.length === winningStrike) {
                winningAreas.push(winningArea);
            }
            
        }
    }
    startWinningAreas();

    const getWinningAreas = () => winningAreas;

    const resetBoardAndWinningAreas = () => {
        gameboard.lenght = 0;
        startBoard();
        winningAreas.length = 0;
        startWinningAreas();
    }

    return {
        getBoard, 
        markCell, 
        getBoardConsole, 
        getWinningAreas, 
        resetBoardAndWinningAreas
    };
})();


function Cell() {
    let marker = "";
    const getMarker = () => marker;
    const setMarker = (currentPlayer) => {
        marker = currentPlayer.marker;
    };
    return {getMarker, setMarker};
};


function Player(name, marker) {
    return {name, marker, wins: 0};
}


const game = (function GameController() {

    const player1 = Player("Player 1", "X");
    const player2 = Player("Player 2", "O");

    const setPlayer1Name = (name) => {
        player1.name = name || player1.name;
    }
    const setPlayer2Name = (name) => {
        player2.name = name || player2.name;
    }

    let currentPlayer = player1;
    const switchPlayer = () => {
        currentPlayer = 
            currentPlayer === player1 ? 
            player2 : player1;
    }
    const getCurrentPlayer = () => currentPlayer;

    console.log(`Game started. It's ${currentPlayer.name}'s turn.`);
    gameboard.getBoardConsole();
    
    const playRound = (row, column) => {
        let cellStatus = gameboard.markCell(row, column, currentPlayer);
        if (cellStatus) {
            gameboard.getBoardConsole();
            checkWinningAreas();
        }
    }
    
    const gameStatus = {
        status: "",
        message: `Give us your names and start playing.`,
        winner: "",
        losser: "",
        getCurrentPlayer,
    }
    const getGameStatus = () => gameStatus;
    let gameMessage = `Game started. It's ${currentPlayer.name}'s turn.`;
    console.log(gameStatus.message);

    const winningStrike = 3;
    
    const checkWinningAreas = () => {
        let markedCellsWinningAreas =
            gameboard.getWinningAreas().map(winningArea => 
                winningArea.filter(cell => 
                    cell.getMarker() === currentPlayer.marker)
            );
        let fullyMarkedWinningAreas =
            markedCellsWinningAreas.filter(markedWA => 
                markedWA.length === winningStrike
            );

        if (fullyMarkedWinningAreas.length === 0 && 
            gameboard.getBoard().every(row => 
                                row.every(cell => cell.getMarker() !== ""))) {
            gameStatus.status = "draw";
            gameStatus.message = "It's a draw. No one wins.";
            console.log(gameStatus.message);
            gameOver();
        }else if (fullyMarkedWinningAreas.length !== 0) {
            gameStatus.winner = currentPlayer;
            currentPlayer.wins++;
            gameStatus.status = "gameOver";
            gameStatus.message = `Game over. ${currentPlayer.name} wins.
                        Fatality. Flawless victory.`
            gameOver();
            gameStatus.losser = currentPlayer;
            console.log(gameStatus.message);
        } else {
            switchPlayer();
            gameStatus.status = "cellMarker";
            gameStatus.message = `Now it's ${currentPlayer.name}'s turn.`;
            console.log(gameStatus.message);
        }
    }

    const gameOver = () => {
        switchPlayer();
        // gameboard.resetBoardAndWinningAreas(); //This was usefull for the console version
        gameboard.getBoardConsole();
    }

    return {
        playRound,
        setPlayer1Name, 
        setPlayer2Name,
        getGameStatus
    };
})();


function DisplayController() {
    const pageDiv = document.querySelector(".page");
    const gameStatusDiv = document.querySelector(".game-status");
    const boardDiv = document.querySelector(".board");
    const form = document.querySelector(".form");
    const player1Input = document.querySelector("#player-1");
    const player2Input = document.querySelector("#player-2");
    const newGame = document.querySelector(".new-game");
    const start = document.querySelector(".start");
    const scorePlayer1Div = document.querySelector("#player-1-score");
    const scorePlayer2Div = document.querySelector("#player-2-score");
    const scoreName1Div = document.querySelector("#player-1-name");
    const scoreName2Div = document.querySelector("#player-2-name");
    const scoreWins1Div = document.querySelector("#player-1-wins");
    const scoreWins2Div = document.querySelector("#player-2-wins");

    console.log(game.getGameStatus().message);
    gameStatusDiv.textContent = game.getGameStatus().message;
    const gridTAreasArrayRows = [];
    gameboard.getBoard().forEach((row, index) => {
        let rowIndex = index;
        let gridTAreasArrayColumns = [];
        row.forEach((cell, index) => {
            const cellButton = document.createElement("button");
            cellButton.classList.add("cell");
            cellButton.dataset.row = rowIndex;
            cellButton.dataset.column = index;
            cellButton.style.gridArea = `row${rowIndex}column${index}`;
            gridTAreasArrayColumns.push(`row${rowIndex}column${index} `);
            cellButton.addEventListener("click", () => {
                cellButton.textContent = game.getGameStatus().getCurrentPlayer().marker;
                cellButton.dataset.marker = game.getGameStatus().getCurrentPlayer().marker;
                game.playRound(rowIndex, index);
                gameStatusDiv.textContent = game.getGameStatus().message;
                gameStatusDiv.dataset.marker = game.getGameStatus().getCurrentPlayer().marker;
                cellButton.disabled = true;
                start.disabled = true;
                scorePlayer1Div.dataset.marker = game.getGameStatus().getCurrentPlayer().marker;
                scorePlayer2Div.dataset.marker = game.getGameStatus().getCurrentPlayer().marker;
            });
            boardDiv.appendChild(cellButton);
        });
        gridTAreasArrayRows.push(gridTAreasArrayColumns);
    });
    const gridTAreasArrayRowsStrings = 
            gridTAreasArrayRows.map(row => row.join(""));

    boardDiv.style.gridTemplateAreas = 
            `\"${gridTAreasArrayRowsStrings.join("\" \"")}\"`;


    scoreName1Div.textContent = "Player 1";
    scoreName2Div.textContent = "Player 2";
    for (const cell of boardDiv.children) {
                cell.disabled = true;
    }   
    form.addEventListener("submit", (event) => {
        if (game.getGameStatus().status !== "gameOver" &&
            game.getGameStatus().status !== "draw") {
                for (const cell of boardDiv.children) {
                    cell.disabled = false; 
                }
        }
        event.preventDefault();
        let input1value = player1Input.value;
        let input2value = player2Input.value;
        game.setPlayer1Name(input1value);
        game.setPlayer2Name(input2value);
        gameStatusDiv.textContent = `Game started! It's ${game.getGameStatus().getCurrentPlayer().name}'s turn.`;
        scoreName1Div.textContent = input1value || "Player 1";
        scoreName2Div.textContent = input2value || "Player 2";
        player1Input.value = "";
        player1Input.placeholder = "Good luck!";
        player2Input.value= "";
        player2Input.placeholder = "Ganbatte!";
        start.disabled = true;
        scorePlayer1Div.dataset.marker = game.getGameStatus().getCurrentPlayer().marker;
        scorePlayer1Div.dataset.marker = game.getGameStatus().getCurrentPlayer().marker;
    });
 
    gameStatusDiv.dataset.marker = game.getGameStatus().getCurrentPlayer().marker
    //For when the game ends
    boardDiv.addEventListener("click", () => {
        if (game.getGameStatus().status === "gameOver") {
            
            for (const cell of boardDiv.children) {
                cell.disabled = true;
                cell.dataset.winner = game.getGameStatus().winner.marker;
            }

            boardDiv.dataset.winner = game.getGameStatus().winner.marker;
            pageDiv.dataset.winner = game.getGameStatus().winner.marker;
            gameStatusDiv.dataset.marker = game.getGameStatus().winner.marker;
            scorePlayer1Div.dataset.marker = game.getGameStatus().winner.marker;
            scorePlayer2Div.dataset.marker = game.getGameStatus().winner.marker;
            if (game.getGameStatus().winner.marker === "X") {
                scoreWins1Div.textContent = game.getGameStatus().winner.wins;
            }
            if (game.getGameStatus().winner.marker === "O") {
                scoreWins2Div.textContent = game.getGameStatus().winner.wins;
            }
        }
        if (game.getGameStatus().status === "draw") {
            
            for (const cell of boardDiv.children) {
                cell.disabled = true;
                cell.dataset.winner = game.getGameStatus().status;
            }

            boardDiv.dataset.winner = game.getGameStatus().status;
            pageDiv.dataset.winner = game.getGameStatus().status;
            gameStatusDiv.dataset.marker = game.getGameStatus().status;
            scorePlayer1Div.dataset.marker = "";
            scorePlayer2Div.dataset.marker = "";
        }

    });


    newGame.addEventListener("click", () => {
        gameboard.resetBoardAndWinningAreas();
        for (const cell of boardDiv.children) {
                cell.disabled = false;
                cell.dataset.marker = "";
                cell.textContent = "";
                cell.dataset.winner = "";
            }
        gameStatusDiv.textContent = 
            `New game started. It's ${game.getGameStatus().getCurrentPlayer().name}'s turn.`;
        game.getGameStatus().winner = game.getGameStatus().losser = "";
        boardDiv.dataset.winner = "";
        pageDiv.dataset.winner = "";
        gameStatusDiv.dataset.marker = game.getGameStatus().getCurrentPlayer().marker
        start.disabled = false;
        scorePlayer1Div.dataset.marker = "";
        scorePlayer2Div.dataset.marker = "";
        scorePlayer1Div.dataset.marker = game.getGameStatus().getCurrentPlayer().marker;
        scorePlayer2Div.dataset.marker = game.getGameStatus().getCurrentPlayer().marker;

    });
    
};

DisplayController();
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

contract Minesweeper {
    enum CellState { Hidden, Revealed, Flagged }
    enum GameStatus { InProgress, Won, Lost }
    
    struct Game {
        uint8 rows;
        uint8 cols;
        uint8 mines;
        uint256 startTime;
        uint256 endTime;
        GameStatus status;
        bool initialized;
        mapping(uint8 => mapping(uint8 => bool)) board; // true = mine
        mapping(uint8 => mapping(uint8 => CellState)) cellStates;
        mapping(uint8 => mapping(uint8 => uint8)) adjacentMines;
        uint16 revealedCount;
    }
    
    mapping(address => Game) public games;
    
    event GameStarted(address indexed player, uint8 rows, uint8 cols, uint8 mines);
    event CellRevealed(address indexed player, uint8 row, uint8 col, bool isMine);
    event CellFlagged(address indexed player, uint8 row, uint8 col, bool flagged);
    event GameWon(address indexed player, uint256 duration);
    event GameLost(address indexed player, uint256 duration);
    
    function startGame(uint8 _rows, uint8 _cols, uint8 _mines, uint256 _seed) external {
        require(_rows >= 5 && _rows <= 20, "Rows must be between 5 and 20");
        require(_cols >= 5 && _cols <= 20, "Cols must be between 5 and 20");
        require(_mines > 0 && _mines < (_rows * _cols) / 2, "Invalid mine count");
        
        Game storage game = games[msg.sender];
        
        // Reset game state
        if (game.initialized) {
            for (uint8 i = 0; i < game.rows; i++) {
                for (uint8 j = 0; j < game.cols; j++) {
                    delete game.board[i][j];
                    delete game.cellStates[i][j];
                    delete game.adjacentMines[i][j];
                }
            }
        }
        
        game.rows = _rows;
        game.cols = _cols;
        game.mines = _mines;
        game.startTime = block.timestamp;
        game.endTime = 0;
        game.status = GameStatus.InProgress;
        game.initialized = true;
        game.revealedCount = 0;
        
        // Place mines using pseudo-random positions
        uint256 seed = _seed;
        uint8 minesPlaced = 0;
        
        while (minesPlaced < _mines) {
            seed = uint256(keccak256(abi.encodePacked(seed, block.timestamp, msg.sender, minesPlaced)));
            uint8 row = uint8(seed % _rows);
            uint8 col = uint8((seed / _rows) % _cols);
            
            if (!game.board[row][col]) {
                game.board[row][col] = true;
                minesPlaced++;
                
                // Update adjacent mine counts
                for (int8 dr = -1; dr <= 1; dr++) {
                    for (int8 dc = -1; dc <= 1; dc++) {
                        int16 newRow = int16(int8(row)) + dr;
                        int16 newCol = int16(int8(col)) + dc;
                        
                        if (newRow >= 0 && newRow < int16(int8(_rows)) && 
                            newCol >= 0 && newCol < int16(int8(_cols))) {
                            game.adjacentMines[uint8(uint16(newRow))][uint8(uint16(newCol))]++;
                        }
                    }
                }
            }
        }
        
        emit GameStarted(msg.sender, _rows, _cols, _mines);
    }
    
    function revealCell(uint8 _row, uint8 _col) external {
        Game storage game = games[msg.sender];
        require(game.initialized, "Game not started");
        require(game.status == GameStatus.InProgress, "Game is over");
        require(_row < game.rows && _col < game.cols, "Invalid position");
        require(game.cellStates[_row][_col] == CellState.Hidden, "Cell already revealed or flagged");
        
        if (game.board[_row][_col]) {
            // Hit a mine - game over
            game.cellStates[_row][_col] = CellState.Revealed;
            game.status = GameStatus.Lost;
            game.endTime = block.timestamp;
            emit CellRevealed(msg.sender, _row, _col, true);
            emit GameLost(msg.sender, game.endTime - game.startTime);
        } else {
            // Safe cell - reveal it and cascade if no adjacent mines
            _revealCellRecursive(game, _row, _col);
            emit CellRevealed(msg.sender, _row, _col, false);
            
            // Check win condition
            uint16 totalCells = uint16(game.rows) * uint16(game.cols);
            if (game.revealedCount == totalCells - game.mines) {
                game.status = GameStatus.Won;
                game.endTime = block.timestamp;
                emit GameWon(msg.sender, game.endTime - game.startTime);
            }
        }
    }
    
    function _revealCellRecursive(Game storage game, uint8 _row, uint8 _col) private {
        if (game.cellStates[_row][_col] != CellState.Hidden) return;
        if (game.board[_row][_col]) return;
        
        game.cellStates[_row][_col] = CellState.Revealed;
        game.revealedCount++;
        
        // If no adjacent mines, reveal neighbors
        if (game.adjacentMines[_row][_col] == 0) {
            for (int8 dr = -1; dr <= 1; dr++) {
                for (int8 dc = -1; dc <= 1; dc++) {
                    if (dr == 0 && dc == 0) continue;
                    
                    int16 newRow = int16(int8(_row)) + dr;
                    int16 newCol = int16(int8(_col)) + dc;
                    
                    if (newRow >= 0 && newRow < int16(int8(game.rows)) && 
                        newCol >= 0 && newCol < int16(int8(game.cols))) {
                        _revealCellRecursive(game, uint8(uint16(newRow)), uint8(uint16(newCol)));
                    }
                }
            }
        }
    }
    
    function toggleFlag(uint8 _row, uint8 _col) external {
        Game storage game = games[msg.sender];
        require(game.initialized, "Game not started");
        require(game.status == GameStatus.InProgress, "Game is over");
        require(_row < game.rows && _col < game.cols, "Invalid position");
        require(game.cellStates[_row][_col] != CellState.Revealed, "Cell already revealed");
        
        if (game.cellStates[_row][_col] == CellState.Hidden) {
            game.cellStates[_row][_col] = CellState.Flagged;
            emit CellFlagged(msg.sender, _row, _col, true);
        } else {
            game.cellStates[_row][_col] = CellState.Hidden;
            emit CellFlagged(msg.sender, _row, _col, false);
        }
    }
    
    function getGameInfo(address _player) external view returns (
        uint8 rows,
        uint8 cols,
        uint8 mines,
        uint256 startTime,
        uint256 endTime,
        GameStatus status,
        bool initialized,
        uint16 revealedCount
    ) {
        Game storage game = games[_player];
        return (
            game.rows,
            game.cols,
            game.mines,
            game.startTime,
            game.endTime,
            game.status,
            game.initialized,
            game.revealedCount
        );
    }
    
    function getCellState(address _player, uint8 _row, uint8 _col) external view returns (
        CellState state,
        uint8 adjacentMines,
        bool isMine
    ) {
        Game storage game = games[_player];
        require(_row < game.rows && _col < game.cols, "Invalid position");
        
        bool showMine = game.status != GameStatus.InProgress || game.board[_row][_col];
        
        return (
            game.cellStates[_row][_col],
            game.adjacentMines[_row][_col],
            game.status == GameStatus.Lost ? game.board[_row][_col] : false
        );
    }
    
    function getBoardState(address _player) external view returns (
        CellState[] memory states,
        uint8[] memory adjacentMinesCounts
    ) {
        Game storage game = games[_player];
        uint256 totalCells = uint256(game.rows) * uint256(game.cols);
        
        states = new CellState[](totalCells);
        adjacentMinesCounts = new uint8[](totalCells);
        
        for (uint8 i = 0; i < game.rows; i++) {
            for (uint8 j = 0; j < game.cols; j++) {
                uint256 index = uint256(i) * uint256(game.cols) + uint256(j);
                states[index] = game.cellStates[i][j];
                adjacentMinesCounts[index] = game.adjacentMines[i][j];
            }
        }
        
        return (states, adjacentMinesCounts);
    }
}

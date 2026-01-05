export const MINESWEEPER_ABI = [
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "player", "type": "address"},
      {"indexed": false, "internalType": "uint8", "name": "row", "type": "uint8"},
      {"indexed": false, "internalType": "uint8", "name": "col", "type": "uint8"},
      {"indexed": false, "internalType": "bool", "name": "flagged", "type": "bool"}
    ],
    "name": "CellFlagged",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "player", "type": "address"},
      {"indexed": false, "internalType": "uint8", "name": "row", "type": "uint8"},
      {"indexed": false, "internalType": "uint8", "name": "col", "type": "uint8"},
      {"indexed": false, "internalType": "bool", "name": "isMine", "type": "bool"}
    ],
    "name": "CellRevealed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "player", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "duration", "type": "uint256"}
    ],
    "name": "GameLost",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "player", "type": "address"},
      {"indexed": false, "internalType": "uint8", "name": "rows", "type": "uint8"},
      {"indexed": false, "internalType": "uint8", "name": "cols", "type": "uint8"},
      {"indexed": false, "internalType": "uint8", "name": "mines", "type": "uint8"}
    ],
    "name": "GameStarted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "player", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "duration", "type": "uint256"}
    ],
    "name": "GameWon",
    "type": "event"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_player", "type": "address"}
    ],
    "name": "getBoardState",
    "outputs": [
      {"internalType": "enum Minesweeper.CellState[]", "name": "states", "type": "uint8[]"},
      {"internalType": "uint8[]", "name": "adjacentMinesCounts", "type": "uint8[]"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_player", "type": "address"},
      {"internalType": "uint8", "name": "_row", "type": "uint8"},
      {"internalType": "uint8", "name": "_col", "type": "uint8"}
    ],
    "name": "getCellState",
    "outputs": [
      {"internalType": "enum Minesweeper.CellState", "name": "state", "type": "uint8"},
      {"internalType": "uint8", "name": "adjacentMines", "type": "uint8"},
      {"internalType": "bool", "name": "isMine", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_player", "type": "address"}
    ],
    "name": "getGameInfo",
    "outputs": [
      {"internalType": "uint8", "name": "rows", "type": "uint8"},
      {"internalType": "uint8", "name": "cols", "type": "uint8"},
      {"internalType": "uint8", "name": "mines", "type": "uint8"},
      {"internalType": "uint256", "name": "startTime", "type": "uint256"},
      {"internalType": "uint256", "name": "endTime", "type": "uint256"},
      {"internalType": "enum Minesweeper.GameStatus", "name": "status", "type": "uint8"},
      {"internalType": "bool", "name": "initialized", "type": "bool"},
      {"internalType": "uint16", "name": "revealedCount", "type": "uint16"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint8", "name": "_row", "type": "uint8"},
      {"internalType": "uint8", "name": "_col", "type": "uint8"}
    ],
    "name": "revealCell",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint8", "name": "_rows", "type": "uint8"},
      {"internalType": "uint8", "name": "_cols", "type": "uint8"},
      {"internalType": "uint8", "name": "_mines", "type": "uint8"},
      {"internalType": "uint256", "name": "_seed", "type": "uint256"}
    ],
    "name": "startGame",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint8", "name": "_row", "type": "uint8"},
      {"internalType": "uint8", "name": "_col", "type": "uint8"}
    ],
    "name": "toggleFlag",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

// Update this with your deployed contract address
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useWatchContractEvent } from 'wagmi';
import { MINESWEEPER_ABI, CONTRACT_ADDRESS } from '../contractConfig';
import { useEffect, useState } from 'react';

export function useMinesweeper() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });
  
  const [gameState, setGameState] = useState(null);
  const [boardState, setBoardState] = useState(null);

  // Read game info
  const { data: gameInfo, refetch: refetchGameInfo } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: MINESWEEPER_ABI,
    functionName: 'getGameInfo',
    args: [address],
    query: {
      enabled: !!address,
    }
  });

  // Read board state
  const { data: boardData, refetch: refetchBoardState } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: MINESWEEPER_ABI,
    functionName: 'getBoardState',
    args: [address],
    query: {
      enabled: !!address && gameInfo?.[6], // only fetch if game is initialized
    }
  });

  // Watch for game events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: MINESWEEPER_ABI,
    eventName: 'GameStarted',
    onLogs: () => {
      refetchGameInfo();
      refetchBoardState();
    }
  });

  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: MINESWEEPER_ABI,
    eventName: 'CellRevealed',
    onLogs: () => {
      refetchGameInfo();
      refetchBoardState();
    }
  });

  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: MINESWEEPER_ABI,
    eventName: 'CellFlagged',
    onLogs: () => {
      refetchBoardState();
    }
  });

  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: MINESWEEPER_ABI,
    eventName: 'GameWon',
    onLogs: () => {
      refetchGameInfo();
    }
  });

  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: MINESWEEPER_ABI,
    eventName: 'GameLost',
    onLogs: () => {
      refetchGameInfo();
    }
  });

  // Update game state when data changes
  useEffect(() => {
    if (gameInfo && gameInfo[6]) { // initialized
      setGameState({
        rows: Number(gameInfo[0]),
        cols: Number(gameInfo[1]),
        mines: Number(gameInfo[2]),
        startTime: Number(gameInfo[3]),
        endTime: Number(gameInfo[4]),
        status: Number(gameInfo[5]), // 0: InProgress, 1: Won, 2: Lost
        initialized: gameInfo[6],
        revealedCount: Number(gameInfo[7])
      });
    } else {
      setGameState(null);
    }
  }, [gameInfo]);

  // Update board state when data changes
  useEffect(() => {
    if (boardData && gameState) {
      const [states, adjacentMines] = boardData;
      const cells = [];
      
      for (let i = 0; i < gameState.rows; i++) {
        for (let j = 0; j < gameState.cols; j++) {
          const index = i * gameState.cols + j;
          cells.push({
            row: i,
            col: j,
            state: Number(states[index]), // 0: Hidden, 1: Revealed, 2: Flagged
            adjacentMines: Number(adjacentMines[index])
          });
        }
      }
      
      setBoardState(cells);
    }
  }, [boardData, gameState]);

  // Contract write functions
  const startGame = async (rows, cols, mines) => {
    const seed = BigInt(Math.floor(Math.random() * 1000000000));
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: MINESWEEPER_ABI,
      functionName: 'startGame',
      args: [rows, cols, mines, seed]
    });
  };

  const revealCell = async (row, col) => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: MINESWEEPER_ABI,
      functionName: 'revealCell',
      args: [row, col]
    });
  };

  const toggleFlag = async (row, col) => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: MINESWEEPER_ABI,
      functionName: 'toggleFlag',
      args: [row, col]
    });
  };

  return {
    gameState,
    boardState,
    startGame,
    revealCell,
    toggleFlag,
    isLoading: isPending || isConfirming,
    isConfirmed,
    error: writeError,
    refetch: () => {
      refetchGameInfo();
      refetchBoardState();
    }
  };
}

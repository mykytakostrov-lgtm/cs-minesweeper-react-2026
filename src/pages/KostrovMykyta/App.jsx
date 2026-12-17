import React, { useState, useEffect, useCallback } from 'react';
import Header from '../../components/Header/Header';
import GameStatus from '../../components/GameStatus/GameStatus';
import Board from '../../components/Board/Board';
import styles from './App.module.css';

const DIFFICULTIES = {
  beginner: { label: 'Початковий 9×9', rows: 9, cols: 9, mines: 10 },
  standard: { label: 'Стандартний 10×10', rows: 10, cols: 10, mines: 15 },
  intermediate: { label: 'Середній 16×16', rows: 16, cols: 16, mines: 40 },
};

function createEmptyBoard(rows, cols) {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      type: 'empty',
      state: 'closed',
      neighborMines: 0,
      exploded: false,
    }))
  );
}

function populateMines(emptyBoard, minesCount, safeRow, safeCol) {
  const rows = emptyBoard.length;
  const cols = emptyBoard[0].length;
  const board = emptyBoard.map((r) => r.map((cell) => ({ ...cell })));

  let placed = 0;
  while (placed < minesCount) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    const isSafeZone = Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1;
    if (board[r][c].type !== 'mine' && !isSafeZone) {
      board[r][c].type = 'mine';
      placed++;
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].type === 'mine') continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].type === 'mine') {
            count++;
          }
        }
      }
      board[r][c].neighborMines = count;
    }
  }

  return board;
}

function revealEmptyArea(board, startRow, startCol) {
  const rows = board.length;
  const cols = board[0].length;
  const stack = [[startRow, startCol]];

  while (stack.length > 0) {
    const [r, c] = stack.pop();
    if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
    const cell = board[r][c];
    if (cell.state !== 'closed' || cell.type === 'mine') continue;
    cell.state = 'opened';
    if (cell.neighborMines === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr !== 0 || dc !== 0) {
            stack.push([r + dr, c + dc]);
          }
        }
      }
    }
  }
}

export default function KostrovMinesweeper() {
  const [difficultyKey, setDifficultyKey] = useState('beginner');
  const config = DIFFICULTIES[difficultyKey];

  const [boardData, setBoardData] = useState(() =>
    createEmptyBoard(config.rows, config.cols)
  );
  const [firstClickDone, setFirstClickDone] = useState(false);
  const [timer, setTimer] = useState(0);
  const [gameStatus, setGameStatus] = useState('process');

  const flagsPlaced = boardData
    .flat()
    .filter((cell) => cell.state === 'flagged').length;

  useEffect(() => {
    if (!firstClickDone || gameStatus !== 'process') return undefined;
    const intervalId = setInterval(() => {
      setTimer((prev) => (prev < 999 ? prev + 1 : prev));
    }, 1000);
    return () => clearInterval(intervalId);
  }, [firstClickDone, gameStatus]);

  const handleRestart = useCallback(
    (nextKey = difficultyKey) => {
      const cfg = DIFFICULTIES[nextKey];
      setBoardData(createEmptyBoard(cfg.rows, cfg.cols));
      setFirstClickDone(false);
      setTimer(0);
      setGameStatus('process');
    },
    [difficultyKey]
  );

  const handleDifficultyChange = (newKey) => {
    setDifficultyKey(newKey);
    handleRestart(newKey);
  };

  const handleCellClick = useCallback(
    (row, col) => {
      if (gameStatus !== 'process') return;
      const currentCell = boardData[row][col];
      if (currentCell.state === 'opened' || currentCell.state === 'flagged') {
        return;
      }

      const nextBoard = firstClickDone
        ? boardData.map((r) => r.map((cell) => ({ ...cell })))
        : populateMines(boardData, config.mines, row, col);

      if (!firstClickDone) {
        setFirstClickDone(true);
      }

      const target = nextBoard[row][col];
      if (target.type === 'mine') {
        target.state = 'opened';
        target.exploded = true;
        nextBoard.forEach((r) =>
          r.forEach((cell) => {
            if (cell.type === 'mine' && cell.state !== 'flagged') {
              cell.state = 'opened';
            }
          })
        );
        setBoardData(nextBoard);
        setGameStatus('lose');
        return;
      }

      revealEmptyArea(nextBoard, row, col);

      const remainingSafe = nextBoard
        .flat()
        .filter((cell) => cell.type === 'empty' && cell.state !== 'opened').length;

      if (remainingSafe === 0) {
        nextBoard.forEach((r) =>
          r.forEach((cell) => {
            if (cell.type === 'mine') {
              cell.state = 'flagged';
            }
          })
        );
        setGameStatus('win');
      }

      setBoardData(nextBoard);
    },
    [boardData, config.mines, firstClickDone, gameStatus]
  );

  const handleCellContextMenu = useCallback(
    (event, row, col) => {
      event.preventDefault();
      if (gameStatus !== 'process') return;

      const currentCell = boardData[row][col];
      if (currentCell.state === 'opened') return;
      if (currentCell.state === 'closed' && flagsPlaced >= config.mines) return;

      const nextBoard = boardData.map((r) => r.map((cell) => ({ ...cell })));
      nextBoard[row][col].state =
        currentCell.state === 'closed' ? 'flagged' : 'closed';
      setBoardData(nextBoard);
    },
    [boardData, config.mines, flagsPlaced, gameStatus]
  );

  return (
    <main className={styles.appWrapper}>
      <section className={styles.gameContainer}>
        <div className={styles.topControls}>
          <div className={styles.difficultyGroup}>
            {Object.entries(DIFFICULTIES).map(([key, item]) => (
              <button
                key={key}
                type="button"
                className={`${styles.modeBtn} ${
                  difficultyKey === key ? styles.modeBtnActive : ''
                }`}
                onClick={() => handleDifficultyChange(key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <Header
          minesCount={config.mines - flagsPlaced}
          timer={timer}
          gameStatus={gameStatus}
          onRestart={() => handleRestart(difficultyKey)}
        />

        <GameStatus
          gameStatus={gameStatus}
          firstClickDone={firstClickDone}
          timer={timer}
        />

        <Board
          boardData={boardData}
          onCellClick={handleCellClick}
          onCellContextMenu={handleCellContextMenu}
        />
      </section>
    </main>
  );
}

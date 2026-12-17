import React from 'react';
import Timer from '../Timer/Timer';
import styles from './Header.module.css';

export default function Header({ minesCount, timer, gameStatus, onRestart }) {
  const statusEmoji =
    gameStatus === 'win' ? '😎' : gameStatus === 'lose' ? '😵' : '😊';

  return (
    <header className={styles.headerPanel} aria-label="Панель керування грою">
      <Timer label="МІНИ" value={minesCount} title="Залишок прапорців" />

      <button
        type="button"
        className={styles.restartButton}
        onClick={onRestart}
        title="Почати нову гру"
      >
        <span role="img" aria-label="Статус гри">
          {statusEmoji}
        </span>
      </button>

      <Timer label="ЧАС" value={timer} title="Час гри у секундах" />
    </header>
  );
}

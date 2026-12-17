import React from 'react';
import styles from './GameStatus.module.css';

export default function GameStatus({ gameStatus, firstClickDone, timer }) {
  let message = 'Зробіть перший хід (перший клік завжди безпечний)';
  let statusClass = styles.statusProcess;

  if (gameStatus === 'win') {
    message = `Перемога! Усі міни знешкоджено за ${timer} с.`;
    statusClass = styles.statusWin;
  } else if (gameStatus === 'lose') {
    message = 'Поразка! Ви натрапили на міну. Натисніть на смайлик для нової гри.';
    statusClass = styles.statusLose;
  } else if (firstClickDone) {
    message = 'Гра триває: відкривайте безпечні клітинки або ставте прапорці ПКМ.';
  }

  return (
    <div className={`${styles.banner} ${statusClass}`} role="status" aria-live="polite">
      {message}
    </div>
  );
}

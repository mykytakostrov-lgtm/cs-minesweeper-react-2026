import React from 'react';
import styles from './Timer.module.css';

function formatDigits(value) {
  const clamped = Math.max(-99, Math.min(999, value));
  return clamped < 0
    ? `-${String(Math.abs(clamped)).padStart(2, '0')}`
    : String(clamped).padStart(3, '0');
}

export default function Timer({ label, value, title }) {
  return (
    <div className={styles.digitalCounter} title={title}>
      <span className={styles.counterLabel}>{label}</span>
      <span className={styles.counterValue}>{formatDigits(value)}</span>
    </div>
  );
}

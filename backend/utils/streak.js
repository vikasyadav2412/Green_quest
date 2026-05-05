import pool from '../config/database.js';

function toDateKey(value) {
  if (!value) return null;
  const raw = String(value);
  return raw.slice(0, 10);
}

export async function touchUserDailyStreak(userId, executor = pool) {
  const [[todayRow]] = await executor.query('SELECT CURDATE() AS today');
  const today = toDateKey(todayRow?.today);

  const [rows] = await executor.query(
    'SELECT current_streak, longest_streak, last_active_date FROM users WHERE id = ?',
    [userId]
  );

  if (!rows.length) {
    return { currentStreak: 0, longestStreak: 0, lastActiveDate: null, changed: false };
  }

  const user = rows[0];
  const lastActiveDate = toDateKey(user.last_active_date);
  let currentStreak = Number(user.current_streak) || 0;
  let longestStreak = Number(user.longest_streak) || 0;
  let changed = false;

  if (lastActiveDate !== today) {
    const [[yesterdayRow]] = await executor.query(
      'SELECT DATE_SUB(CURDATE(), INTERVAL 1 DAY) AS yesterday'
    );
    const yesterday = toDateKey(yesterdayRow?.yesterday);

    if (lastActiveDate && lastActiveDate === yesterday) {
      currentStreak += 1;
    } else {
      currentStreak = 1;
    }

    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
    }

    await executor.query(
      `UPDATE users
       SET last_active_date = CURDATE(), current_streak = ?, longest_streak = ?
       WHERE id = ?`,
      [currentStreak, longestStreak, userId]
    );
    changed = true;
  }

  return {
    currentStreak,
    longestStreak,
    lastActiveDate: today,
    changed,
  };
}

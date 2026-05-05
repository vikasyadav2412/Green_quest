export function launchGame(gameId) {
  window.location.href = `/game/${encodeURIComponent(gameId)}`;
}

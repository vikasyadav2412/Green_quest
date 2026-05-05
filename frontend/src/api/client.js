import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const http = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// =========================
// 🔐 AUTH TOKEN HANDLING
// =========================
export function setAuthToken(token) {
  if (token) {
    http.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete http.defaults.headers.common.Authorization;
    localStorage.removeItem('token');
  }
}

export function loadStoredToken() {
  const t = localStorage.getItem('token');
  if (t) {
    http.defaults.headers.common.Authorization = `Bearer ${t}`;
  }
  return t;
}

loadStoredToken();

// =========================
// 🔑 AUTH APIs
// =========================
export async function apiRegister(body) {
  const { data } = await http.post('/auth/register', body);
  return data;
}

export async function apiLogin(body) {
  const { data } = await http.post('/auth/login', body);
  return data;
}

export async function apiMe() {
  const { data } = await http.get('/auth/me');
  return data;
}

// =========================
// 🎮 GAMES
// =========================
export async function apiGames() {
  const { data } = await http.get('/games');
  return data;
}

export async function apiGameBySlug(slug) {
  const { data } = await http.get(`/games/by-slug/${encodeURIComponent(slug)}`);
  return data;
}

// =========================
// 📚 COURSES
// =========================
export async function apiCourses() {
  const { data } = await http.get('/courses');
  return data;
}

export async function apiCourse(id) {
  const { data } = await http.get(`/courses/${id}`);
  return data;
}

// =========================
// � LESSONS
// =========================
export async function apiLessonsByCourse(courseId) {
  const { data } = await http.get(`/courses/${courseId}/lessons`);
  return data;
}

export async function apiLessons(params = {}) {
  const { data } = await http.get('/lessons', { params });
  return data;
}

export async function apiLesson(id) {
  const { data } = await http.get(`/lessons/${id}`);
  return data;
}

export async function apiMarkLessonVideoWatched(id) {
  const { data } = await http.post(`/lessons/${id}/video-watched`);
  return data;
}

export async function apiLessonGame(lessonId) {
  const { data } = await http.get(`/lessons/${lessonId}/game`);
  return data;
}

export async function apiLessonGameSubmit(lessonId, body) {
  const payload = Array.isArray(body) ? { answers: body } : body;
  const { data } = await http.post(`/lessons/${lessonId}/game/submit`, payload);
  return data;
}

// =========================
// 📚 COURSES (alias for chapters)
// =========================
export async function apiCoursesList() {
  return apiCourses();
}

// =========================
// �📊 PROGRESS
// =========================
export async function apiProgress() {
  const { data } = await http.get('/progress');
  return data;
}

export async function apiProgressUpdate(body) {
  const { data } = await http.post('/progress/update', body);
  return data;
}
export async function apiLearningProgress() {
  const { data } = await http.get('/learning/progress');
  return data;
}

export async function apiLessonComplete(lessonId) {
  const { data } = await http.post(`/progress/lesson/${lessonId}/complete`);
  return data;
}

// =========================
// 🏆 LEADERBOARD
// =========================
export async function apiLeaderboard(limit = 50) {
  const { data } = await http.get('/leaderboard/global', { params: { limit } });
  return data;
}

export async function apiLeaderboardUser(userId) {
  const { data } = await http.get(`/leaderboard/user/${userId}`);
  return data;
}

export async function apiSubmitGameComplete(body) {
  const { data } = await http.post('/game/complete', body);
  return data;
}

export async function apiSaveScore(body) {
  const { data } = await http.post('/score', body);
  return data;
}

// =========================
// 🔔 NOTIFICATIONS
// =========================
export async function apiNotifications() {
  const { data } = await http.get('/notifications');
  return data;
}

export async function apiMarkNotificationRead(id) {
  const { data } = await http.post(`/notifications/${id}/read`);
  return data;
}

// =========================
// 📅 DAILY CHALLENGES
// =========================
export async function apiDailyChallenges() {
  const { data } = await http.get('/challenges/daily');
  return data;
}

export async function apiCompleteDaily(id) {
  const { data } = await http.post(`/challenges/daily/${id}/complete`);
  return data;
}

// =========================
// 🏅 ACHIEVEMENTS
// =========================
export async function apiAchievements() {
  const { data } = await http.get('/achievements');
  return data;
}

export async function apiMyAchievements() {
  const { data } = await http.get('/achievements/me');
  return data;
}

// =========================
// 💬 CHAT
// =========================
export async function apiChatMessages(room = 'global') {
  const { data } = await http.get('/chat/messages', { params: { room } });
  return data;
}

export async function apiChatAiReply(body) {
  const { data } = await http.post('/chat', body);
  return data;
}

// =========================
// 🏫 SCHOOLS
// =========================
export async function apiSchools() {
  const { data } = await http.get('/schools');
  return data;
}

// =========================
// 👨‍🎓 STUDENTS (ADMIN)
// =========================
export async function apiStudents() {
  const { data } = await http.get('/users/students');
  return data;
}

export async function apiUpdateStudent(id, body) {
  const { data } = await http.patch(`/users/students/${id}`, body);
  return data;
}

export async function apiDeleteStudent(id) {
  const { data } = await http.delete(`/users/students/${id}`);
  return data;
}

// =========================
// 🎮 ADMIN GAME MANAGEMENT
// =========================
export async function apiCreateGame(body) {
  const { data } = await http.post('/games', body);
  return data;
}

export async function apiUpdateGame(id, body) {
  const { data } = await http.put(`/games/${id}`, body);
  return data;
}

export async function apiDeleteGame(id) {
  const { data } = await http.delete(`/games/${id}`);
  return data;
}

import api from './api';

export async function getUserProfile(userId) {
  const { data } = await api.get(`/users/${userId}`);
  return data;
}

export async function updateMyProfile(updates) {
  const { data } = await api.patch('/users/me', updates);
  return data;
}

export async function getCommunityStats() {
  const { data } = await api.get('/users/community/stats');
  return data;
}

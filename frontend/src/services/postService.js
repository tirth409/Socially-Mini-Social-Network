import api from './api';

export async function getFeed({ page = 1, limit = 10, tag = '', search = '', type = '' } = {}) {
  const params = { page, limit };
  if (tag && tag !== 'All' && tag !== 'Photos') params.tag = tag;
  if (type === 'photos' || tag === 'Photos') params.type = 'photos';
  if (search && search.trim()) params.search = search.trim();

  const { data } = await api.get('/posts', { params });
  return data;
}

export async function createPost({ text = '', imageFile = null, tags = [] }) {
  const formData = new FormData();
  if (text.trim()) formData.append('text', text.trim());
  if (imageFile) formData.append('image', imageFile);
  if (tags.length > 0) formData.append('tags', JSON.stringify(tags));

  const { data } = await api.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function toggleLike(postId) {
  const { data } = await api.post(`/posts/${postId}/like`);
  return data;
}

export async function getComments(postId) {
  const { data } = await api.get(`/posts/${postId}/comments`);
  return data;
}

export async function addComment(postId, text) {
  const { data } = await api.post(`/posts/${postId}/comments`, { text });
  return data;
}

export async function deletePost(postId) {
  const { data } = await api.delete(`/posts/${postId}`);
  return data;
}

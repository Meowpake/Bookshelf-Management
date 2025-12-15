// src/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Simple API functions that match your localStorage structure
export const apiService = {
  // Books
  getBooks: () => api.get('/books').then(res => res.data),
  createBook: (book) => api.post('/books', book).then(res => res.data),
  updateBook: (id, book) => api.patch(`/books/${id}`, book).then(res => res.data),
  deleteBook: (id) => api.delete(`/books/${id}`),
  
  // Authors
  getAuthors: () => api.get('/authors').then(res => res.data),
  createAuthor: (author) => api.post('/authors', author).then(res => res.data),
  updateAuthor: (id, author) => api.patch(`/authors/${id}`, author).then(res => res.data),
  deleteAuthor: (id) => api.delete(`/authors/${id}`),
  
  // Categories
  getCategories: () => api.get('/categories').then(res => res.data),
  createCategory: (category) => api.post('/categories', category).then(res => res.data),
  updateCategory: (id, category) => api.patch(`/categories/${id}`, category).then(res => res.data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};
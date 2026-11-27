import api from './api';

export const reviewApi = {
  createReview: (reviewData) => api.post('/reviews', reviewData),
  getUserReviews: (userId) => api.get(`/reviews/user/${userId}`),
};

export default reviewApi;

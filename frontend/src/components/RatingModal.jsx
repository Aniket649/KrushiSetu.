import React, { useState } from 'react';
import { Star, ShieldCheck, CheckCircle2, X } from 'lucide-react';
import api from '../services/api';

const RatingModal = ({ order, isOpen, onClose, onSuccess }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [aspects, setAspects] = useState({
    productQuality: 5,
    communication: 5,
    deliveryPunctuality: 5,
    paymentPromptness: 5,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !order) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const res = await api.post('/reviews', {
        orderId: order._id,
        rating,
        comment,
        aspects,
      });

      if (res.success) {
        if (onSuccess) onSuccess();
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 fill-amber-300 text-amber-300" />
            <h3 className="font-bold text-base">Rate Transaction Experience</h3>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-1 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-center space-y-1">
            <p className="text-xs text-slate-500">How was your transaction on Order #{order.orderNumber}?</p>
            <div className="flex items-center justify-center gap-2 pt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-slate-700 block mt-1">
              {rating === 5 ? 'Excellent ⭐⭐⭐⭐⭐' : rating === 4 ? 'Good ⭐⭐⭐⭐' : 'Average'}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <label className="block font-bold text-slate-700">Detailed Feedback & Review</label>
            <textarea
              rows="3"
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience regarding crop quality, transparent bidding, and fast delivery..."
              className="w-full border border-slate-300 rounded-xl p-3 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            ></textarea>
          </div>

          {error && <p className="text-xs text-rose-600 font-medium">⚠️ {error}</p>}

          <button
            type="submit"
            disabled={isSubmitting || !comment}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/30 transition-all"
          >
            {isSubmitting ? 'Submitting Review...' : 'Submit Review & Update Trust Score'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RatingModal;

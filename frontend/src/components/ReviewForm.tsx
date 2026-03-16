import { useState, type FormEvent } from 'react';
import { reviewsApi } from '../api/reviews';
import { getApiErrorMessage } from '../api/client';
import { Button } from './ui/Button';

interface ReviewFormProps {
  bookingId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ReviewForm({ bookingId, onSuccess, onCancel }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!comment.trim()) {
      setError('Please share a few details about your stay.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await reviewsApi.create({
        bookingId,
        rating,
        comment: comment.trim(),
      });

      if (!response.data.success) {
        throw new Error(response.data.error ?? 'Unable to publish your review.');
      }

      setSuccess('Review published successfully.');
      window.setTimeout(onSuccess, 700);
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Unable to publish your review.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div className="grid gap-2">
        <span className="text-sm text-sand-200 font-medium">Your rating</span>
        <div className="flex gap-1.5" role="radiogroup" aria-label="Select a star rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              className={value <= rating
                ? 'cursor-pointer text-gold-300 bg-gold-400/10 transition-colors duration-200 w-9 h-9 grid place-items-center rounded-lg text-base'
                : 'cursor-pointer text-sand-400 transition-colors duration-200 w-9 h-9 grid place-items-center rounded-lg bg-white/[0.03] text-base'}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} star${value > 1 ? 's' : ''}`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <label className="grid gap-1.5" htmlFor="review-comment">
        <span className="text-sm text-sand-200 font-medium">Review</span>
        <textarea
          id="review-comment"
          className="w-full text-sand-50 transition duration-200 py-2.5 px-4 rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-[0.9rem] placeholder:text-sand-400/60 focus:outline-none focus:border-gold-300/40 focus:bg-white/[0.05] focus:ring-[3px] focus:ring-gold-400/[0.08] resize-y min-h-[120px]"
          rows={5}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Describe the service, design, and overall experience."
        />
      </label>

      {error ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-red-500/[0.15] bg-red-500/[0.05] text-red-300">{error}</div> : null}
      {success ? <div className="mb-5 text-sm py-2.5 px-4 rounded-[10px] border border-emerald-500/[0.15] bg-emerald-500/[0.05] text-emerald-300">{success}</div> : null}

      <div className="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:items-start">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Submit Review
        </Button>
      </div>
    </form>
  );
}

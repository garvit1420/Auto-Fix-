import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useBookingReviews, useSubmitReview } from '../hooks/useReviews'
import Card from './ui/Card'
import Button from './ui/Button'

/** Shown once a booking is COMPLETED. Each side can rate the other exactly once. */
export default function ReviewPanel({ bookingId }) {
  const { data: reviews, isLoading } = useBookingReviews(bookingId)
  const submitReview = useSubmitReview(bookingId)
  const user = useSelector((s) => s.auth.user)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  if (isLoading) return null

  const myReview = reviews?.find((r) => r.reviewer_email === user?.email)
  const otherReview = reviews?.find((r) => r.reviewer_email !== user?.email)

  return (
    <Card elevated className="flex flex-col gap-3">
      <h3>Review</h3>
      {myReview ? (
        <p className="text-sm">
          You rated this {myReview.rating}★{myReview.comment && ` — "${myReview.comment}"`}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} star`}
                className={`text-2xl transition ${n <= rating ? 'opacity-100' : 'opacity-30'}`}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Leave a comment (optional)"
            rows={2}
            className="rounded-btn border-ink/20 dark:border-cream/30 border bg-white px-4 py-2 text-sm outline-none dark:bg-charcoal"
          />
          <Button
            onClick={() => submitReview.mutate({ rating, comment })}
            disabled={submitReview.isPending}
            className="self-start"
          >
            {submitReview.isPending ? 'Submitting…' : 'Submit review'}
          </Button>
        </div>
      )}
      {otherReview && (
        <p className="text-slate text-sm">
          They rated you {otherReview.rating}★{otherReview.comment && ` — "${otherReview.comment}"`}
        </p>
      )}
    </Card>
  )
}

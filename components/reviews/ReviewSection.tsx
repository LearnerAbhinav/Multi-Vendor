"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge, StarRating, Card, Alert } from "@/components/ui/index";
import { MessageSquarePlus, Star, ShieldCheck, CheckCircle } from "lucide-react";
import Link from "next/link";

interface ReviewItem {
  id: string;
  rating: number;
  title?: string | null;
  body?: string | null;
  isVerified: boolean;
  createdAt: string | Date;
  user: {
    name?: string | null;
  };
}

export default function ReviewSection({
  productId,
  initialReviews,
}: {
  productId: string;
  initialReviews: ReviewItem[];
}) {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;

    if (!body || body.trim().length < 10) {
      setError("Please provide a review of at least 10 characters.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          title: title || undefined,
          body,
        }),
      });

      const data = await res.json() as ReviewItem & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit review.");
      }

      setReviews([data, ...reviews]);
      setSuccess("Thank you! Your verified product review has been submitted.");
      setShowForm(false);
      setTitle("");
      setBody("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Customer Reviews ({reviews.length})
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Transparent, unedited reviews from customers who purchased this item.
          </p>
        </div>

        {session ? (
          <Button
            size="sm"
            onClick={() => setShowForm((v) => !v)}
            variant={showForm ? "outline" : "default"}
            className="gap-2 self-start sm:self-auto"
          >
            <MessageSquarePlus className="h-4 w-4" />
            {showForm ? "Cancel Review" : "Write a Review"}
          </Button>
        ) : (
          <Link href="/auth/login">
            <Button size="sm" variant="outline" className="text-xs">
              Sign in to write a review
            </Button>
          </Link>
        )}
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && (
        <Alert variant="success" className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4" /> {success}
        </Alert>
      )}

      {/* Review Submission Form */}
      {showForm && (
        <Card className="p-6 bg-[#F4EFE6] border-stone-200">
          <h3 className="font-bold text-sm text-stone-900 mb-3">Submit Your Review</h3>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Star selector */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Rating
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-500 hover:scale-110 transition-transform"
                    aria-label={`${star} star`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-stone-300 fill-transparent"
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs text-stone-600 font-medium ml-2">
                  {rating} of 5 stars
                </span>
              </div>
            </div>

            <Input
              label="Review Headline (Optional)"
              placeholder="e.g. Excellent build quality, zero plastic!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Your Review * (Minimum 10 characters)
              </label>
              <textarea
                rows={4}
                placeholder="Share your experience regarding durability, packaging, and everyday use..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-lg border border-stone-300 p-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] bg-white"
                required
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm" loading={submitting}>
                Post Review
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowForm(false)}
              >
                Discard
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-stone-200">
          <p className="text-sm text-stone-700 font-medium">No customer reviews yet for this product.</p>
          <p className="text-xs text-stone-500 mt-1">Be the first verified customer to share your thoughts!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((review) => (
            <Card key={review.id} className="p-5 border-stone-200 shadow-xs">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="font-bold text-sm text-stone-900">
                    {review.user?.name ?? "Verified Buyer"}
                  </span>
                  {review.isVerified && (
                    <Badge variant="success" className="ml-2 text-[10px] py-0 px-1.5 inline-flex items-center gap-0.5">
                      <ShieldCheck className="h-3 w-3" /> Verified Purchase
                    </Badge>
                  )}
                </div>
                <StarRating rating={review.rating} />
              </div>
              {review.title && (
                <h4 className="font-semibold text-sm text-stone-800 mb-1">{review.title}</h4>
              )}
              {review.body && (
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{review.body}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import {
    Box, Typography, Rating, TextField, Button,
    Avatar, List, ListItem, ListItemAvatar, ListItemText, Divider,
    Paper, CircularProgress, Alert
} from "@mui/material";
import config from "../config";

const ProgramReviews = ({ programId, programTitle }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [isEnrolled, setIsEnrolled] = useState(false);

    useEffect(() => {
        fetchReviews();
        checkEnrollment();
    }, [programId, programTitle]);

    const checkEnrollment = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;
        try {
            const res = await fetch(`${config.API_URL}/enroll/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                // Check if user has an active enrollment for this specific program
                const enrolled = data.some(e => e.program_name === programTitle && e.is_active);
                setIsEnrolled(enrolled);
            }
        } catch (err) {
            console.error("Enrollment check failed:", err);
        }
    };

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${config.API_URL}/programs/${programId}/reviews/`);
            if (res.ok) {
                const data = await res.json();
                setReviews(data);
            }
        } catch (err) {
            console.error("Failed to fetch reviews:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        setSuccess(false);

        const token = localStorage.getItem("token");
        if (!token) {
            setError("Please log in to leave a review.");
            setSubmitting(false);
            return;
        }

        try {
            const res = await fetch(`${config.API_URL}/reviews/create/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    program: programId,
                    rating,
                    comment
                })
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(true);
                setComment("");
                setRating(5);
                fetchReviews(); // Refresh list
            } else {
                setError(data.error || "Failed to submit review. Are you enrolled in this program?");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box sx={{ mt: 4 }}>
            <Divider sx={{ mb: 3 }} />

            <Typography variant="h6" fontWeight="bold" gutterBottom>
                Member Reviews
            </Typography>

            {/* Review Submission Form */}
            {isEnrolled ? (
                <Paper sx={{ p: 3, mb: 4, bgcolor: "rgba(255, 107, 53, 0.05)", borderRadius: 2 }}>
                    <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                        Leave a Review
                    </Typography>

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    {success && <Alert severity="success" sx={{ mb: 2 }}>Review submitted successfully!</Alert>}

                    <form onSubmit={handleSubmit}>
                        <Box sx={{ mb: 2 }}>
                            <Typography component="legend">Rating</Typography>
                            <Rating
                                value={rating}
                                onChange={(event, newValue) => setRating(newValue)}
                                size="large"
                            />
                        </Box>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="What did you think of the training, intensity, and results?"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            required
                            sx={{ mb: 2, bgcolor: "#fff" }}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={submitting}
                            sx={{ bgcolor: "#ff6b35", "&:hover": { bgcolor: "#e55a2b" } }}
                        >
                            {submitting ? "Submitting..." : "Submit Review"}
                        </Button>
                    </form>
                </Paper>
            ) : (
                <Paper sx={{ p: 3, mb: 4, bgcolor: "rgba(0, 0, 0, 0.02)", borderRadius: 2, textAlign: 'center', border: '1px dashed rgba(0,0,0,0.1)' }}>
                    <Typography variant="body1" color="text.secondary">
                        Only members enrolled in the <strong>{programTitle}</strong> can leave a review.
                    </Typography>
                </Paper>
            )}

            {/* Reviews List */}
            {loading ? (
                <Box sx={{ textAlign: "center", py: 4 }}><CircularProgress size={30} /></Box>
            ) : reviews.length > 0 ? (
                <List>
                    {reviews.map((review) => (
                        <ListItem key={review.id} alignItems="flex-start" sx={{ px: 0 }}>
                            <ListItemAvatar>
                                <Avatar sx={{ bgcolor: "#ff6b35" }}>{review.username[0].toUpperCase()}</Avatar>
                            </ListItemAvatar>
                            <ListItemText
                                primary={
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Typography fontWeight="bold">{review.username}</Typography>
                                        <Rating value={review.rating} readOnly size="small" />
                                    </Box>
                                }
                                secondary={
                                    <Box component="span">
                                        <Typography variant="body2" color="text.primary" sx={{ my: 1 }}>
                                            {review.comment}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {new Date(review.created_at).toLocaleDateString()}
                                        </Typography>
                                    </Box>
                                }
                            />
                        </ListItem>
                    ))}
                </List>
            ) : (
                <Typography color="text.secondary" sx={{ fontStyle: "italic" }}>
                    No reviews yet. Be the first to share your experience!
                </Typography>
            )}
        </Box>
    );
};

export default ProgramReviews;

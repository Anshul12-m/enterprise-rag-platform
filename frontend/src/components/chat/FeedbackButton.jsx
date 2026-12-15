import { useState } from "react";

import {
    Copy,
    ThumbsUp,
    ThumbsDown
} from "lucide-react";

import toast from "react-hot-toast";

import {
    submitFeedback
} from "../../services/aiService";


const FeedbackButtons = ({ message }) => {

    const [rating, setRating] = useState(null);

    const [loading, setLoading] = useState(false);


    // Copy Answer

    const handleCopy = async () => {

        try {

            await navigator.clipboard.writeText(
                message.content
            );

            toast.success("Answer copied");

        } catch (error) {

            toast.error("Failed to copy answer");

        }

    };


    // Submit Feedback

    const handleFeedback = async (value) => {

        setLoading(true);

        try {

            await submitFeedback({

                messageId: message._id,

                rating: value,

                comments: ""

            });

            setRating(value);

            toast.success("Feedback submitted");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to submit feedback"
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="flex items-center gap-4 mt-4">

            <button
                title="Copy Answer"
                onClick={handleCopy}
                className="text-slate-500 hover:text-blue-600"
            >

                <Copy size={17} />

            </button>


            <button
                title="Like Answer"
                disabled={loading}
                onClick={() => handleFeedback("like")}
                className={

                    rating === "like"

                        ? "text-green-600"

                        : "text-slate-500 hover:text-green-600"

                }
            >

                <ThumbsUp size={17} />

            </button>


            <button
                title="Dislike Answer"
                disabled={loading}
                onClick={() => handleFeedback("dislike")}
                className={

                    rating === "dislike"

                        ? "text-red-600"

                        : "text-slate-500 hover:text-red-600"

                }
            >

                <ThumbsDown size={17} />

            </button>

        </div>

    );

};

export default FeedbackButtons;
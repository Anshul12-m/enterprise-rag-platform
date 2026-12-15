import { useState } from "react";

import { Send } from "lucide-react";

import toast from "react-hot-toast";


const ChatInput = ({
    onSend,
    sending,
    disabled
}) => {

    const [question, setQuestion] = useState("");


    const handleSubmit = async (event) => {

        event.preventDefault();

        if (
            !question.trim() ||
            sending ||
            disabled
        ) {

            return;

        }

        if (question.trim().length > 2000) {

            toast.error("Maximum 2000 characters allowed");

            return;

        }

        const currentQuestion = question.trim();

        setQuestion("");

        try {

            await onSend(currentQuestion);

        } catch (error) {

            setQuestion(currentQuestion);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Failed to generate answer"
            );

        }

    };


    return (

        <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 p-4 bg-white"
        >

            <div className="flex items-end gap-3">

                <textarea
                    value={question}
                    onChange={event =>
                        setQuestion(event.target.value)
                    }
                    placeholder="Ask a question about your documents..."
                    rows={2}
                    maxLength={2000}
                    disabled={sending || disabled}
                    className="flex-1 border border-slate-300 rounded-xl p-3 resize-none outline-none focus:border-blue-500"
                    onKeyDown={event => {

                        if (
                            event.key === "Enter" &&
                            !event.shiftKey &&
                            !event.nativeEvent.isComposing
                        ) {

                            event.preventDefault();

                            handleSubmit(event);

                        }

                    }}
                />

                <button
                    type="submit"
                    disabled={
                        sending ||
                        disabled ||
                        !question.trim()
                    }
                    className="bg-blue-600 text-white p-4 rounded-xl"
                >

                    <Send size={22} />

                </button>

            </div>


            <div className="flex justify-between text-xs text-slate-400 mt-2">

                <span>

                    AI can make mistakes. Verify important information.

                </span>

                <span>

                    {question.length}/2000

                </span>

            </div>

        </form>

    );

};

export default ChatInput;
import {
    Bot,
    User
} from "lucide-react";


import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import SourceCard from "./SourceCard";
import FeedbackButtons from "./FeedbackButton";


const ChatMessage = ({ message }) => {

    const isUser = message.role === "user";


    return (

        <div className={`flex gap-3 mb-6 ${
            isUser ? "justify-end" : "justify-start"
        }`}>

            {!isUser && (

                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">

                    <Bot
                        size={24}
                        className="text-blue-600"
                    />

                </div>

            )}


            <div className={`max-w-[85%] min-w-0 p-4 rounded-xl ${
                isUser

                    ? "bg-blue-600 text-white"

                    : "bg-slate-100 text-slate-800"

            }`}>

                {isUser ? (

                    <p className="whitespace-pre-wrap wrap-break-words">

                        {message.content}

                    </p>

                ) : (

                    <div className="markdown-content wrap-break-words">

                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                img: () => null
                            }}
                        >

                            {message.content}

                        </ReactMarkdown>

                    </div>

                )}


                {/* Source Citations */}

                {!isUser &&
                    message.sources?.length > 0 && (

                    <div className="mt-5">

                        <h3 className="text-sm font-semibold mb-3">

                            Sources

                        </h3>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">

                            {message.sources.map(source => (

                                <SourceCard
                                    key={`${source.documentId}-${source.sourceNumber}`}
                                    source={source}
                                />

                            ))}

                        </div>

                    </div>

                )}


                {/* Response Information */}

                {!isUser && (

                    <div className="mt-3 text-xs text-slate-500">

                        {message.responseTime > 0 && (

                            <span>

                                Response Time:{" "}

                                {(message.responseTime / 1000).toFixed(2)}s

                            </span>

                        )}

                    </div>

                )}


                {/* Feedback */}

                {!isUser && (

                    <FeedbackButtons message={message} />

                )}

            </div>


            {isUser && (

                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center shrink-0">

                    <User size={23} />

                </div>

            )}

        </div>

    );

};

export default ChatMessage;
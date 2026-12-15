import {
    Plus,
    MessageSquare,
    Pencil,
    Trash2
} from "lucide-react";

import toast from "react-hot-toast";

import useChatStore from "../../store/chatStore";


const ChatHistory = ({ onNewChat }) => {

    const conversations = useChatStore(
        state => state.conversations
    );

    const activeConversation = useChatStore(
        state => state.activeConversation
    );

    const openConversation = useChatStore(
        state => state.openConversation
    );

    const renameChat = useChatStore(
        state => state.renameChat
    );

    const deleteChat = useChatStore(
        state => state.deleteChat
    );

    const sending = useChatStore(
        state => state.sending
    );

    const loading = useChatStore(
        state => state.loading
    );

    const disabled = sending || loading;


    // Open Chat

    const handleOpen = async (id) => {

        try {

            await openConversation(id);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to open conversation"
            );

        }

    };


    // Rename Chat

    const handleRename = async (conversation) => {

        const title = window.prompt(

            "Enter conversation name",

            conversation.title

        );

        if (!title?.trim()) {

            return;

        }

        if (title.trim().length > 150) {

            toast.error("Maximum 150 characters allowed");

            return;

        }

        try {

            await renameChat(
                conversation._id,
                title.trim()
            );

            toast.success("Conversation renamed");

        } catch (error) {

            toast.error("Failed to rename conversation");

        }

    };


    // Delete Chat

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this conversation?"
        );

        if (!confirmed) {

            return;

        }

        try {

            await deleteChat(id);

            toast.success("Conversation deleted");

        } catch (error) {

            toast.error("Failed to delete conversation");

        }

    };


    return (

        <aside className="w-full md:w-64 bg-slate-50 border-r border-slate-200 p-4 overflow-y-auto">

            <button
                onClick={onNewChat}
                disabled={disabled}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white p-3 rounded-lg"
            >

                <Plus size={20} />

                New Chat

            </button>


            <h3 className="text-sm font-semibold text-slate-500 mt-6 mb-3">

                Chat History

            </h3>


            <div className="space-y-2">

                {conversations.map(conversation => (

                    <div
                        key={conversation._id}
                        className={`flex items-center gap-2 p-3 rounded-lg ${
                            activeConversation?._id === conversation._id

                                ? "bg-blue-100"

                                : "hover:bg-slate-200"
                        }`}
                    >

                        <button
                            disabled={disabled}
                            onClick={() =>
                                handleOpen(conversation._id)
                            }
                            className="flex items-center gap-2 flex-1 min-w-0 text-left"
                        >

                            <MessageSquare
                                size={18}
                                className="shrink-0"
                            />

                            <span className="truncate text-sm">

                                {conversation.title}

                            </span>

                        </button>


                        <button
                            title="Rename Chat"
                            disabled={disabled}
                            onClick={() =>
                                handleRename(conversation)
                            }
                            className="text-slate-500 hover:text-blue-600"
                        >

                            <Pencil size={15} />

                        </button>


                        <button
                            title="Delete Chat"
                            disabled={disabled}
                            onClick={() =>
                                handleDelete(conversation._id)
                            }
                            className="text-slate-500 hover:text-red-600"
                        >

                            <Trash2 size={15} />

                        </button>

                    </div>

                ))}

                {conversations.length === 0 && (

                    <p className="text-sm text-slate-400 text-center mt-5">

                        No conversations yet

                    </p>

                )}

            </div>

        </aside>

    );

};

export default ChatHistory;
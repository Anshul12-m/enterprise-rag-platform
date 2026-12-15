import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    BrainCircuit,
    LoaderCircle,
    Database,
    X
} from "lucide-react";

import toast from "react-hot-toast";

import ChatHistory from "../components/chat/ChatHistory";

import ChatMessage from "../components/chat/ChatMessage";

import ChatInput from "../components/chat/ChatInput";

import useChatStore from "../store/chatStore";

import {
    getKnowledgeBases
} from "../services/knowledgeBaseService";


const Chat = () => {

    const conversations = useChatStore(
        state => state.conversations
    );

    const activeConversation = useChatStore(
        state => state.activeConversation
    );

    const messages = useChatStore(
        state => state.messages
    );

    const loading = useChatStore(
        state => state.loading
    );

    const sending = useChatStore(
        state => state.sending
    );

    const fetchConversations = useChatStore(
        state => state.fetchConversations
    );

    const createNewChat = useChatStore(
        state => state.createNewChat
    );

    const sendMessage = useChatStore(
        state => state.sendMessage
    );


    const [knowledgeBases, setKnowledgeBases] = useState([]);

    const [selectedIds, setSelectedIds] = useState([]);

    const [showModal, setShowModal] = useState(false);

    const [creating, setCreating] = useState(false);

    const [kbLoading, setKbLoading] = useState(true);


    const messagesEndRef = useRef(null);


    // Initial Data

    useEffect(() => {

        const initializeChat = async () => {

            try {

                await fetchConversations();

            } catch (error) {

                toast.error("Failed to load chat history");

            }

            try {

                const data = await getKnowledgeBases();

                setKnowledgeBases(

                    Array.isArray(data)

                        ? data

                        : data.knowledgeBases || []

                );

            } catch (error) {

                toast.error("Failed to load knowledge bases");

            } finally {

                setKbLoading(false);

            }

        };

        initializeChat();

    }, [fetchConversations]);


    // Automatic Scroll

    useEffect(() => {

        messagesEndRef.current?.scrollIntoView({

            behavior: "smooth",

            block: "end"

        });

    }, [messages, sending]);


    // Open New Chat Modal

    const handleNewChat = () => {

        setSelectedIds([]);

        setShowModal(true);

    };


    // Select Knowledge Base

    const toggleKnowledgeBase = (id) => {

        if (
            !selectedIds.includes(id) &&
            selectedIds.length >= 10
        ) {

            toast.error("Maximum 10 knowledge bases allowed");

            return;

        }

        setSelectedIds(previous =>

            previous.includes(id)

                ? previous.filter(item => item !== id)

                : [...previous, id]

        );

    };


    // Create New Conversation

    const handleCreateChat = async () => {

        if (selectedIds.length === 0) {

            toast.error("Select at least one knowledge base");

            return;

        }

        setCreating(true);

        try {

            await createNewChat(selectedIds);

            setShowModal(false);

            toast.success("New conversation created");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to create conversation"
            );

        } finally {

            setCreating(false);

        }

    };


    // Current Conversation Knowledge Bases

    const activeKnowledgeBases = knowledgeBases.filter(

        kb => activeConversation?.knowledgeBaseIds?.some(

            id => (id?._id || id) === kb._id

        )

    );


    return (

        <div className="flex flex-col md:flex-row h-[calc(100dvh-140px)] min-h-125 bg-white rounded-xl shadow-sm overflow-hidden">

            {/* Chat History */}

            <ChatHistory
                onNewChat={handleNewChat}
            />


            {/* Main Chat Section */}

            <section className="flex-1 min-w-0 flex flex-col overflow-hidden">

                {/* Chat Header */}

                <div className="border-b border-slate-200 p-4">

                    <h1 className="text-xl font-semibold">

                        {activeConversation?.title ||
                            "AI Knowledge Assistant"}

                    </h1>

                    {activeConversation && (

                        <div className="flex flex-wrap gap-2 mt-2">

                            {activeKnowledgeBases.map(kb => (

                                <span
                                    key={kb._id}
                                    className="flex items-center gap-1 bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full"
                                >

                                    <Database size={13} />

                                    {kb.name}

                                </span>

                            ))}

                        </div>

                    )}

                </div>


                {/* Messages */}

                <div className="flex-1 overflow-y-auto p-4 md:p-6">

                    {loading ? (

                        <div className="flex justify-center mt-20">

                            <LoaderCircle
                                size={35}
                                className="animate-spin text-blue-600"
                            />

                        </div>

                    ) : !activeConversation ? (

                        <div className="h-full flex flex-col justify-center items-center text-center">

                            <BrainCircuit
                                size={75}
                                className="text-blue-600"
                            />

                            <h2 className="text-3xl font-bold mt-5">

                                Enterprise AI Assistant

                            </h2>

                            <p className="text-slate-500 mt-3 max-w-md">

                                Ask questions about your organization documents
                                and receive AI-generated answers with source references.

                            </p>

                            <button
                                onClick={handleNewChat}
                                disabled={kbLoading || sending}
                                className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg"
                            >

                                Start New Chat

                            </button>

                            <p className="text-xs text-slate-400 mt-4">

                                {conversations.length} previous conversations

                            </p>

                        </div>

                    ) : (

                        <>

                            {messages.length === 0 && (

                                <div className="text-center mt-20">

                                    <BrainCircuit
                                        size={50}
                                        className="mx-auto text-blue-600"
                                    />

                                    <h2 className="text-xl font-semibold mt-4">

                                        How can I help you?

                                    </h2>

                                    <p className="text-slate-500 mt-2">

                                        Ask a question about your selected knowledge bases.

                                    </p>

                                </div>

                            )}


                            {messages.map(message => (

                                <ChatMessage
                                    key={message._id}
                                    message={message}
                                />

                            ))}


                            {sending && (

                                <div className="flex items-center gap-3 bg-slate-100 w-fit p-4 rounded-xl">

                                    <LoaderCircle
                                        size={22}
                                        className="animate-spin text-blue-600"
                                    />

                                    <span className="text-sm text-slate-600">

                                        Generating answer...

                                    </span>

                                </div>

                            )}

                        </>

                    )}

                    <div ref={messagesEndRef} />

                </div>


                {/* Chat Input */}

                {activeConversation && (

                    <ChatInput
                        key={activeConversation._id}
                        onSend={sendMessage}
                        sending={sending}
                        disabled={loading}
                    />

                )}

            </section>


            {/* Knowledge Base Selection Modal */}

            {showModal && (

                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

                    <div className="bg-white w-full max-w-lg rounded-xl p-6 shadow-xl">

                        <div className="flex justify-between items-center mb-4">

                            <h2 className="text-xl font-bold">

                                Create New Chat

                            </h2>

                            <button
                                disabled={creating}
                                onClick={() => setShowModal(false)}
                            >

                                <X size={22} />

                            </button>

                        </div>

                        <p className="text-sm text-slate-500 mb-5">

                            Select the knowledge bases you want the AI
                            assistant to search.

                        </p>


                        <div className="space-y-3 max-h-72 overflow-y-auto">

                            {knowledgeBases.map(kb => (

                                <label
                                    key={kb._id}
                                    className="flex items-center gap-3 border border-slate-200 rounded-lg p-4 cursor-pointer hover:bg-blue-50"
                                >

                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(kb._id)}
                                        disabled={creating}
                                        onChange={() =>
                                            toggleKnowledgeBase(kb._id)
                                        }
                                        className="w-5 h-5"
                                    />

                                    <div>

                                        <p className="font-medium">

                                            {kb.name}

                                        </p>

                                        <p className="text-xs text-slate-500">

                                            {kb.description}

                                        </p>

                                    </div>

                                </label>

                            ))}


                            {kbLoading ? (

                                <p>Loading knowledge bases...</p>

                            ) : knowledgeBases.length === 0 && (

                                <p className="text-slate-500">

                                    No accessible knowledge bases available.

                                </p>

                            )}

                        </div>


                        <button
                            disabled={
                                creating ||
                                selectedIds.length === 0
                            }
                            onClick={handleCreateChat}
                            className="w-full bg-blue-600 text-white p-3 rounded-lg mt-6"
                        >

                            {creating

                                ? "Creating..."

                                : `Start Chat (${selectedIds.length})`

                            }

                        </button>

                    </div>

                </div>

            )}

        </div>

    );

};

export default Chat;
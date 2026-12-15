import { create } from "zustand";

import {
    createConversation,
    getConversations,
    getConversationById,
    renameConversation,
    deleteConversation
} from "../services/conversationService";

import {
    askQuestion
} from "../services/aiService";


const useChatStore = create((set, get) => ({

    conversations: [],

    activeConversation: null,

    messages: [],

    loading: false,

    sending: false,


    // Fetch All Conversations

    fetchConversations: async () => {

        const data = await getConversations();

        set({

            conversations: Array.isArray(data)
                ? data
                : data.conversations || []

        });

    },


    // Create New Conversation

    createNewChat: async (knowledgeBaseIds) => {

        const data = await createConversation({

            title: "New Conversation",

            knowledgeBaseIds

        });

        const conversation = data.conversation || data;

        set({

            activeConversation: conversation,

            messages: []

        });

        await get().fetchConversations();

        return conversation;

    },


    // Open Existing Conversation

    openConversation: async (id) => {

        set({ loading: true });

        try {

            const data = await getConversationById(id);

            set({

                activeConversation: data.conversation,

                messages: data.messages || []

            });

        } finally {

            set({ loading: false });

        }

    },


    // Send Question

    sendMessage: async (question) => {

        const { activeConversation, sending } = get();

        if (!activeConversation) {

            throw new Error("Create a conversation first");

        }

        if (sending) {

            return;

        }

        const conversationId = activeConversation._id;

        const userMessage = {

            _id: `temp-${Date.now()}`,

            role: "user",

            content: question

        };

        set(state => ({

            messages: [
                ...state.messages,
                userMessage
            ],

            sending: true

        }));

        try {

            const data = await askQuestion({

                conversationId,

                question

            });

            const assistantMessage = {

                _id: data.messageId,

                role: "assistant",

                content: data.answer,

                sources: data.sources || [],

                tokenUsage: data.tokenUsage,

                responseTime: data.responseTime

            };

            // Update only the active conversation

            if (
                get().activeConversation?._id === conversationId
            ) {

                set(state => ({

                    messages: [

                        ...state.messages.map(message =>

                            message._id === userMessage._id

                                ? {
                                    ...message,
                                    _id: data.userMessageId ||
                                         message._id
                                }

                                : message

                        ),

                        assistantMessage

                    ]

                }));

            }

            // Refresh conversation titles

            try {

                await get().fetchConversations();

                const updatedConversation =
                    get().conversations.find(
                        conversation =>
                            conversation._id === conversationId
                    );

                if (
                    updatedConversation &&
                    get().activeConversation?._id === conversationId
                ) {

                    set({
                        activeConversation: updatedConversation
                    });

                }

            } catch (error) {

                console.error("History refresh failed:", error);

            }

        } catch (error) {

            set(state => ({

                messages: state.messages.filter(

                    message => message._id !== userMessage._id

                )

            }));

            throw error;

        } finally {

            set({ sending: false });

        }

    },


    // Rename Conversation

    renameChat: async (id, title) => {

        await renameConversation(id, title);

        set(state => ({

            conversations: state.conversations.map(

                conversation => conversation._id === id

                    ? { ...conversation, title }

                    : conversation

            ),

            activeConversation:
                state.activeConversation?._id === id

                    ? {
                        ...state.activeConversation,
                        title
                    }

                    : state.activeConversation

        }));

    },


    // Delete Conversation

    deleteChat: async (id) => {

        await deleteConversation(id);

        set(state => ({

            conversations: state.conversations.filter(

                conversation => conversation._id !== id

            ),

            activeConversation:
                state.activeConversation?._id === id

                    ? null

                    : state.activeConversation,

            messages:
                state.activeConversation?._id === id

                    ? []

                    : state.messages

        }));

    },


    // Clear Current Chat

    clearChat: () => {

        set({

            activeConversation: null,

            messages: []

        });

    },


    // Reset Chat Store

    resetChat: () => {

        set({

            conversations: [],

            activeConversation: null,

            messages: [],

            loading: false,

            sending: false

        });

    }

}));

export default useChatStore;
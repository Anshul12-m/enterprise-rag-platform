const subscriptionPlans = require(
    "../config/subscriptionPlans"
);


const getAIConfig = (organization) => {

    const plan = organization.subscriptionPlan || "free";

    const defaultLimits =

        subscriptionPlans[plan] ||

        subscriptionPlans.free;


    const customAI = organization.settings?.ai || {};

    const customLimits = organization.settings?.limits || {};


    return {

        subscriptionPlan: plan,

        ai: {

            chatModel:

                customAI.chatModel ||

                process.env.CHAT_MODEL,

            temperature:

                customAI.temperature ??

                Number(process.env.AI_TEMPERATURE || 0.1),

            maxOutputTokens:

                customAI.maxOutputTokens ??

                Number(process.env.AI_MAX_OUTPUT_TOKENS || 2048)

        },

        limits: {

            ...defaultLimits,

            ...customLimits

        }

    };

};


module.exports = getAIConfig;
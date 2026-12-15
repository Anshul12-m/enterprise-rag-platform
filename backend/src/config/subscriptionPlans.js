const subscriptionPlans = {

    free: {
        dailyQueries: 50,
        monthlyTokens: 100000,
        maxDocuments: 20,
        maxKnowledgeBases: 3
    },

    basic: {
        dailyQueries: 200,
        monthlyTokens: 500000,
        maxDocuments: 100,
        maxKnowledgeBases: 10
    },

    pro: {
        dailyQueries: 1000,
        monthlyTokens: 2000000,
        maxDocuments: 500,
        maxKnowledgeBases: 50
    },

    enterprise: {
        dailyQueries: 10000,
        monthlyTokens: 20000000,
        maxDocuments: 5000,
        maxKnowledgeBases: 200
    }

};

module.exports = subscriptionPlans;
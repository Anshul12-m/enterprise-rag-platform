const Usage = require("../models/Usage");


// Generate Daily and Monthly Keys

const getPeriodKeys = (date = new Date()) => {

    const isoDate = date.toISOString();

    return {

        daily: isoDate.slice(0, 10),

        monthly: isoDate.slice(0, 7)

    };

};


// Create Usage Record If Not Available

const ensureUsageRecord = async (
    organizationId,
    periodType,
    periodKey
) => {

    const filter = {

        organizationId,

        periodType,

        periodKey

    };


    try {

        await Usage.updateOne(

            filter,

            {
                $setOnInsert: {
                    queries: 0,
                    inputTokens: 0,
                    outputTokens: 0,
                    totalTokens: 0
                }
            },

            {
                upsert: true
            }

        );

    } catch (error) {

        // Concurrent insert may produce duplicate key error

        if (error.code !== 11000) {

            throw error;

        }

    }

};


// Get Current Usage

const getCurrentUsage = async (
    organizationId,
    keys = getPeriodKeys()
) => {

    const [daily, monthly] = await Promise.all([

        Usage.findOne({

            organizationId,

            periodType: "daily",

            periodKey: keys.daily

        }).lean(),

        Usage.findOne({

            organizationId,

            periodType: "monthly",

            periodKey: keys.monthly

        }).lean()

    ]);


    const emptyUsage = {

        queries: 0,

        inputTokens: 0,

        outputTokens: 0,

        totalTokens: 0

    };


    return {

        daily: daily || emptyUsage,

        monthly: monthly || emptyUsage

    };

};


// Atomically Reserve Daily Query

const reserveDailyQuery = async (
    organizationId,
    dailyLimit,
    keys
) => {

    await ensureUsageRecord(

        organizationId,

        "daily",

        keys.daily

    );


    const result = await Usage.findOneAndUpdate(

        {

            organizationId,

            periodType: "daily",

            periodKey: keys.daily,

            queries: {
                $lt: dailyLimit
            }

        },

        {

            $inc: {
                queries: 1
            }

        },

        {
            new: true
        }

    );


    return Boolean(result);

};


// Record Completed AI Generation

const recordTokenUsage = async (
    organizationId,
    tokenUsage,
    keys
) => {

    const tokens = {

        inputTokens: Number(
            tokenUsage?.inputTokens || 0
        ),

        outputTokens: Number(
            tokenUsage?.outputTokens || 0
        ),

        totalTokens: Number(
            tokenUsage?.totalTokens || 0
        )

    };


    await Promise.all([

        ensureUsageRecord(
            organizationId,
            "daily",
            keys.daily
        ),

        ensureUsageRecord(
            organizationId,
            "monthly",
            keys.monthly
        )

    ]);


    await Promise.all([

        Usage.updateOne(

            {

                organizationId,

                periodType: "daily",

                periodKey: keys.daily

            },

            {
                $inc: tokens
            }

        ),

        Usage.updateOne(

            {

                organizationId,

                periodType: "monthly",

                periodKey: keys.monthly

            },

            {

                $inc: {

                    ...tokens,

                    queries: 1

                }

            }

        )

    ]);

};


module.exports = {

    getPeriodKeys,

    getCurrentUsage,

    reserveDailyQuery,

    recordTokenUsage

};
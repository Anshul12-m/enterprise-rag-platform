const path = require("path");

require("dotenv").config({

    path: path.join(__dirname, "../.env")

});

const generateAnswer = require(
    "./rag/generation/ragService"
);

const testGemini = async () => {

    try {

        const context = `

            ABC Technologies HR Policy

            Employees receive 20 paid leaves per year.

            Employees receive 10 sick leaves per year.

            Office working hours are 9 AM to 6 PM.

            Employees can work from home twice a week.

        `;

        const question =
            "What is the price of an iPhone?";

        const answer = await generateAnswer(
            question,
            context
        );

        console.log("Question:", question);

        console.log("Answer:", answer);

        console.log("Gemini LLM Working Successfully");

    } catch (error) {

        console.log("Error:", error.message);

    }

};

testGemini();
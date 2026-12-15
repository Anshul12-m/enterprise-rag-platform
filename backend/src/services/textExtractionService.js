const pdf = require("pdf-parse");

const mammoth = require("mammoth");

const extractText = async (buffer, fileType) => {

    let text = "";

    let pages = [];

    // PDF File

    if (fileType === "pdf") {

        const renderPage = async (pageData) => {

            const textContent =
                await pageData.getTextContent();

            const pageText = textContent.items
                .map(item => item.str)
                .join(" ");

            pages.push({
                pageNumber: pageData.pageNumber,
                content: pageText
            });

            return pageText;

        };

        const data = await pdf(buffer, {
            pagerender: renderPage
        });

        text = data.text;

    }

    // DOCX File

    else if (fileType === "docx") {

        const result = await mammoth.extractRawText({
            buffer: buffer
        });

        text = result.value;

    }

    // TXT, CSV and Markdown Files

    else if (
        fileType === "txt" ||
        fileType === "csv" ||
        fileType === "md" ||
        fileType === "markdown"
    ) {

        text = buffer.toString("utf8");

    }

    else {

        throw new Error("Unsupported file type");

    }

    if (!text.trim()) {

        throw new Error("No readable text found");

    }

    if (pages.length === 0) {

        pages.push({
            pageNumber: null,
            content: text
        });

    }

    return {
        text,
        pages
    };

};

module.exports = extractText;
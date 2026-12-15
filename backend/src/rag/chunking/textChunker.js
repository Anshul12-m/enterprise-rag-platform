const createChunks = (
    pages,
    chunkSize = 1000,
    overlap = 200
) => {

    if (
        chunkSize <= 0 ||
        overlap < 0 ||
        overlap >= chunkSize
    ) {
        throw new Error("Invalid chunk configuration");
    }

    const chunks = [];

    let chunkIndex = 0;

    for (const page of pages) {

        const text = page.content.trim();

        if (!text) {
            continue;
        }

        let start = 0;

        while (start < text.length) {

            const end = Math.min(
                start + chunkSize,
                text.length
            );

            const content = text.slice(start, end);

            chunks.push({

                chunkIndex: chunkIndex,

                content: content,

                pageNumber: page.pageNumber ?? null

            });

            chunkIndex++;

            if (end === text.length) {
                break;
            }

            start = end - overlap;

        }

    }

    return chunks;

};

module.exports = createChunks;
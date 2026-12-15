const multer = require("multer");
const path = require("path");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        ".pdf",
        ".docx",
        ".txt",
        ".csv",
        ".md",
        ".markdown"
    ];

    const extension = path.extname(
        file.originalname
    ).toLowerCase();

    if (allowedTypes.includes(extension)) {

        cb(null, true);

    } else {

        cb(new Error("File type not allowed"), false);

    }

};

const upload = multer({

    storage: storage,

    fileFilter: fileFilter,

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 5
    }

});

module.exports = upload;
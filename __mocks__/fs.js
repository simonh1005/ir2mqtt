"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = jest.createMockFromModule('fs');
let mockFile = {
    path: "",
    content: ""
};
function __setMockFile(file) {
    mockFile = file;
}
function readFile(path, encoding) {
    if (!mockFile.path)
        return Promise.reject(mockFile.content);
    return encoding ? Promise.resolve(mockFile.content) : Promise.resolve(Buffer.from(mockFile.content));
}
fs.__setMockFile = __setMockFile;
fs.promises = {
    readFile: readFile
};
module.exports = fs;
//# sourceMappingURL=fs.js.map
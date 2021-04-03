import { PathLike } from "fs";
import * as fsLib from "fs";

const fs = jest.createMockFromModule('fs') as MockedFs;

export interface MockFile {
    path: PathLike,
    content: string
}

export interface MockedFs {
    __setMockFile(file: MockFile): void;
    promises: {
        readFile(path: PathLike, encoding?: BufferEncoding): Promise<String | Buffer>
    };
}

let mockFile : MockFile = {
    path: "",
    content: ""
};


function __setMockFile(file: MockFile){
    mockFile = file;
}

function readFile(path: PathLike, encoding?: BufferEncoding): Promise<String | Buffer> {
    if(!mockFile.path) return Promise.reject(mockFile.content);

    return encoding ? Promise.resolve(mockFile.content) : Promise.resolve(Buffer.from(mockFile.content))  
}

fs.__setMockFile = __setMockFile;
fs.promises = {
    readFile: readFile
};

module.exports = fs;
export enum ErrorType {
    UNKNOWN_ERROR,
    BAD_REQUEST,
    NOT_FOUND,
    FORBIDDEN
}

export class HttpError {
    httpCode: number;
    message: string;
    errorObject?: Error;

    constructor(code: number, message: string, object?: Error){
    this.httpCode = code;
    this.message = message;
    this.errorObject = object;
    }

    static createError(errorType?: ErrorType, message?: string, object?: Error | HttpError){
        
        if(!object){ object = new Error()}
        if(isHttpError(object)){
            return object;
        };

        switch (errorType){
            case ErrorType.BAD_REQUEST:
                return new HttpError(400, message || "Bad Request", object);
            case ErrorType.NOT_FOUND:
                return new HttpError(404, message || "Page not found", object);
            default:
                return new HttpError(500, message || "Unknown Error occured", object);
        }
    };    
}

function isHttpError(error: Error | HttpError): error is HttpError {
    return error && ((error as HttpError).httpCode !== undefined && (error as HttpError).message !== undefined);
}



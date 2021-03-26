import EventEmitter from "events";

export interface InterceptEmitter extends EventEmitter {
  intercept: (
    eventType: string,
    callback: (arg: any, done: any) => void
  ) => void;
}

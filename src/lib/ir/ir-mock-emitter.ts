import EventEmitter from "events";
import { HttpError } from "../error";
import { RawIrEvent } from "./ir-controller";

export interface IrMockReceiver {
  emulateIR(code: number): void;
}

let receiver: IrMockReceiver = {
  emulateIR(code: number | string) {
    throw new HttpError(
      422,
      "Debug messages not allowed",
      new Error("Debug messages not allowed")
    );
  },
};

export let mockEmitter: EventEmitter= new EventEmitter();
export function allowMockIr() {
  receiver = {
    emulateIR(code: number) {
      mockEmitter.emit("keypress", {
        tssec: Math.floor(Date.now() / 1000),
        tsusec: 0,
        type: 1,
        code: code,
        value: 1,
      });
    },
  };
}

export function emit(code: number) {
  receiver.emulateIR(code);
}

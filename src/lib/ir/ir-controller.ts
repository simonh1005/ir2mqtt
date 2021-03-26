import EventEmitter from "events";
import { exec } from "child_process";

var eventsIntercept = require("events-intercept");

const InputEvent = require("input-event");
//const keyMap = require("./keyboard-code.json");
import * as rawKeyMap from "./keyboard-code.json";
import assert from "assert";
import { mockEmitter, allowMockIr } from "./ir-mock-emitter";

export function listen(device: string): IrConnection {
  let input: EventEmitter;
  try {
    input = new InputEvent.Keyboard(new InputEvent(device));
  } catch {
    console.warn("Could not connect to event-file. Will fallback to debug mode");
    allowMockIr();
    input = mockEmitter;
  }

  // t.b.d: If input cannot be opened (p.e: on windows) got to debug mode and allow emulation of key-presses via HTTP
  return new IrConnection(input);
}

export class IrConnection {
  irInput: InterceptEmitter;
  //onKeyPress: EventEmitter;
  constructor(inputEvent: EventEmitter) {
    this.irInput = inputEvent as InterceptEmitter;
    eventsIntercept.patch(this.irInput);
    this.irInput.intercept("keypress", handleIrEvent);
    //this.onKeyPress = new EventEmitter();
  }

  getEmitter(): EventEmitter {
    return this.irInput;
  }

  sendIrCommand() {
    exec(`ir-ctl -d /dev/lirc-tx -S rc5:0x1234`);
  }
}

const keyMap = parseKeyMap(rawKeyMap);

function parseKeyMap(obj: object): Map<number, string> {
  let strMap = new Map<number, string>();

  Object.entries(obj);

  for (const [key, value] of Object.entries(obj)) {
    strMap.set(parseInt(key), value);
  }
  return strMap;
}

function handleIrEvent(event: IrEvent, done: (p1: any, p2: any) => void) {
  event.name = getKeyName(event.code);
  return done(null, event);
}

export function getKeyName(code: number): string | undefined {
  return keyMap.get(code);
}

export interface RawIrEvent {
  tssec: number; // Timestamp ( Seconds part )
  tsusec: number; // Timestamp ( Microseconds part )
  type: number; // relative movement
  code: number; // Button, that is pressed
  value: number;
}

export interface IrEvent extends RawIrEvent {
  name?: string;
}

interface InterceptEmitter extends EventEmitter {
  intercept: (
    eventType: string,
    callback: (arg: any, done: any) => void
  ) => void;
}
/*
{ tssec: 1616690327, tsusec: 739244, type: 1, code: 103, value: 1 }
*/

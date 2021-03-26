import EventEmitter from "events";
import { exec } from "child_process";

var eventsIntercept = require("events-intercept");

const InputEvent = require("input-event");
//const keyMap = require("./keyboard-code.json");
import * as rawKeyMap from "./keyboard-code.json";
import assert from "assert";
import { mockEmitter, allowMockIr } from "./ir-mock-emitter";

export function listen(irDevice: string, lircDevice: string): IrConnection {
  let input: EventEmitter;
  try {
    input = new InputEvent.Keyboard(new InputEvent(irDevice));
  } catch {
    console.warn(
      "Could not connect to event-file. Will fallback to debug mode"
    );
    allowMockIr();
    input = mockEmitter;
  }

  // t.b.d: If input cannot be opened (p.e: on windows) got to debug mode and allow emulation of key-presses via HTTP
  return new IrConnection(input, lircDevice);
}

export class IrConnection {
  irInput: InterceptEmitter;
  lircDevice: string;
  //onKeyPress: EventEmitter;
  constructor(inputEvent: EventEmitter, lircDevice: string) {
    this.irInput = inputEvent as InterceptEmitter;
    eventsIntercept.patch(this.irInput);
    this.irInput.intercept("keypress", handleIrEvent);
    this.lircDevice = lircDevice;

    //this.onKeyPress = new EventEmitter();
  }

  getEmitter(): EventEmitter {
    return this.irInput;
  }

  sendIrCommand(message: string) {
    try{
      assert(
        typeof message === "string",
        "Failed to send IR-command due to invalid input: " +
          JSON.stringify(message)
      );
      let code = nameToCodeMap.get(message);
      assert(code, "Invalid button name: " + message);
      // Currently, sending is hardcoded to marantz, as no multi-protocol support is implemented
      var protcol = "rc5";
      exec(`ir-ctl -d ${this.lircDevice} -S ${protcol}:${code}`);
    } catch(e){
      console.error("Could not send IR command", e);
    }
  }
}

const [codeToNameMap, nameToCodeMap] = parseKeyMap(rawKeyMap);

function parseKeyMap(obj: object): [Map<number, string>, Map<string, number>] {
  let keyToValueMap = new Map<number, string>();
  let valueToKeyMap = new Map<string, number>();

  Object.entries(obj);

  for (const [key, value] of Object.entries(obj)) {
    keyToValueMap.set(parseInt(key), value);
    valueToKeyMap.set(value, parseInt(key));
  }
  return [keyToValueMap, valueToKeyMap];
}

function handleIrEvent(event: IrEvent, done: (p1: any, p2: any) => void) {
  event.name = getKeyName(event.code);
  return done(null, event);
}

export function getKeyName(code: number): string | undefined {
  return codeToNameMap.get(code);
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

import EventEmitter from "events";
import { exec } from "child_process";
import {getKeyMap} from "./keymap";

var eventsIntercept = require("events-intercept");

const InputEvent = require("input-event");
//const keyMap = require("./keyboard-code.json");
import * as rawKeyMap from "./keyboard-code.json";
import assert from "assert";
import { mockEmitter, allowMockIr } from "./ir-mock-emitter";
import { InterceptEmitter } from "../common/InterceptEmitter";
import { PathLike } from "fs";

export async function init(irDevice: string, lircDevice: string, tomlPath: PathLike): Promise<IrConnection> {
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

  try{
    const keyMap = await getKeyMap(tomlPath);
  } catch(e){
    console.error("Could not initialize Keymap -> Will not be able to send IR-commands")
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
      let code = nameToEventCodeMap.get(message);
      assert(code, "Invalid button name: " + message);
      // Currently, sending is hardcoded to marantz, as no multi-protocol support is implemented
      console.log("Sending command", message);
      var protcol = "rc5";
      exec(`ir-ctl -d ${this.lircDevice} -S ${protcol}:${code}`);
    } catch(e){
      console.error("Could not send IR command", e);
    }
  }
}

const [eventCodeToNameMap, nameToEventCodeMap] = parseKeyMap(rawKeyMap);

function parseKeyMap(obj: object): [Map<number, string>, Map<string, number>] {
  let keyToValueMap = new Map<number, string>();
  let valueToKeyMap = new Map<string, number>();
  

  for (const [key, value] of Object.entries(obj)) {
    keyToValueMap.set(parseInt(key), value);
    valueToKeyMap.set(value, parseInt(key));
  }
  return [keyToValueMap, valueToKeyMap];
}

function handleIrEvent(event: IrEvent, done: (p1: any, p2: any) => void) {
  event.key = getKeyName(event.code);
  return done(null, event);
}

export function getKeyName(code: number): string | undefined {
  return eventCodeToNameMap.get(code);
}

export interface RawIrEvent {
  tssec: number; // Timestamp ( Seconds part )
  tsusec: number; // Timestamp ( Microseconds part )
  type: number; // relative movement
  code: number; // Button, that is pressed
  value: number;
}

export interface IrEvent extends RawIrEvent {
  key?: string;
}



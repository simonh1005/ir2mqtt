import EventEmitter from "events";
//import { exec } from "child_process";

const util = require("util");
const execPromise = util.promisify(require("child_process").exec);

import { getKeyMap, KeyMap } from "./keymap";

var eventsIntercept = require("events-intercept");

const InputEvent = require("input-event");
//const keyMap = require("./keyboard-code.json");
import * as rawKeyMap from "./keyboard-code.json";
import assert from "assert";
import { mockEmitter, allowMockIr } from "./ir-mock-emitter";
import { InterceptEmitter } from "../common/InterceptEmitter";
import { PathLike } from "fs";
import { ConnectionStatus } from "../common/ConnectionStatus";

export async function init(
  irDevice: string,
  lircDevice: string,
  tomlPath: PathLike
): Promise<IrConnection> {
  let input: EventEmitter;
  let status: ConnectionStatus = ConnectionStatus.healthy;
  try {
    input = new InputEvent.Keyboard(new InputEvent(irDevice));
  } catch (err) {
    console.warn(
      "Could not connect to event-file. Will fallback to debug mode. Error was: ",
      err
    );
    allowMockIr();
    input = mockEmitter;
    status = ConnectionStatus.debugOnly;
  }

  try {
    const keyMap = await getKeyMap(tomlPath);
    return new IrConnection(input, lircDevice, keyMap, status);
  } catch (e) {
    throw console.error(
      "Could not initialize Keymap -> Will not be able to send IR-commands",
      e
    );
  }

  // t.b.d: If input cannot be opened (p.e: on windows) got to debug mode and allow emulation of key-presses via HTTP
}

export class IrConnection {
  irInput: InterceptEmitter;
  lircDevice: string;
  keyMap: KeyMap;
  status: ConnectionStatus;

  //onKeyPress: EventEmitter;
  constructor(
    inputEvent: EventEmitter,
    lircDevice: string,
    keyMap: KeyMap,
    status: ConnectionStatus
  ) {
    this.irInput = inputEvent as InterceptEmitter;
    eventsIntercept.patch(this.irInput);
    this.irInput.intercept("keypress", handleIrEvent);
    this.lircDevice = lircDevice;
    this.keyMap = keyMap;
    this.status = status;
    //this.onKeyPress = new EventEmitter();
  }

  getEmitter(): EventEmitter {
    return this.irInput;
  }

  getStatus(): ConnectionStatus {
    return this.status;
  }

  async sendIrCommand(
    key_name: string,
    protocolVariant?: string,
    repeat: number = 1
  ) {
    try {
      assert(
        typeof key_name === "string",
        "Failed to send IR-command due to invalid input: " +
          JSON.stringify(key_name)
      );
      if (!protocolVariant) protocolVariant = "rc-5"; //downwards compatibility of API
      let code = this.keyMap.getScancode(protocolVariant, key_name);
      assert(code, "Invalid button name: " + key_name + "");

      let command = `ir-ctl -d ${this.lircDevice}`;

      for (let i = 0; i < repeat; i++) {
        command += ` -S ${protocolVariant}:${code}`;
      }

      console.log("Sending command", `${key_name} (${command})`);
      await execPromise(command);
      this.status = ConnectionStatus.healthy;
    } catch (e) {
      this.status = ConnectionStatus.error;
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

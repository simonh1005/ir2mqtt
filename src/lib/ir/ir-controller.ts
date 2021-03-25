import EventEmitter from "node:events";
import { exec } from "child_process";
const InputEvent = require("input-event");

export function listen(): IrConnection {
  let input = new InputEvent.Keyboard(new InputEvent("/dev/input/event0"));
  return new IrConnection(input);
}

export class IrConnection {
  irInput;
  //onKeyPress: EventEmitter;
  constructor(inputEvent: EventEmitter) {
    this.irInput = inputEvent;
    //this.onKeyPress = new EventEmitter();
  }

  getEmitter(): EventEmitter {
    return this.irInput;
  }

  sendIrCommand() {
    exec(`ir-ctl -d /dev/lirc-tx -S rc5:0x1234`);
  }
}

export interface IrEvent {
  timeS: number; // Timestamp ( Seconds part )
  timeMS: number; // Timestamp ( Microseconds part )
  type: string; // relative movement
  code: number;
  value: number; // backward
  axis: number; // Mouse wheel
  dev: string;
}

`
{ 
    timeS: 1382214166,  // Timestamp ( Seconds part )
    timeMS: 193255,  // Timestamp ( Microseconds part )
    type: 'rel',  // relative movement
    code: 8,
    value: -1,  // backward
    axis: 'REL_WHEEL',  // Mouse wheel
    dev: 'event0' 
  }
`;

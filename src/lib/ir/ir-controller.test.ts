import EventEmitter from "events";
import { getKeyName, IrConnection, init } from "./ir-controller";
import { exec } from "child_process";
import { getKeyMap, KeyMap } from "./keymap";
import { ConnectionStatus } from "../common/ConnectionStatus";

describe("Test Key to name resolution", () => {
  it("it should return KEY_UP for code 103", () => {
    expect(getKeyName(103)).toBe("KEY_UP");
  });
});

jest.mock("child_process");

describe("Test Transmitting", () => {
  let connection: IrConnection;
  let testEmitter = new EventEmitter();

  beforeAll(async () => {
    try {
      let mockKeyMap = {
        getName: () => "KEY_VOLUMEUP",
        getScancode: () => "0x1010",
      };

      jest.mock(
        "./keyboard-code.json",
        () => `
    {
      "0": "KEY_RESERVED",
      "1": "KEY_ESC",
      "2": "KEY_1",
    }
    `
      );

      connection = new IrConnection(
        testEmitter,
        "lircDevice",
        mockKeyMap,
        ConnectionStatus.healthy
      );
    } catch (e) {
      console.error(e);
    }
  });

  it("it should correctly handle IR-commands", () => {
    connection.sendIrCommand("KEY_RESERVED", "my-Variant");
    expect(exec).toBeCalledWith("ir-ctl -d lircDevice -S my-Variant:0x1010");
  });

  it("it should correctly repeat IR-commands", () => {
    connection.sendIrCommand("KEY_RESERVED", "my-Variant", 3);
    expect(exec).toBeCalledWith(
      "ir-ctl -d lircDevice -S my-Variant:0x1010 -S my-Variant:0x1010 -S my-Variant:0x1010"
    );
  });

  it("it should correctly fall back to rc5, if no variant specified", () => {
    connection.sendIrCommand("KEY_RESERVED");
    expect(exec).toBeCalledWith("ir-ctl -d lircDevice -S rc-5:0x1010");
  });
});

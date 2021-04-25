"use strict";

// @ts-ignore
import { MockedFs, MockFile } from "../../../__mocks__/fs";
import { KeyMap, getKeyMap } from "./keymap";

jest.mock("fs");

const MOCKED_FILE: MockFile = {
  path: "test",
  content: `
[[protocols]]
name = "Marantz"
protocol = "rc-5"
variant = "rc-5"
[protocols.scancodes]
        0x1011 = "KEY_VOLUMEDOWN"
        0x1010 = "KEY_VOLUMEUP"
        0x100d = "KEY_MUTE"
        0x100c = "KEY_POWER"

[[protocols]]
name = "Marantz_rc5x_20"
protocol = "rc-5a"
variant = "rc-5x-20"
[protocols.scancodes]
        0x113f0a = "KEY_TUNER"
        0x10011a = "KEY_TV"
`,
};

let map: KeyMap;

beforeAll(async () => {
  (require("fs") as MockedFs).__setMockFile(MOCKED_FILE);
  map = await getKeyMap("test");
});

describe("Getting Names by Scancode", () => {
  it("it should return KEY_VOLUMEUP for scancode 0x1010", async () => {
    expect(map.getName("rc-5", "0x1010")).toBe("KEY_VOLUMEUP");
  });

  it("it should return KEY_TUNER for 0x113f0a and variant rc-5x-20", async () => {
    expect(map.getName("rc-5x-20", "0x113f0a")).toBe("KEY_TUNER");
  });

  it("it should return undefined, if protocol instead of variant is defined", async () => {
    expect(map.getName("rc-5a", "0x113f0a")).toBe(undefined);
  });

  it("it should return undefined for unknown scancode", async () => {
    expect(map.getName("q", "a")).toBe(undefined);
  });
});

describe("Getting Scancodes by Name", () => {
  it("it should return 0x1010 for name KEY_VOLUMEUP", async () => {
    expect(map.getScancode("rc-5", "KEY_VOLUMEUP")).toBe("0x1010");
  });
  
  it("it should return 0x113f0a for KEY_TUNER and variant rc-5x-20", async () => {
    expect(map.getScancode("rc-5x-20", "KEY_TUNER")).toBe("0x113f0a");
  });
  
  it("it should return undefined, if protocol instead of variant is defined", async () => {
    expect(map.getScancode("rc-5a", "KEY_TUNER")).toBe(undefined);
  });

  it("it should return undefined for unknown name", async () => {
    expect(map.getScancode("q", "a")).toBe(undefined);
  });

});

it("it should provide a good error message when toml has invalid format", async () => {
  (require("fs") as MockedFs).__setMockFile({ path: "test", content: `` });
  return expect(getKeyMap("test")).rejects.toEqual(
    new Error("The given TOML file is not a valid IR-Keymap configuration")
  );
});

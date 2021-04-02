var toml = require("toml");

import fs from "fs";
import { PathLike } from "fs";

export async function getKeyMap(TOML_PATH: PathLike): Promise<KeyMap> {
  const rawMap = await fs.promises.readFile(
    process.env.TOML_PATH || "",
    "utf8"
  );
  return new Keymap(rawMap);
}

export interface KeyMap {
  getName(protocol: string, code: string): string | undefined;
  getScancode(protocol: string, keyName: string): string | undefined;
}

class Keymap implements KeyMap {
  codeMap: Map<scanCodeKey, string> = new Map();
  nameMap: Map<nameKey, string> = new Map();
  constructor(tomlString: string) {
    let irKeyMap: IrKeyMap = toml.parse(tomlString);
    irKeyMap.protocols.forEach((protocol: IrKeyMapProtocol) => {
      for (const [code, name] of Object.entries(protocol.scancodes)) {
        this.codeMap.set({ protocol: protocol.name, code: code }, name);
        this.nameMap.set({ protocol: protocol.name, name: name }, code);
      }
    });
  }

  getName(protocol: string, code: string): string | undefined {
    return this.codeMap.get({
      protocol: protocol,
      code: code,
    });
  }

  getScancode(protocol: string, keyName: string): string | undefined {
    return this.nameMap.get({
      protocol: protocol,
      name: keyName,
    });
  }
}

interface scanCodeKey {
  protocol: string;
  code: string;
}

interface nameKey {
  protocol: string;
  name: string;
}

interface IrKeyMap {
  protocols: IrKeyMapProtocol[];
}

interface IrKeyMapProtocol {
  name: string;
  protocol: string;
  variant: string;
  scancodes: IrKeyMapScancodes;
}

interface IrKeyMapScancodes {
  [code: string]: string;
}

var toml = require("toml");

import fs from "fs";
import { PathLike } from "fs";
import { isDeepStrictEqual } from "node:util";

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
  codeMap: Map<string, string> = new Map();
  nameMap: Map<string, string> = new Map();
  
  constructor(tomlString: string) {
    let irKeyMap: IrKeyMap = toml.parse(tomlString);
    if(!isIrKeyMap(irKeyMap)) throw new Error("The given TOML file is not a valid IR-Keymap configuration");
    irKeyMap.protocols.forEach((protocol: IrKeyMapProtocol) => {
      for (const [code, name] of Object.entries(protocol.scancodes)) {
        this.codeMap.set(
          generateKey({ protocol: protocol.variant, code: code }),
          name
        );
        this.nameMap.set(
          generateKey({ protocol: protocol.variant, name: name }),
          code
        );
      }
    });
  }

  getName(protocol: string, code: string): string | undefined {
    return this.codeMap.get(
      generateKey({
        protocol: protocol,
        code: code,
      })
    );
  }

  getScancode(protocol: string, keyName: string): string | undefined {
    return this.nameMap.get(
      generateKey({
        protocol: protocol,
        name: keyName,
      })
    );
  }
}

function generateKey(object: ScanCodeKey | NameKey): string {
  if (isScanCodeKey(object)) return object.protocol + object.code;
  if (isNameKey(object)) return object.protocol + object.name;
  throw new Error("Object specified is neither ScanCode, nor NameKey");
}

interface ScanCodeKey {
  protocol: string;
  code: string;
}

function isScanCodeKey(object: any): object is ScanCodeKey {
  return object.protocol && object.code;
}

interface NameKey {
  protocol: string;
  name: string;
}

function isNameKey(object: any): object is NameKey {
  return object.protocol && object.name;
}

interface IrKeyMap {
  protocols: IrKeyMapProtocol[];
}

function isIrKeyMap(object: any): object is IrKeyMap {
  return object.protocols && object.protocols[0].name && object.protocols[0].scancodes;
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

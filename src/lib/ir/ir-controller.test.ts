import { getKeyName } from "./ir-controller";

describe("Test Key to name resolution", () => {
  it("it should return KEY_UP for code 103", () => {
    expect(getKeyName(103)).toBe("KEY_UP");
  });
});

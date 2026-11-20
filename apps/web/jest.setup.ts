import { TextDecoder, TextEncoder } from "node:util";
import "@testing-library/jest-dom";

Object.defineProperty(globalThis, "TextEncoder", {
  value: TextEncoder,
  configurable: true,
  writable: true,
});
Object.defineProperty(globalThis, "TextDecoder", {
  value: TextDecoder,
  configurable: true,
  writable: true,
});

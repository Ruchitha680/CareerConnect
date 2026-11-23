declare const __API_BASE_URL__: string;
declare const __JAVA_BASE_URL__: string;

export const API_BASE_URL =
  typeof __API_BASE_URL__ === "undefined" ? "http://localhost:4000" : __API_BASE_URL__;

export const JAVA_BASE_URL =
  typeof __JAVA_BASE_URL__ === "undefined" ? "http://localhost:8081" : __JAVA_BASE_URL__;

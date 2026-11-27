import { JamlConfigLoader, type JamlConfig } from "motely-wasm";

export function fromJaml(content: string): JamlConfig {
  return JamlConfigLoader.fromJaml(content);
}

export type { JamlConfig };

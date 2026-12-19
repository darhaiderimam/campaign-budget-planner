export class EngineError extends Error {
  readonly errors: string[];

  constructor(message: string, errors: string[] = [message]) {
    super(message);
    this.name = "EngineError";
    this.errors = errors;
  }
}

export function fail(message: string): never {
  throw new EngineError(message);
}

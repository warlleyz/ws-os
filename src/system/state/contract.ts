export type StateLifetime = "session" | "persistent";

export interface StoredValue<T> {
  schemaVersion: number;
  revision: string;
  value: T;
}

export interface StateCodec<T> {
  schemaVersion: number;
  parse(value: unknown): T;
  migrate(previousVersion: number, value: unknown): T;
}

export interface StateSource<T> {
  lifetime: StateLifetime;
  read(): Promise<StoredValue<T> | null>;
  save(value: T, expectedRevision: string | null): Promise<StoredValue<T>>;
}

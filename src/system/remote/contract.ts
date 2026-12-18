export type RemoteResult<T> =
  | { status: "ready"; value: T; updatedAt: number }
  | {
      status: "unavailable" | "unauthorized" | "not-found";
      staleValue?: T;
    };

export interface RemoteQuery<Key, Value> {
  read(key: Key, refresh?: boolean): Promise<RemoteResult<Value>>;
  invalidate(key: Key): void;
}

export interface RemoteMutation<Input, Output> {
  execute(input: Input): Promise<RemoteResult<Output>>;
}

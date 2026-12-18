export type Actor =
  { kind: "visitor" } | { kind: "administrator"; subjectId: string };

export interface ResourceReference {
  kind: string;
  id: string;
}

export interface AccessRequest {
  actor: Actor;
  operation: string;
  resource: ResourceReference;
}

export interface AuthorizationService {
  assertAllowed(request: AccessRequest): Promise<void>;
}

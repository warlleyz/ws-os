export interface NavigationTarget {
  moduleId: string;
  resourceId?: string;
}

export interface NavigationService {
  open(target: NavigationTarget): void | Promise<void>;
}

export interface NotificationMessage {
  sourceId: string;
  text: string;
}

export interface NotificationService {
  publish(message: NotificationMessage): void;
}

export interface EventService {
  subscribe(topic: string, listener: () => void): () => void;
}

export interface ModuleServices {
  navigation: NavigationService;
  notifications: NotificationService;
  events: EventService;
}

export enum Role {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
}

export enum MessageType {
  TEXT = 'text',
  SYSTEM = 'system',
  IMAGE = 'image',
}

export interface UserProfile {
  id: string;
  displayName: string;
  status?: string;
  avatarUrl?: string;
  isOnline: boolean;
  lastSeen: any;
  role: Role;
  nameColor?: string;
  fontColor?: string;
  bgColor?: string;
  statusColor?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  roomId: string;
  text: string;
  type: MessageType;
  createdAt: any;
  sender?: UserProfile;
}

export interface PrivateMessage {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: any;
  read: boolean;
  sender?: UserProfile;
}

export interface WallPost {
  id: string;
  authorId: string;
  content: string;
  imageUrl?: string;
  likes: number;
  createdAt: any;
  author?: UserProfile;
}

export interface Room {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export enum Tab {
  CHAT = 'chat',
  PRIVATE = 'private',
  ROOMS = 'rooms',
  WALL = 'wall',
  SETTINGS = 'settings',
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

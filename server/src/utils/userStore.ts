import { persistentStore, StoredUser } from "./persistentStore";

export type InMemoryUser = StoredUser;

export const inMemoryUsers = new Map<string, InMemoryUser>();

// Initialize memory store from disk on startup
try {
  const existingUsers = persistentStore.getUsers();
  for (const u of existingUsers) {
    inMemoryUsers.set(u._id, u);
  }
} catch (err) {
  console.error("[userStore] Error loading users from disk:", err);
}

export const findInMemoryUserByEmail = (email: string): InMemoryUser | undefined => {
  if (!email) return undefined;
  const normalized = email.toLowerCase().trim();
  for (const user of inMemoryUsers.values()) {
    if (user.email.toLowerCase().trim() === normalized) {
      return user;
    }
  }
  // Disk fallback
  const fromDisk = persistentStore.getUserByEmail(email);
  if (fromDisk) {
    inMemoryUsers.set(fromDisk._id, fromDisk);
    return fromDisk;
  }
  return undefined;
};

export const findInMemoryUserById = (id: string): InMemoryUser | undefined => {
  if (!id) return undefined;
  const fromMem = inMemoryUsers.get(id);
  if (fromMem) return fromMem;

  // Disk fallback
  const fromDisk = persistentStore.getUserById(id);
  if (fromDisk) {
    inMemoryUsers.set(fromDisk._id, fromDisk);
    return fromDisk;
  }
  return undefined;
};

export const saveInMemoryUser = (user: InMemoryUser): InMemoryUser => {
  inMemoryUsers.set(user._id, user);
  try {
    persistentStore.saveUser(user);
  } catch (err) {
    console.error("[userStore] Error saving user to disk:", err);
  }
  return user;
};


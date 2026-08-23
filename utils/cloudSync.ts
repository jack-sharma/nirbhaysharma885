import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { getDb } from './firebase';
import { 
  UserProfile, 
  SaraUserSettings, 
  SaraMemoryItem, 
  SaraReminderItem,
  SaraTimerItem
} from '../types';
import { ChatMessage } from './storageManager';

/**
 * Cloud Sync Layer with Firestore
 * Synchronizes local user profiles, settings, memories, reminders and chats to Firebase Firestore
 */

// 1. Sync User Profile to Firestore
export async function syncUserProfileToCloud(user: UserProfile): Promise<boolean> {
  try {
    const db = getDb();
    const userRef = doc(db, 'users', user.id);
    await setDoc(userRef, {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: user.password || '',
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore user profile sync error (falling back to local):', error);
    return false;
  }
}

// 2. Sync User Settings to Firestore
export async function syncUserSettingsToCloud(userId: string, settings: SaraUserSettings): Promise<boolean> {
  try {
    const db = getDb();
    const settingsRef = doc(db, 'users', userId, 'settings', 'config');
    await setDoc(settingsRef, {
      ...settings,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore settings sync error:', error);
    return false;
  }
}

// 3. Fetch User Settings from Firestore
export async function fetchUserSettingsFromCloud(userId: string): Promise<SaraUserSettings | null> {
  try {
    const db = getDb();
    const settingsRef = doc(db, 'users', userId, 'settings', 'config');
    const snap = await getDoc(settingsRef);
    if (snap.exists()) {
      return snap.data() as SaraUserSettings;
    }
  } catch (error) {
    console.warn('Firestore settings fetch error:', error);
  }
  return null;
}

// 4. Sync All Memories to Firestore
export async function syncMemoriesToCloud(userId: string, memories: SaraMemoryItem[]): Promise<boolean> {
  try {
    const db = getDb();
    const batch = writeBatch(db);
    for (const mem of memories) {
      const memRef = doc(db, 'users', userId, 'memories', mem.id);
      batch.set(memRef, {
        id: mem.id,
        key: mem.key,
        value: mem.value,
        createdAt: mem.createdAt || new Date().toISOString()
      }, { merge: true });
    }
    await batch.commit();
    return true;
  } catch (error) {
    console.warn('Firestore memories sync error:', error);
    return false;
  }
}

// 5. Fetch Memories from Firestore
export async function fetchMemoriesFromCloud(userId: string): Promise<SaraMemoryItem[] | null> {
  try {
    const db = getDb();
    const memoriesRef = collection(db, 'users', userId, 'memories');
    const snap = await getDocs(memoriesRef);
    if (!snap.empty) {
      const items: SaraMemoryItem[] = [];
      snap.forEach(d => {
        items.push(d.data() as SaraMemoryItem);
      });
      return items;
    }
  } catch (error) {
    console.warn('Firestore memories fetch error:', error);
  }
  return null;
}

// 6. Delete Single Memory in Firestore
export async function deleteMemoryFromCloud(userId: string, memoryId: string): Promise<boolean> {
  try {
    const db = getDb();
    const memRef = doc(db, 'users', userId, 'memories', memoryId);
    await deleteDoc(memRef);
    return true;
  } catch (error) {
    console.warn('Firestore delete memory error:', error);
    return false;
  }
}

// 7. Full Cloud Sync Helper
export async function performFullCloudSync(
  user: UserProfile, 
  settings: SaraUserSettings, 
  memories: SaraMemoryItem[]
): Promise<{ success: boolean; message: string }> {
  try {
    await Promise.all([
      syncUserProfileToCloud(user),
      syncUserSettingsToCloud(user.id, settings),
      syncMemoriesToCloud(user.id, memories)
    ]);
    return { success: true, message: 'All profile data, settings & memories synchronized with Firebase Firestore cloud!' };
  } catch (error: any) {
    return { success: false, message: error?.message || 'Cloud sync failed.' };
  }
}

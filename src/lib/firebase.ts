import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  deleteDoc,
  updateDoc,
  onSnapshot,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore with Database ID as required by AI Studio Firebase Skill
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Initialize Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Test connection on boot as mandated by the skill
async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore connection check: offline or initializing.');
    }
  }
}
testFirestoreConnection();

// Structured Error Handler conforming to the Firebase Skill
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
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// User Profile Data Types
export interface UserProfileData {
  userId: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  phoneNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingData {
  bookingId: string;
  userId: string;
  userEmail: string;
  userName: string;
  service: string;
  date: string;
  timeSlot: string;
  notes?: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

// Sync or create user profile in Firestore
export async function syncUserProfile(user: FirebaseUser): Promise<UserProfileData> {
  const userRef = doc(db, 'users', user.uid);
  try {
    const docSnap = await getDoc(userRef);
    const now = new Date().toISOString();

    if (docSnap.exists()) {
      const existing = docSnap.data() as UserProfileData;
      const updated: UserProfileData = {
        ...existing,
        displayName: user.displayName || existing.displayName || 'User',
        photoURL: user.photoURL || existing.photoURL || '',
        updatedAt: now,
      };
      await updateDoc(userRef, {
        displayName: updated.displayName,
        photoURL: updated.photoURL,
        updatedAt: now,
      });
      return updated;
    } else {
      const profile: UserProfileData = {
        userId: user.uid,
        email: user.email || '',
        displayName: user.displayName || user.email?.split('@')[0] || 'User',
        photoURL: user.photoURL || '',
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(userRef, profile);
      return profile;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
  }
}

// Create a new appointment booking
export async function createBooking(
  bookingInput: Omit<BookingData, 'bookingId' | 'userId' | 'userEmail' | 'createdAt' | 'updatedAt'>
): Promise<BookingData> {
  if (!auth.currentUser) {
    throw new Error('You must be signed in to book an appointment.');
  }

  const bookingId = `book_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  const newBooking: BookingData = {
    bookingId,
    userId: auth.currentUser.uid,
    userEmail: auth.currentUser.email || '',
    userName: auth.currentUser.displayName || bookingInput.userName || 'Valued Client',
    service: bookingInput.service,
    date: bookingInput.date,
    timeSlot: bookingInput.timeSlot,
    notes: bookingInput.notes || '',
    status: bookingInput.status || 'confirmed',
    createdAt: now,
    updatedAt: now,
  };

  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await setDoc(bookingRef, newBooking);
    return newBooking;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `bookings/${bookingId}`);
  }
}

// Subscribe to user bookings in real-time
export function subscribeToUserBookings(
  userId: string,
  onUpdate: (bookings: BookingData[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(
    collection(db, 'bookings'),
    where('userId', '==', userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const bookings: BookingData[] = [];
      snapshot.forEach((doc) => {
        bookings.push(doc.data() as BookingData);
      });
      // Sort in memory by date/time
      bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(bookings);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'bookings');
      } catch (e: any) {
        if (onError) onError(e);
      }
    }
  );
}

// Cancel a booking
export async function cancelBooking(bookingId: string): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('You must be signed in to cancel a booking.');
  }

  const bookingRef = doc(db, 'bookings', bookingId);
  try {
    await updateDoc(bookingRef, {
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`);
  }
}

// Delete a booking
export async function deleteBooking(bookingId: string): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('You must be signed in to delete a booking.');
  }

  const bookingRef = doc(db, 'bookings', bookingId);
  try {
    await deleteDoc(bookingRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `bookings/${bookingId}`);
  }
}

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA7zXhlcjel6Lvaq0yDG69rS6XF3l_Wm0E",
  authDomain: "mindrent-eca52.firebaseapp.com",
  projectId: "mindrent-eca52",
  storageBucket: "mindrent-eca52.firebasestorage.app",
  messagingSenderId: "174405214847",
  appId: "1:174405214847:web:bf93f5b8b0dc156446954a",
  measurementId: "G-QJ341W350C"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  try {
    googleProvider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, googleProvider);
    const u = result.user;
    return {
      name:  u.displayName || u.email.split('@')[0],
      email: u.email,
      photo: u.photoURL,
      uid:   u.uid,
    };
  } catch(e) {
    console.error('Google sign-in error:', e.code, e.message);
    if (e.code === 'auth/popup-blocked') throw new Error('Popup was blocked. Please allow popups for this site.');
    if (e.code === 'auth/popup-closed-by-user') throw new Error('Sign-in cancelled.');
    if (e.code === 'auth/unauthorized-domain') throw new Error('Domain not authorized. Please contact support.');
    throw new Error('Google sign-in failed. Please try again.');
  }
}

// BUG FIX: Create real Firebase Auth user → get real uid → save with real uid
// This fixes the Firebase Security Rules uid mismatch
export async function createEmailUser(email, password) {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    return result.user.uid; // real Firebase UID
  } catch(e) {
    // If user already exists, sign them in
    if (e.code === 'auth/email-already-in-use') {
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        return result.user.uid;
      } catch(e2) {
        console.error('Sign in error:', e2);
        return null;
      }
    }
    console.error('Create user error:', e);
    return null;
  }
}

export async function firebaseSignOut() {
  await signOut(auth);
}

export { auth };

export const db = getFirestore(app);

// Save user to Firestore — always use real Firebase uid as document ID
export async function saveUserToDB(uid, data) {
  try {
    const ref = doc(db, 'users', uid);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...data,
        uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: data.role === 'expert' ? 'pending' : 'active',
      });
      return true; // NEW user
    } else {
      await setDoc(ref, { lastLogin: serverTimestamp() }, { merge: true });
      return false; // returning user
    }
  } catch(e) {
    console.error('Firestore save error:', e);
    return false;
  }
}

export async function getUserFromDB(uid) {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
  } catch(e) {
    console.error('Firestore get error:', e);
    return null;
  }
}

// ─── BOOKINGS ────────────────────────────────────────────────────────────────
import { collection, addDoc, query, where, orderBy, getDocs, updateDoc } from 'firebase/firestore';

export async function createBooking(bookingData) {
  try {
    const ref = await addDoc(collection(db, 'bookings'), {
      ...bookingData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      status: 'confirmed',
    });
    return ref.id;
  } catch(e) {
    console.error('createBooking error:', e);
    return null;
  }
}

export async function getCustomerBookings(customerUid) {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('customerUid', '==', customerUid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch(e) {
    console.error('getCustomerBookings error:', e);
    return [];
  }
}

export async function getExpertBookings(expertUid) {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('expertId', '==', expertUid),   // field saved by createBooking is expertId
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch(e) {
    console.error('getExpertBookings error:', e);
    return [];
  }
}

export async function updateBookingStatus(bookingId, status) {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch(e) {
    console.error('updateBookingStatus error:', e);
    return false;
  }
}

// ─── PASSWORD RESET ───────────────────────────────────────────────────────────
import { sendPasswordResetEmail } from 'firebase/auth';

export async function sendPasswordReset(email) {
  try {
    await sendPasswordResetEmail(auth, email);
    return true;
  } catch(e) {
    console.error('Password reset error:', e);
    return false;
  }
}

// ─── REVIEWS ─────────────────────────────────────────────────────────────────
export async function submitReview(reviewData) {
  try {
    const ref = await addDoc(collection(db, 'reviews'), {
      ...reviewData,
      createdAt: serverTimestamp(),
    });
    // Update expert's rating average
    const allReviews = await getDocs(query(collection(db, 'reviews'), where('expertId', '==', reviewData.expertId)));
    const ratings = allReviews.docs.map(d => d.data().rating);
    const avg = (ratings.reduce((a,b)=>a+b,0)/ratings.length).toFixed(1);
    await updateDoc(doc(db,'users',reviewData.expertId), { rating: parseFloat(avg), reviewCount: ratings.length, updatedAt: serverTimestamp() });
    return ref.id;
  } catch(e) {
    console.error('submitReview error:', e);
    return null;
  }
}

export async function getExpertReviews(expertId) {
  try {
    const q = query(collection(db,'reviews'), where('expertId','==',expertId), orderBy('createdAt','desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d=>({id:d.id,...d.data()}));
  } catch(e) {
    console.error('getExpertReviews error:', e);
    return [];
  }
}

// ─── REAL EXPERTS FROM FIRESTORE ─────────────────────────────────────────────
export async function getApprovedExperts() {
  try {
    const q = query(collection(db,'users'), where('role','==','expert'), where('status','==','active'));
    const snap = await getDocs(q);
    return snap.docs.map(d=>({id:d.id,...d.data()}));
  } catch(e) {
    console.error('getApprovedExperts error:', e);
    return [];
  }
}

export async function getExpertById(uid) {
  try {
    const snap = await getDoc(doc(db,'users',uid));
    return snap.exists() ? {id:snap.id,...snap.data()} : null;
  } catch(e) {
    console.error('getExpertById error:', e);
    return null;
  }
}

// ─── GHOST PROGRESS ──────────────────────────────────────────────────────────
export async function updateGhostProgress(expertUid) {
  try {
    const snap = await getDoc(doc(db,'users',expertUid));
    if (!snap.exists()) return;
    const current = snap.data().ghostSessions || 0;
    const updated = current + 1;
    const ghostUnlocked = updated >= 375;
    await updateDoc(doc(db,'users',expertUid), {
      ghostSessions: updated,
      ghostUnlocked,
      updatedAt: serverTimestamp(),
    });
    return updated;
  } catch(e) {
    console.error('updateGhostProgress error:', e);
  }
}

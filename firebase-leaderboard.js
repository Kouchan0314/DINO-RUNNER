// Loaded only when a configured online leaderboard is opened.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously }
    from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";
import { getFirestore, collection, doc, query, orderBy, limit, getDocs, runTransaction }
    from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore-lite.js";

function playerId(uid) {
    return "DINO-" + uid.slice(0, 8).toUpperCase();
}

export function createLeaderboard({ projectId, appId, apiKey }) {
    const app = initializeApp({ projectId, appId, apiKey }, "dino-runner");
    const db = getFirestore(app);
    let auth;
    const scores = (mode, difficulty) => collection(db, "dinoBoards", mode + "_" + difficulty, "scores");
    return {
        async list(mode, difficulty) {
            const top = query(scores(mode, difficulty), orderBy("score", "desc"), limit(10));
            const snapshot = await getDocs(top);
            return snapshot.docs.map(row => ({ player: playerId(row.id), score: row.data().score }));
        },

        async submit(mode, difficulty, score) {
            // Browsing scores alone never creates an account.
            auth ??= initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
            await auth.authStateReady();
            const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
            const ref = doc(scores(mode, difficulty), user.uid);
            const improved = await runTransaction(db, async transaction => {
                const existing = await transaction.get(ref);
                if (existing.exists() && existing.data().score >= score) return false;
                transaction.set(ref, { score });
                return true;
            });
            return { player: playerId(user.uid), improved };
        }
    };
}

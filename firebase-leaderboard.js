// Loaded when opening online rankings or publishing a player name.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously }
    from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";
import { getFirestore, collection, doc, query, orderBy, limit, getDocs, getDoc, setDoc, deleteDoc, runTransaction }
    from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore-lite.js";

function playerId(uid) {
    return "DINO-" + uid.slice(0, 8).toUpperCase();
}

export function createLeaderboard({ projectId, appId, apiKey }) {
    const app = initializeApp({ projectId, appId, apiKey }, "dino-runner");
    const db = getFirestore(app);
    let auth;
    let signingIn;
    async function currentPlayer() {
        auth ??= initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
        await auth.authStateReady();
        if (auth.currentUser) return auth.currentUser;
        signingIn ??= signInAnonymously(auth).finally(() => { signingIn = undefined; });
        return (await signingIn).user;
    }

    const profile = uid => doc(db, "dinoProfiles", uid);
    const scores = (mode, difficulty) => collection(db, "dinoBoards", mode + "_" + difficulty, "scores");
    return {
        async list(mode, difficulty) {
            const top = query(scores(mode, difficulty), orderBy("score", "desc"), limit(10));
            const snapshot = await getDocs(top);
            // Scores stay visible before the new rules are published and on profile read errors.
            return Promise.all(snapshot.docs.map(async row => {
                let player = playerId(row.id);
                try {
                    const name = (await getDoc(profile(row.id))).data()?.name;
                    if (typeof name === "string" && name) player = name;
                } catch {
                    // Old rules permit score queries only. Use the same anonymous label as before.
                }
                return { player, score: row.data().score };
            }));
        },

        async saveName(name) {
            const user = await currentPlayer();
            if (name) await setDoc(profile(user.uid), { name });
            else await deleteDoc(profile(user.uid));
        },

        async submit(mode, difficulty, score) {
            const user = await currentPlayer();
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

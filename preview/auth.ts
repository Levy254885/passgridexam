const user = { uid: "demo", email: "demo@student.example", getIdTokenResult: async () => ({ claims: { admin: true } }) };
const auth = { currentUser: user };
export const getAuth = () => auth;
export const onAuthStateChanged = (_a: any, cb: any) => { setTimeout(() => cb(user), 0); return () => {}; };
export const signOut = async () => {}; export const createUserWithEmailAndPassword = async () => {}; export const signInWithEmailAndPassword = async () => {}; export const sendPasswordResetEmail = async () => {};
export const sendEmailVerification = async () => {};

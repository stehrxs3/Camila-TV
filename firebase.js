
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getAnalytics } from "firebase/analytics";


const firebaseConfig = {
  apiKey: "AIzaSyAN9_GKVO_dOnh11QLvOkpektMYcIhEZHo",
  authDomain: "camilatv-e6782.firebaseapp.com",
  databaseURL: "https://camilatv-e6782-default-rtdb.firebaseio.com", 
  projectId: "camilatv-e6782",
  storageBucket: "camilatv-e6782.firebasestorage.app",
  messagingSenderId: "909118652874",
  appId: "1:909118652874:web:27b569af78c796b9e58f33",
  measurementId: "G-HW0HS9T0KV"
};

import { auth, db } from './firebase.js';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from 'firebase/auth';
import { 
  ref, 
  set, 
  get, 
  update 
} from 'firebase/database';

async function realizarCadastro(email, senha, nickname) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
    const user = userCredential.user;
    const device = navigator.userAgent;
    const dataAtual = new Date().toISOString();

    await set(ref(db, 'users/' + user.uid), {
      uid: user.uid,
      email: email,
      nickname: nickname,
      device: device,
      lastAccess: dataAtual,
      createdAt: dataAtual,
      history: [
        {
          action: "cadastro",
          timestamp: dataAtual,
          device: device
        }
      ]
    });

    alert("Cadastro realizado com sucesso!");
  } catch (error) {
    console.error("Erro no cadastro:", error);
    alert("Erro ao cadastrar: " + error.message);
  }
}

async function realizarLogin(email, senha) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, senha);
    const user = userCredential.user;
    const device = navigator.userAgent;
    const dataAtual = new Date().toISOString();
    const userRef = ref(db, 'users/' + user.uid);
    const snapshot = await get(userRef);
    
    if (snapshot.exists()) {
      const userData = snapshot.val();
      const historicoAtual = userData.history || [];
 
      historicoAtual.push({
        action: "login",
        timestamp: dataAtual,
        device: device
      });

      await update(userRef, {
        lastAccess: dataAtual,
        device: device,
        history: historicoAtual
      });
    }

    alert("Login efetuado com sucesso!");
  } catch (error) {
    console.error("Erro no login:", error);
    alert("Erro ao logar: " + error.message);
  }
}

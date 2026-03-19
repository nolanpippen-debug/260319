"use client"

import { initializeApp } from "firebase/app"
import { getApp, getApps } from "firebase/app"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyD78ITgjxkb7pdPQnRJ6baNAa4RPj5a6Gc",
  authDomain: "project-7008018509666726462.firebaseapp.com",
  projectId: "project-7008018509666726462",
  storageBucket: "project-7008018509666726462.firebasestorage.app",
  messagingSenderId: "687906628940",
  appId: "1:687906628940:web:1f263b0aac3b7e2ae5dbe9",
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const db = getFirestore(app)

import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { signOut } from "firebase/auth";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../src/firebase";

import {
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";



export default function Dashboard() {
    const [teacherName, setTeacherName] = useState("");
    const [classCount, setClassCount] = useState(0);
const [studentCount, setStudentCount] = useState(0);
const fetchDashboardStats = async () => {
  try {
    const classQuery = query(
      collection(db, "classes"),
      where(
        "teacherId",
        "==",
        auth.currentUser?.uid
      )
    );

    const classSnapshot =
      await getDocs(classQuery);

    setClassCount(
      classSnapshot.docs.length
    );

    const studentQuery = query(
      collection(db, "students"),
      where(
        "teacherId",
        "==",
        auth.currentUser?.uid
      )
    );

    const studentSnapshot =
      await getDocs(studentQuery);

    setStudentCount(
      studentSnapshot.docs.length
    );
  } catch (error) {
    console.log(error);
  }
};
    const handleLogout = async () => {
        try {
            await signOut(auth);
            router.replace("/login");
        } catch (error: any) {
            alert(error.message);
        }
    };
    const fetchTeacherData = async () => {
        try {
            const uid = auth.currentUser?.uid;

            if (!uid) return;

            const docRef = doc(db, "users", uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                setTeacherName(docSnap.data().fullName);
            }
        } catch (error) {
            console.log(error);
        }
    };
    useEffect(() => {
        fetchTeacherData();
        fetchDashboardStats();
    }, []);
    return (
        <View style={styles.container}>

            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Welcome {teacherName || "Teacher"}</Text>
                    
                </View>

                <TouchableOpacity onPress={handleLogout}>
                    <Text style={styles.logoutLink}>Logout</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Classes</Text>
                <Text style={styles.cardValue}>{classCount}</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Students</Text>
                <Text style={styles.cardValue}>{studentCount}</Text>
            </View>

            <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push("/classes")}
            >
                <Text style={styles.primaryButtonText}>
                    Manage Classes
                </Text>
            </TouchableOpacity>

        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 30,
    },

    greeting: {
        fontSize: 28,
        fontWeight: "700",
        color: "#0F172A",
    },

    name: {
        fontSize: 16,
        color: "#64748B",
        marginTop: 4,
    },

    logoutLink: {
        color: "#EF4444",
        fontWeight: "600",
        fontSize: 16,
    },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        width: "100%",
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    cardTitle: {
        fontSize: 16,
        color: "#64748B",
    },

    cardValue: {
        fontSize: 30,
        fontWeight: "700",
        color: "#0F172A",
        marginTop: 5,
    },

    primaryButton: {
        backgroundColor: "#2563EB",
        padding: 16,
        width: "100%",
        borderRadius: 12,
        alignItems: "center",
        marginTop: 15,
    },

    primaryButtonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },


    email: {
        fontSize: 14,
        color: "#64748B",
        marginBottom: 25,
    },



    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        padding: 24,
        paddingTop: 50
    },

    title: {
        fontSize: 32,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 10,
    },

    subtitle: {
        fontSize: 16,
        color: "#64748B",
        marginBottom: 30,
    },

    logoutButton: {
        backgroundColor: "#EF4444",
        paddingHorizontal: 30,
        paddingVertical: 14,
        borderRadius: 12,
    },

    logoutText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },
});
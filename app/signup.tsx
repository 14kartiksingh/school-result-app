import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

import { auth, db } from "../src/firebase";
export default function SignupScreen() {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const handleSignup = async () => {
        try {
            if (password !== confirmPassword) {
                alert("Passwords do not match");
                return;
            }

            const userCredential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            const user = userCredential.user;

            await setDoc(doc(db, "users", user.uid), {
                fullName,
                email,
                createdAt: new Date(),
            });

            alert("Account created successfully");

            router.replace("/dashboard");
        } catch (error: any) {
            alert(error.message);
        }
    };
    return (
        <View style={styles.container}>
            <Text style={styles.icon}>📚</Text>

            <Text style={styles.title}>Create Account</Text>

            <TextInput
                placeholder="Full Name"
                placeholderTextColor="#94A3B8"
                value={fullName}
                onChangeText={setFullName}
                style={styles.input}
            />
            <TextInput
  placeholder="Email"
  placeholderTextColor="#94A3B8"
  style={styles.input}
  keyboardType="email-address"
  value={email}
  onChangeText={setEmail}
/>


            <TextInput
  placeholder="Password"
  placeholderTextColor="#94A3B8"
  style={styles.input}
  secureTextEntry
  value={password}
  onChangeText={setPassword}
/>

            <TextInput
  placeholder="Confirm Password"
  placeholderTextColor="#94A3B8"
  style={styles.input}
  secureTextEntry
  value={confirmPassword}
  onChangeText={setConfirmPassword}
/>

            <TouchableOpacity
  style={styles.button}
  onPress={handleSignup}
>
  <Text style={styles.buttonText}>Create Account</Text>
</TouchableOpacity>
            <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.link}>
                    Already have an account? Login
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    link: {
        textAlign: "center",
        marginTop: 20,
        color: "#2563EB",
        fontWeight: "600",
    },
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        justifyContent: "center",
        padding: 24,
    },

    icon: {
        fontSize: 48,
        textAlign: "center",
        marginBottom: 10,
    },

    title: {
        fontSize: 30,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 40,
        color: "#0F172A",
    },

    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        color: "#0F172A",
    },

    button: {
        backgroundColor: "#2563EB",
        padding: 16,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 10,
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },
});
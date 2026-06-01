import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";

import { auth } from "../src/firebase";
export default function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const handleLogin = async () => {
        try {
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            router.replace("/dashboard");
        } catch (error: any) {
            alert(error.message);
        }
    };
    return (
        <View style={styles.container}>
            <Text style={styles.icon}>📚</Text>
            <Text style={styles.title}>School Result Manager</Text>

            <TextInput
                placeholder="Email"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
            />

            <TextInput
                placeholder="Password"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            <TouchableOpacity
                style={styles.button}
                onPress={handleLogin}
            >
                <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push("/signup")}>
                <Text style={styles.link}>
                    Create Account
                </Text>
            </TouchableOpacity>
        </View>
    );
}
const styles = StyleSheet.create({
    icon: {
        fontSize: 48,
        textAlign: "center",
        marginBottom: 10,
    },
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        justifyContent: "center",
        padding: 24,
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

    link: {
        textAlign: "center",
        marginTop: 20,
        color: "#2563EB",
        fontWeight: "600",
    },
});
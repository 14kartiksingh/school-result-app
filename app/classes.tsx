import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useState } from "react";
import { TextInput, Alert } from "react-native";
import { addDoc, collection } from "firebase/firestore";
import { useEffect } from "react";
import { FlatList } from "react-native";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import {
    query,
    where,
    getDocs,
} from "firebase/firestore";
import { auth, db } from "../src/firebase";
export default function ClassesScreen() {
    const [className, setClassName] = useState("");
    const [classes, setClasses] = useState<any[]>([]);
    const fetchClasses = async () => {
        const q = query(
            collection(db, "classes"),
            where("teacherId", "==", auth.currentUser?.uid)
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));

        setClasses(data);
    };
    useEffect(() => {
        fetchClasses();
    }, []);
    const handleAddClass = async () => {
        try {
            if (!className.trim()) {
                Alert.alert("Error", "Enter class name");
                return;
            }

            await addDoc(collection(db, "classes"), {
                className,
                teacherId: auth.currentUser?.uid,
                createdAt: new Date(),
            });
            await fetchClasses();
            Alert.alert("Success", "Class added");
            
            setClassName("");
        } catch (error: any) {
            Alert.alert("Error", error.message);
        }
    };
    return (

        <View style={styles.container}>
            <TouchableOpacity
                onPress={() => router.back()}
                style={{ marginBottom: 15 }}
            >
                <Text
                    style={{
                        color: "#2563EB",
                        fontSize: 16,
                        fontWeight: "600",
                    }}
                >
                    ← Back to Dashboard
                </Text>
            </TouchableOpacity>
            <Text style={styles.title}>Classes</Text>
            <TextInput
                placeholder="Class Name (e.g. 5A, 10-B)"
                value={className}
                onChangeText={setClassName}
                style={{
                    backgroundColor: "#FFFFFF",
                    borderWidth: 1,
                    borderColor: "#E2E8F0",
                    borderRadius: 12,
                    padding: 15,
                    marginBottom: 15,
                }}
            />
            <TouchableOpacity
                style={styles.button}
                onPress={handleAddClass}
            >
                <Text style={styles.buttonText}>+ Add Class</Text>
            </TouchableOpacity>
            <FlatList
                data={classes}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
  <TouchableOpacity
    onPress={() =>
      router.push({
        pathname: "/class-details",
        params: {
          classId: item.id,
          className: item.className,
        },
      })
    }
    style={{
      backgroundColor: "#FFFFFF",
      padding: 16,
      borderRadius: 12,
      marginTop: 12,
      borderWidth: 1,
      borderColor: "#E2E8F0",
    }}
  >
    <Text
      style={{
        fontSize: 18,
        fontWeight: "600",
        color: "#0F172A",
      }}
    >
      {item.className}
    </Text>
  </TouchableOpacity>
)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        padding: 24,
        paddingTop: 50
    },

    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 20,
    },

    button: {
        backgroundColor: "#2563EB",
        padding: 16,
        borderRadius: 12,
        alignItems: "center",
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },
});
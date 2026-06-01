import { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    Alert,
} from "react-native";

import { useLocalSearchParams, router } from "expo-router";

import {
    addDoc,
    collection,
    query,
    where,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
} from "firebase/firestore";

import { auth, db } from "../src/firebase";
export default function SubjectsScreen() {
    const { classId, className } = useLocalSearchParams();
    const [subjectName, setSubjectName] = useState("");
    const [maxMarks, setMaxMarks] = useState("");
    const [subjects, setSubjects] = useState<any[]>([]);
    const [editingId, setEditingId] =
        useState("");
    const fetchSubjects = async () => {
        const q = query(
            collection(db, "subjects"),
            where("classId", "==", classId)
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));

        setSubjects(data);
    };

    useEffect(() => {
        fetchSubjects();
    }, []);
    const handleAddSubject = async () => {
        if (editingId) {
            await updateDoc(
                doc(
                    db,
                    "subjects",
                    editingId
                ),
                {
                    subjectName,
                    maxMarks:
                        Number(maxMarks),
                }
            );

            setEditingId("");
            setSubjectName("");
            setMaxMarks("");

            await fetchSubjects();
            Alert.alert(
                "Success",
                "Subject Updated"
            );
            return;
        }
        try {
            if (!subjectName.trim()) {
                Alert.alert("Error", "Enter subject name");
                return;
            }

            if (!maxMarks.trim()) {
                Alert.alert("Error", "Enter max marks");
                return;
            }

            await addDoc(collection(db, "subjects"), {
                classId,
                teacherId: auth.currentUser?.uid,
                subjectName,
                maxMarks: Number(maxMarks),
                createdAt: new Date(),
            });

            setSubjectName("");
            setMaxMarks("");

            await fetchSubjects();

            Alert.alert("Success", "Subject added");
        } catch (error: any) {
            Alert.alert("Error", error.message);
        }
    };
    const handleDeleteSubject = (
        subjectId: string
    ) => {
        Alert.alert(
            "Delete Subject",
            "Are you sure?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await deleteDoc(
                            doc(
                                db,
                                "subjects",
                                subjectId
                            )
                        );

                        fetchSubjects();
                    },
                },
            ]
        );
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
                    ← Back
                </Text>
            </TouchableOpacity>
            <Text style={styles.title}>
                {className} - Subjects
            </Text>
            <TextInput
                placeholder="Subject Name"
                value={subjectName}
                onChangeText={setSubjectName}
                style={styles.input}
            />

            <TextInput
                placeholder="Max Marks"
                value={maxMarks}
                onChangeText={setMaxMarks}
                keyboardType="numeric"
                style={styles.input}
            />

            <TouchableOpacity
                style={[
                    styles.button,
                    {
                        backgroundColor: editingId
                            ? "#F59E0B"
                            : "#2563EB",
                    },
                ]}
                onPress={handleAddSubject}
            >
                <Text style={styles.buttonText}>
                    {editingId
                        ? "Update Subject"
                        : "+ Add Subject"}
                </Text>
            </TouchableOpacity>
            {editingId ? (
                <TouchableOpacity
                    style={{
                        backgroundColor: "#E2E8F0",
                        padding: 14,
                        borderRadius: 12,
                        alignItems: "center",
                        marginBottom: 20,
                    }}
                    onPress={() => {
                        setEditingId("");
                        setSubjectName("");
                        setMaxMarks("");
                    }}
                >
                    <Text
                        style={{
                            fontWeight: "600",
                        }}
                    >
                        Cancel Editing
                    </Text>
                </TouchableOpacity>
            ) : null}
            <FlatList
                data={subjects}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.subjectCard}>
                        <Text style={styles.subjectName}>
                            {item.subjectName}
                        </Text>

                        <Text style={styles.subjectMarks}>
                            Max Marks: {item.maxMarks}
                        </Text>

                        <View
                            style={{
                                flexDirection: "row",
                                marginTop: 12,
                                gap: 12,
                            }}
                        >
                            <TouchableOpacity
                                style={{
                                    flex: 1,
                                    backgroundColor: "#DBEAFE",
                                    padding: 10,
                                    borderRadius: 8,
                                    alignItems: "center",
                                }}
                                onPress={() => {
                                    setSubjectName(
                                        item.subjectName
                                    );

                                    setMaxMarks(
                                        item.maxMarks.toString()
                                    );

                                    setEditingId(item.id);
                                }}
                            >
                                <Text
                                    style={{
                                        color: "#2563EB",
                                        fontWeight: "600",
                                    }}
                                >
                                    ✏️ Edit
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={{
                                    flex: 1,
                                    backgroundColor: "#FEE2E2",
                                    padding: 10,
                                    borderRadius: 8,
                                    alignItems: "center",
                                }}
                                onPress={() =>
                                    handleDeleteSubject(item.id)
                                }
                            >
                                <Text
                                    style={{
                                        color: "#DC2626",
                                        fontWeight: "600",
                                    }}
                                >
                                    🗑️ Delete
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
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
        paddingTop: 60,
    },
    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 12,
        padding: 15,
        marginTop: 15,
    },

    button: {
        backgroundColor: "#2563EB",
        padding: 16,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 15,
        marginBottom: 20,
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "700",
    },

    subjectCard: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    subjectName: {
        fontSize: 16,
        fontWeight: "600",
    },

    subjectMarks: {
        fontSize: 16,
        fontWeight: "700",
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#0F172A",
    },

});
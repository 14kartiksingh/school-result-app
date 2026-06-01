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
import { deleteDoc, doc } from "firebase/firestore";
import { router, useLocalSearchParams } from "expo-router";
import {
    updateDoc,

} from "firebase/firestore";
import {
    addDoc,
    collection,
    query,
    where,
    getDocs,
} from "firebase/firestore";

import { auth, db } from "../src/firebase";

export default function StudentsScreen() {
    const { classId, className } = useLocalSearchParams();
    const [editingId, setEditingId] =
        useState("");
    const [studentName, setStudentName] = useState("");
    const [rollNumber, setRollNumber] = useState("");
    const [fatherName, setFatherName] = useState("");
    const [students, setStudents] = useState<any[]>([]);

    const fetchStudents = async () => {
        const q = query(
            collection(db, "students"),
            where("classId", "==", classId)
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));

        setStudents(data);
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const handleAddStudent = async () => {
        if (editingId) {
            await updateDoc(
                doc(db, "students", editingId),
                {
                    studentName,
                    rollNumber:
                        Number(rollNumber),
                    fatherName,
                }
            );

            setStudentName("");
            setRollNumber("");
            setFatherName("");
            setEditingId("");

            await fetchStudents();

            Alert.alert(
                "Success",
                "Student Updated"
            );

            return;
        }
        try {
            if (!studentName.trim()) {
                Alert.alert("Error", "Enter student name");
                return;
            }

            if (!rollNumber.trim()) {
                Alert.alert("Error", "Enter roll number");
                return;
            }

            if (!fatherName.trim()) {
                Alert.alert("Error", "Enter father name");
                return;
            }

            const duplicateQuery = query(
                collection(db, "students"),
                where("classId", "==", classId),
                where("rollNumber", "==", Number(rollNumber))
            );

            const duplicateSnapshot = await getDocs(duplicateQuery);

            if (!duplicateSnapshot.empty) {
                Alert.alert(
                    "Duplicate Roll Number",
                    "This roll number already exists in this class."
                );
                return;
            }

            await addDoc(collection(db, "students"), {
                classId,
                teacherId: auth.currentUser?.uid,
                studentName,
                rollNumber: Number(rollNumber),
                fatherName,
                createdAt: new Date(),
            });

            setStudentName("");
            setRollNumber("");
            setFatherName("");

            await fetchStudents();

            Alert.alert("Success", "Student added");
        } catch (error: any) {
            Alert.alert("Error", error.message);
        }
    };
    const handleDeleteStudent = (
  studentId: string
) => {
  Alert.alert(
    "Delete Student",
    "Are you sure you want to delete this student?",
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(
              doc(
                db,
                "students",
                studentId
              )
            );

            await fetchStudents();
          } catch (error) {
            console.log(error);
          }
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
                <Text style={styles.back}>← Back</Text>
            </TouchableOpacity>

            <Text style={styles.title}>
                {className} - Students
            </Text>


            <TextInput
                placeholder="Student Name"
                value={studentName}
                onChangeText={setStudentName}
                style={styles.input}
            />

            <TextInput
                placeholder="Roll Number"
                value={rollNumber}
                onChangeText={setRollNumber}
                keyboardType="numeric"
                style={styles.input}
            />

            <TextInput
                placeholder="Father Name"
                value={fatherName}
                onChangeText={setFatherName}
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
                onPress={handleAddStudent}
            >
                <Text style={styles.buttonText}>
                    {editingId
                        ? "Update Student"
                        : "+ Add Student"}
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
                        setStudentName("");
                        setRollNumber("");
                        setFatherName("");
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
                data={students}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.studentCard}>
                        <Text style={styles.studentName}>
                            {item.studentName}
                        </Text>

                        <Text>
                            Roll No: {item.rollNumber}
                        </Text>

                        <Text>
                            Father: {item.fatherName}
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
                                    setStudentName(
                                        item.studentName
                                    );

                                    setRollNumber(
                                        item.rollNumber.toString()
                                    );

                                    setFatherName(
                                        item.fatherName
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
                                    handleDeleteStudent(item.id)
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

    back: {
        color: "#2563EB",
        fontWeight: "600",
    },

    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#0F172A",
        marginTop: 15,
        marginBottom: 15,
    },

    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 12,
        padding: 15,
        marginBottom: 12,
    },

    button: {
        // backgroundColor: "#2563EB",
        padding: 16,
        borderRadius: 12,
        alignItems: "center",
        marginBottom: 20,
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "700",
    },

    studentCard: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    studentName: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 5,
    },
});
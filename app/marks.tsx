import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
} from "react-native";

import { Picker } from "@react-native-picker/picker";
import { router, useLocalSearchParams } from "expo-router";

import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
} from "firebase/firestore";

import { auth, db } from "../src/firebase";

export default function MarksScreen() {
  const { classId, className } = useLocalSearchParams();

  const [subjects, setSubjects] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [marksData, setMarksData] = useState<{
    [key: string]: string;
  }>({});

  const fetchSubjects = async () => {
    const q = query(
      collection(db, "subjects"),
      where("classId", "==", classId)
    );

    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setSubjects(data);

    if (data.length > 0) {
      setSelectedSubject(data[0].id);
    }
  };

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
    fetchSubjects();
    fetchStudents();
  }, []);

  const updateMarks = (
    studentId: string,
    value: string
  ) => {
    setMarksData((prev) => ({
      ...prev,
      [studentId]: value,
    }));
  };

  const fetchExistingMarks = async (
    subjectId: string
  ) => {
    const q = query(
      collection(db, "marks"),
      where("classId", "==", classId),
      where("subjectId", "==", subjectId)
    );

    const snapshot = await getDocs(q);

    const loadedMarks: {
      [key: string]: string;
    } = {};

    snapshot.docs.forEach((doc) => {
      const data = doc.data();

      loadedMarks[data.studentId] =
        data.marks.toString();
    });

    setMarksData(loadedMarks);
  };

  useEffect(() => {
    if (selectedSubject) {
      fetchExistingMarks(selectedSubject);
    }
  }, [selectedSubject]);

  const handleSaveMarks = async () => {
    try {
      if (!selectedSubject) {
        Alert.alert(
          "Error",
          "Select a subject"
        );
        return;
      }

      const selectedSubjectData =
        subjects.find(
          (subject) =>
            subject.id === selectedSubject
        );

      const maxMarks =
        selectedSubjectData?.maxMarks || 0;

      for (const student of students) {
        const enteredMarks = Number(
          marksData[student.id] || 0
        );

        if (enteredMarks > maxMarks) {
          Alert.alert(
            "Invalid Marks",
            `${student.studentName} cannot exceed ${maxMarks}`
          );
          return;
        }

        const existingQuery = query(
          collection(db, "marks"),
          where(
            "studentId",
            "==",
            student.id
          ),
          where(
            "subjectId",
            "==",
            selectedSubject
          )
        );

        const existingSnapshot =
          await getDocs(existingQuery);

        if (!existingSnapshot.empty) {
          const existingDoc =
            existingSnapshot.docs[0];

          await updateDoc(
            doc(
              db,
              "marks",
              existingDoc.id
            ),
            {
              marks: enteredMarks,
            }
          );
        } else {
          await addDoc(
            collection(db, "marks"),
            {
              classId,
              subjectId: selectedSubject,
              studentId: student.id,
              teacherId:
                auth.currentUser?.uid,
              marks: enteredMarks,
            }
          );
        }
      }

      Alert.alert(
        "Success",
        "Marks Saved Successfully"
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message
      );
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => router.back()}
      >
        <Text style={styles.back}>
          ← Back
        </Text>
      </TouchableOpacity>

      <Text style={styles.title}>
        {className} - Marks
      </Text>

      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedSubject}
          onValueChange={(value) =>
            setSelectedSubject(value)
          }
        >
          {subjects.map((subject) => (
            <Picker.Item
              key={subject.id}
              label={`${subject.subjectName} (${subject.maxMarks})`}
              value={subject.id}
            />
          ))}
        </Picker>
      </View>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.studentCard}>
            <Text style={styles.studentName}>
              {item.rollNumber}.{" "}
              {item.studentName}
            </Text>

            <TextInput
              placeholder="Marks"
              keyboardType="numeric"
              value={
                marksData[item.id] || ""
              }
              onChangeText={(value) =>
                updateMarks(
                  item.id,
                  value
                )
              }
              style={styles.input}
            />
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSaveMarks}
      >
        <Text style={styles.buttonText}>
          Save All Marks
        </Text>
      </TouchableOpacity>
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
    marginBottom: 15,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 15,
  },

  pickerContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  studentCard: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  studentName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    padding: 10,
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

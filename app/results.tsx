import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";

import {
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";

import { db } from "../src/firebase";

export default function ResultsScreen() {
  const { classId, className } = useLocalSearchParams();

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
        {className} - Results
      </Text>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.studentCard}
            onPress={() =>
              router.push({
                pathname: "/student-result",
                params: {
                  studentId: item.id,
                  classId,
                  className,
                },
              })
            }
          >
            <Text style={styles.studentName}>
              {item.studentName}
            </Text>

            <Text>
              Roll No: {item.rollNumber}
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
    marginBottom: 20,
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
  },
});
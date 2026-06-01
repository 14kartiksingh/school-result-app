// @ts-nocheck
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as IntentLauncher from "expo-intent-launcher";
import * as FileSystem from "expo-file-system";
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

export default function StudentResult() {
    const { studentId, classId } = useLocalSearchParams();

    const [student, setStudent] = useState(null);
    const [resultRows, setResultRows] = useState([]);

    const [totalObtained, setTotalObtained] = useState(0);
    const [totalMaximum, setTotalMaximum] = useState(0);

    const [percentage, setPercentage] = useState(0);
    const [grade, setGrade] = useState("");

    const calculateGrade = (percent) => {
        if (percent >= 90) return "A+";
        if (percent >= 80) return "A";
        if (percent >= 70) return "B";
        if (percent >= 60) return "C";
        if (percent >= 50) return "D";
        return "F";
    };
    const generatePDF = async () => {
        try {
            let subjectsHtml = "";

            resultRows.forEach((row) => {
                subjectsHtml += `
        <tr>
          <td>${row.subjectName}</td>
          <td>${row.maxMarks}</td>
          <td>${row.marks}</td>
        </tr>
      `;
            });

            const html = `
      <html>
      <body style="font-family: Arial; padding:20px;">
      
      <h1 style="text-align:center;">
        SCHOOL REPORT CARD
      </h1>

      <hr/>

      <p><b>Name:</b> ${student?.studentName}</p>
      <p><b>Father Name:</b> ${student?.fatherName}</p>
      <p><b>Roll Number:</b> ${student?.rollNumber}</p>

      <br/>

      <table
        border="1"
        cellpadding="8"
        cellspacing="0"
        width="100%"
      >
        <tr>
          <th>Subject</th>
          <th>Max Marks</th>
          <th>Obtained</th>
        </tr>

        ${subjectsHtml}

      </table>

      <br/>

      <p>
        <b>Total:</b>
        ${totalObtained}/${totalMaximum}
      </p>

      <p>
        <b>Percentage:</b>
        ${percentage}%
      </p>

      <p>
        <b>Grade:</b>
        ${grade}
      </p>

      </body>
      </html>
    `;
            const { uri } = await Print.printAsync({
                html,
            });

            

        } catch (error: any) {
            console.log(error);
            alert(JSON.stringify(error));
        }
    };
    const loadResult = async () => {
        try {
            // Student Info
            const studentQuery = query(
                collection(db, "students"),
                where("__name__", "==", studentId)
            );

            const studentSnapshot =
                await getDocs(studentQuery);

            if (!studentSnapshot.empty) {
                setStudent(
                    studentSnapshot.docs[0].data()
                );
            }

            // Subjects
            const subjectsQuery = query(
                collection(db, "subjects"),
                where("classId", "==", classId)
            );

            const subjectsSnapshot =
                await getDocs(subjectsQuery);

            const subjects = subjectsSnapshot.docs.map(
                (doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })
            );

            let obtained = 0;
            let maximum = 0;

            const rows = [];

            for (const subject of subjects) {
                const marksQuery = query(
                    collection(db, "marks"),
                    where("studentId", "==", studentId),
                    where("subjectId", "==", subject.id)
                );

                const marksSnapshot =
                    await getDocs(marksQuery);

                let marks = 0;

                if (!marksSnapshot.empty) {
                    marks =
                        marksSnapshot.docs[0].data().marks;
                }

                obtained += marks;
                maximum += subject.maxMarks;

                rows.push({
                    subjectName: subject.subjectName,
                    marks: marks,
                    maxMarks: subject.maxMarks,
                });
            }

            const percent =
                maximum > 0
                    ? Number(
                        (
                            (obtained / maximum) *
                            100
                        ).toFixed(2)
                    )
                    : 0;

            setResultRows(rows);
            setTotalObtained(obtained);
            setTotalMaximum(maximum);
            setPercentage(percent);
            setGrade(
                calculateGrade(percent)
            );
        } catch (error) {
            console.log(error);
        }
    };


    useEffect(() => {
        loadResult();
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
                Report Card
            </Text>

            {student && (
                <View style={styles.infoCard}>
                    <Text style={styles.infoText}>
                        Name: {student.studentName}
                    </Text>

                    <Text style={styles.infoText}>
                        Roll No: {student.rollNumber}
                    </Text>

                    <Text style={styles.infoText}>
                        Father: {student.fatherName}
                    </Text>
                </View>
            )}

            <FlatList
                data={resultRows}
                keyExtractor={(item, index) =>
                    index.toString()
                }
                renderItem={({ item }) => (
                    <View style={styles.subjectCard}>
                        <Text style={styles.subjectName}>
                            {item.subjectName}
                        </Text>

                        <Text style={styles.subjectMarks}>
                            {item.marks}/{item.maxMarks}
                        </Text>
                    </View>
                )}
            />

            <View style={styles.summaryCard}>
                <Text style={styles.summaryText}>
                    Total: {totalObtained}/{totalMaximum}
                </Text>

                <Text style={styles.summaryText}>
                    Percentage: {percentage}%
                </Text>

                <Text style={styles.grade}>
                    Grade: {grade}
                </Text>
            </View>
            <TouchableOpacity
                style={styles.pdfButton}
                onPress={generatePDF}
            >
                <Text style={styles.pdfButtonText}>
                    Generate PDF
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    pdfButton: {
        backgroundColor: "#16A34A",
        padding: 16,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 15,
    },

    pdfButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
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
        fontSize: 30,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 20,
    },

    infoCard: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    infoText: {
        fontSize: 16,
        marginBottom: 5,
    },

    subjectCard: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
        flexDirection: "row",
        justifyContent: "space-between",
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

    summaryCard: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginTop: 10,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    summaryText: {
        fontSize: 16,
        marginBottom: 8,
    },

    grade: {
        fontSize: 22,
        fontWeight: "700",
        color: "#2563EB",
    },
});
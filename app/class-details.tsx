import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

export default function ClassDetails() {
    const { classId, className } = useLocalSearchParams();

    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.back}>← Back</Text>
            </TouchableOpacity>

            <Text style={styles.title}>{className}</Text>

            <TouchableOpacity
                style={styles.card}
                onPress={() =>
                    router.push({
                        pathname: "/subjects",
                        params: {
                            classId,
                            className,
                        },
                    })
                }
            >
                <Text style={styles.cardText}> Subjects</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.card}
                onPress={() =>
                    router.push({
                        pathname: "/students",
                        params: {
                            classId,
                            className,
                        },
                    })
                }
            >
                <Text style={styles.cardText}>Students</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.card}
                onPress={() =>
                    router.push({
                        pathname: "/marks",
                        params: {
                            classId,
                            className,
                        },
                    })
                }
            >
                <Text style={styles.cardText}> Marks</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.card}
                onPress={() =>
                    router.push({
                        pathname: "/results",
                        params: {
                            classId,
                            className,
                        },
                    })
                }
            >
                <Text style={styles.cardText}>📊 Results</Text>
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
        marginBottom: 20,
    },

    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 20,
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    cardText: {
        fontSize: 18,
        fontWeight: "600",
        color: "#0F172A",
    },
});
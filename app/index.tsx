import { Redirect } from "expo-router";
import { auth } from "../src/firebase";

export default function Index() {
  const user = auth.currentUser;

  if (user) {
    return <Redirect href="/dashboard" />;
  }

  return <Redirect href="/login" />
};
import Image from "next/image";
import Dashboard from "@/app/views/Dashboard";
import { Row } from "./components/(owner)/dashboard/Row";

export default function Home() {
  return (
    <main className=" min-h-screen">
      <Dashboard />
    </main>
  );
}

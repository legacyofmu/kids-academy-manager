import { AppShell } from "@/components/AppShell";
import { AcademyProvider } from "@/context/AcademyContext";

export default function Home() {
  return (
    <AcademyProvider>
      <AppShell />
    </AcademyProvider>
  );
}

import Step3Interests from "@/components/onboarding/Step3Interests";
import { TOTAL_STEPS } from "@/lib/onboarding/constants";

export default function Home() {
  return <Step3Interests currentStep={3} totalSteps={TOTAL_STEPS} />;
}

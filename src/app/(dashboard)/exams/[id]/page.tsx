import { ExamQuestionsScreen } from "@/features/dashboard/exams/screens/exam-question-screen";

type Props = { params: Promise<{ id: string }> };

export default async function ExamPage({ params }: Props) {
  const { id } = await params; 
  return <ExamQuestionsScreen id={id} />;
}

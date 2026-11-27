import ExamsListScreen from "@/features/dashboard/exams/screens/exam-list-screen";

type Props = { params: Promise<{ id: string }> };

export default async function ExamsPage({ params }: Props) {
  const { id } = await params; 
  return <ExamsListScreen id={id} />;
}

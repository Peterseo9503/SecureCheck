import { notFound } from 'next/navigation';
import SurveyForm from '@/components/SurveyForm';
import { DEPARTMENTS, SURVEY_TYPE_LABEL, getQuestions, isSurveyType } from '@/lib/questions';

export default function CheckPage({ params }: { params: { type: string } }) {
  const type = params.type;
  if (!isSurveyType(type)) notFound();

  return (
    <SurveyForm
      type={type}
      typeLabel={SURVEY_TYPE_LABEL[type]}
      questions={getQuestions(type)}
      departments={[...DEPARTMENTS]}
    />
  );
}

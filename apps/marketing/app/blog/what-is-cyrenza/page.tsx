import { Metadata } from 'next';
import { WhatIsCyrenza } from '@/views/blog/WhatIsCyrenza';

export const metadata: Metadata = {
  title: 'What is Cyrenza?',
  description: 'Learn about Cyrenza, the AI Knowledge Worker platform transforming how businesses operate.',
};

export default function WhatIsCyrenzaPage() {
  return <WhatIsCyrenza />;
}

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useChatStore } from '@/stores';
import { Session } from './Session';

/** Even historical ?mode=manual links now open the same Assistant. */
export function DealCreate() {
  const pathname = usePathname();
  const createConversation = useChatStore(state => state.createConversation);
  const initialized = useRef(false);
  useEffect(() => {
    if (pathname !== '/deals/new') { initialized.current = false; return; }
    if (initialized.current) return;
    initialized.current = true;
    createConversation('Bring a Deal');
    sessionStorage.removeItem('cyrenza:selected-deal');
  }, [pathname, createConversation]);
  return <div className="h-full overflow-hidden bg-background"><Session creationIntent /></div>;
}

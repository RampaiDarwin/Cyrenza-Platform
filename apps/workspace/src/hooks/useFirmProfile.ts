import { useQuery } from '@tanstack/react-query';

import { orgApi } from '@/lib/api/org';

export function useFirmProfile() {
  return useQuery({
    queryKey: ['firm-profile'],
    queryFn: () => orgApi.getProfile(),
    staleTime: 5 * 60 * 1000,
  });
}

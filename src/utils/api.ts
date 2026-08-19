import type { ApiResponse } from '@/types';

export async function fetchApi<T>(
  url: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });

  const json = await response.json();

  if (!response.ok) {
    return { error: json.error || 'Erro ao processar requisicao' };
  }

  return { data: json.data ?? json };
}
